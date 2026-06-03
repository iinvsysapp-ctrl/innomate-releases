package com.iinvsys.caazasmart;

import android.content.Context;
import android.content.pm.PackageManager;
import android.location.LocationManager;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.net.NetworkRequest;
import android.net.wifi.WifiInfo;
import android.net.wifi.WifiManager;
import android.os.Build;
import android.provider.Settings;
import android.util.Log;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.annotation.RequiresApi;

import com.facebook.react.bridge.Arguments;
import com.facebook.react.bridge.Promise;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.WritableMap;
import com.facebook.react.modules.core.DeviceEventManagerModule;

import java.net.InetSocketAddress;
import java.net.Socket;
import java.util.Objects;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.ScheduledFuture;
import java.util.concurrent.TimeUnit;

/**
 * NetworkStatusModule
 *
 * Why active probing is necessary:
 *   NET_CAPABILITY_VALIDATED is set once when a network first connects and Android
 *   completes its captive-portal HTTP probe.  After that it is NOT updated when
 *   the upstream internet disappears (e.g. hotspot turns data OFF while WiFi stays
 *   connected).  Android only re-validates on a full disconnect/reconnect cycle,
 *   which can take 30–90 seconds or never happen.
 *
 *   Solution: every 3 seconds we open a TCP socket to 8.8.8.8:53 (Google DNS)
 *   bound to the specific WiFi Network object.  Using network.getSocketFactory()
 *   ensures the probe travels through WiFi — not cellular — so we can distinguish
 *   "WiFi with internet" from "WiFi without internet, cellular has internet".
 *
 *   probeCache stores the latest result per Network.  buildStatusModern() prefers
 *   the probe result over NET_CAPABILITY_VALIDATED when one is available.
 */
public class NetworkStatusModule extends ReactContextBaseJavaModule {

    private static final String TAG    = "NetworkStatusModule";
    private static final String MODULE_NAME           = "NetworkStatusModule";
    public  static final String EVENT_NETWORK_CHANGED = "NetworkStatusChanged";

    // ------------------------------------------------------------------
    //  Probe timing constants
    // ------------------------------------------------------------------
    private static final int PROBE_HOST         = 53;          // DNS port — almost always open
    private static final String PROBE_ADDRESS   = "8.8.8.8";  // Google DNS
    private static final int PROBE_TIMEOUT_MS   = 2000;        // 2 s per attempt
    private static final int PROBE_INTERVAL_SEC = 3;           // re-probe every 3 s

    // ------------------------------------------------------------------
    //  Fields
    // ------------------------------------------------------------------
    private final ConnectivityManager cm;

    // Network callback — watches all network events
    private ConnectivityManager.NetworkCallback networkCallback;
    private int listenerCount = 0;

    // Probe results: Network → true (reachable) / false (unreachable)
    // Populated by the background probe task; read by buildStatusModern().
    private final ConcurrentHashMap<Network, Boolean> probeCache = new ConcurrentHashMap<>();

    // The WiFi network currently being probed (may be null if no WiFi)
    private volatile Network activeWifiNetwork = null;

    // Background scheduler — shared by the 3-second probe loop and the debounced emitter
    private ScheduledExecutorService probeExecutor;
    private ScheduledFuture<?>       probeFuture;

    // SSID cached from FLAG_INCLUDE_LOCATION_INFO callback (API 31+)
    private volatile String cachedSSID = null;

    // ------------------------------------------------------------------
    //  Debounce + deduplication for emitStatus()
    //
    //  Android fires onCapabilitiesChanged several times in rapid succession
    //  (once without VALIDATED, again once the network is validated, etc.).
    //  Without debouncing every callback triggers an identical JS event.
    //
    //  Strategy:
    //    1. Debounce — cancel-and-reschedule on every emitStatus() call so only
    //       the final state in a 250 ms burst reaches JS.
    //    2. Deduplicate — compare the 4 key fields against the last emission;
    //       skip if nothing meaningful changed.
    // ------------------------------------------------------------------
    private static final long DEBOUNCE_MS = 250;
    private final Object      emitLock    = new Object();
    private ScheduledFuture<?>pendingEmit = null;

    // Last values that were actually sent to JS (initial state = "nothing connected")
    private volatile boolean lastWifi         = false;
    private volatile boolean lastInternet     = false;
    private volatile boolean lastWifiInternet = false;
    private volatile String  lastType         = "none";
    private volatile String  lastSSID         = null;

    public NetworkStatusModule(ReactApplicationContext reactContext) {
        super(reactContext);
        cm = (ConnectivityManager) reactContext.getSystemService(Context.CONNECTIVITY_SERVICE);
    }

    @NonNull
    @Override
    public String getName() {
        return MODULE_NAME;
    }

    // ------------------------------------------------------------------
    //  JS-callable API
    // ------------------------------------------------------------------

    @ReactMethod
    public void getConnectionStatus(Promise promise) {
        try {
            promise.resolve(buildCurrentStatus());
        } catch (Exception e) {
            promise.reject("NETWORK_ERROR", e.getMessage());
        }
    }

    @ReactMethod
    public void addListener(String eventName) {
        if (listenerCount == 0) {
            startNetworkCallback();
            startProbeExecutor();
        }
        listenerCount++;
    }

    @ReactMethod
    public void removeListeners(Integer count) {
        listenerCount = Math.max(0, listenerCount - count);
        if (listenerCount == 0) {
            stopProbing();
            stopNetworkCallback();
        }
    }

    // ------------------------------------------------------------------
    //  Status builder
    // ------------------------------------------------------------------

    private WritableMap buildCurrentStatus() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) return buildStatusModern();
        return buildStatusLegacy();
    }

    @RequiresApi(api = Build.VERSION_CODES.M)
    private WritableMap buildStatusModern() {
        boolean wifiConnected     = false;
        boolean internetConnected = false;
        boolean wifiWithInternet  = false;
        String  connectionType    = "none";
        String  wifiSSID          = null;

        for (Network network : cm.getAllNetworks()) {
            NetworkCapabilities caps = cm.getNetworkCapabilities(network);
            if (caps == null) continue;

            boolean hasWifi     = caps.hasTransport(NetworkCapabilities.TRANSPORT_WIFI);
            boolean isValidated = caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED);

            // Prefer probe result (real-time) over VALIDATED (stale after upstream loss)
            Boolean probeResult = probeCache.get(network);
            boolean hasInternet = probeResult != null ? probeResult : isValidated;

            if (hasWifi) {
                wifiConnected = true;
                if (hasInternet) wifiWithInternet = true;

                // SSID: API 29–30 direct query works; API 31+ needs the cache
                if (wifiSSID == null
                        && Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q
                        && Build.VERSION.SDK_INT < Build.VERSION_CODES.S) {
                    wifiSSID = ssidFromCaps(caps);
                }
            }
            if (hasInternet) internetConnected = true;
        }

        if (wifiConnected && wifiSSID == null) wifiSSID = ssidFromWifiManager();
        if (wifiConnected && wifiSSID == null) wifiSSID = cachedSSID;

        Network active = cm.getActiveNetwork();
        if (active != null) {
            NetworkCapabilities caps = cm.getNetworkCapabilities(active);
            if (caps != null) {
                if      (caps.hasTransport(NetworkCapabilities.TRANSPORT_WIFI))     connectionType = "wifi";
                else if (caps.hasTransport(NetworkCapabilities.TRANSPORT_CELLULAR)) connectionType = "cellular";
                else if (caps.hasTransport(NetworkCapabilities.TRANSPORT_ETHERNET)) connectionType = "ethernet";
                else                                                                 connectionType = "other";
            }
        }

        return toMap(wifiConnected, internetConnected, wifiWithInternet, connectionType, wifiSSID);
    }

    @SuppressWarnings("deprecation")
    private WritableMap buildStatusLegacy() {
        android.net.NetworkInfo wifiInfo   = cm.getNetworkInfo(ConnectivityManager.TYPE_WIFI);
        android.net.NetworkInfo activeInfo = cm.getActiveNetworkInfo();

        boolean wifiConnected    = wifiInfo != null && wifiInfo.isConnected();
        boolean internetConnected = activeInfo != null && activeInfo.isConnected();
        boolean wifiWithInternet  = wifiConnected && internetConnected
                && activeInfo != null
                && activeInfo.getType() == ConnectivityManager.TYPE_WIFI;

        String connectionType = "none";
        if (activeInfo != null && activeInfo.isConnected()) {
            switch (activeInfo.getType()) {
                case ConnectivityManager.TYPE_WIFI:   connectionType = "wifi";     break;
                case ConnectivityManager.TYPE_MOBILE: connectionType = "cellular"; break;
                default:                              connectionType = "other";
            }
        }

        String wifiSSID = wifiConnected ? ssidFromWifiManager() : null;
        return toMap(wifiConnected, internetConnected, wifiWithInternet, connectionType, wifiSSID);
    }

    // ------------------------------------------------------------------
    //  Active internet probe — runs every 3 s on the WiFi interface
    // ------------------------------------------------------------------

    private void startProbeExecutor() {
        if (probeExecutor == null || probeExecutor.isShutdown()) {
            probeExecutor = Executors.newSingleThreadScheduledExecutor();
        }
    }

    /**
     * Starts (or restarts) the probe loop for the given WiFi network.
     * Cancels any existing probe first to avoid duplicates.
     */
    private void startProbing(Network wifiNetwork) {
        stopProbing();
        activeWifiNetwork = wifiNetwork;
        if (probeExecutor == null || probeExecutor.isShutdown()) {
            probeExecutor = Executors.newSingleThreadScheduledExecutor();
        }

        probeFuture = probeExecutor.scheduleWithFixedDelay(() -> {
            Network target = activeWifiNetwork;
            if (target == null) return;

            boolean reachable = probeViaNetwork(target);
            Boolean prev = probeCache.put(target, reachable);

            Log.d(TAG, "Probe → " + target + " reachable=" + reachable + " (prev=" + prev + ")");

            // Emit only when the result actually changes to avoid flooding JS
            if (prev == null || prev != reachable) {
                emitStatus();
            }
        }, 0, PROBE_INTERVAL_SEC, TimeUnit.SECONDS);

        Log.d(TAG, "Probe started for network: " + wifiNetwork);
    }

    private void stopProbing() {
        if (probeFuture != null) {
            probeFuture.cancel(true);
            probeFuture = null;
        }
        activeWifiNetwork = null;
    }

    /**
     * Opens a TCP socket to 8.8.8.8:53 bound to the given Network.
     * Using network.getSocketFactory() forces the socket through that specific
     * interface — bypassing cellular — so we test WiFi reachability exclusively.
     */
    private boolean probeViaNetwork(Network network) {
        Socket socket = null;
        try {
            socket = network.getSocketFactory().createSocket();
            socket.connect(new InetSocketAddress(PROBE_ADDRESS, PROBE_HOST), PROBE_TIMEOUT_MS);
            return true;
        } catch (Exception e) {
            Log.d(TAG, "Probe failed: " + e.getMessage());
            return false;
        } finally {
            if (socket != null) {
                try { socket.close(); } catch (Exception ignored) {}
            }
        }
    }

    // ------------------------------------------------------------------
    //  Network callback
    // ------------------------------------------------------------------

    private void startNetworkCallback() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.LOLLIPOP) return;
        if (networkCallback != null) return;

        NetworkRequest request = new NetworkRequest.Builder().build();

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            networkCallback = new ConnectivityManager.NetworkCallback(
                    ConnectivityManager.NetworkCallback.FLAG_INCLUDE_LOCATION_INFO) {

                @Override
                public void onAvailable(@NonNull Network n) {
                    scheduleProbeIfWifi(n);
                    emitStatus();
                }

                @Override
                public void onLost(@NonNull Network n) {
                    probeCache.remove(n);
                    if (n.equals(activeWifiNetwork)) {
                        stopProbing();
                        cachedSSID = null;
                    }
                    emitStatus();
                }

                @Override
                public void onUnavailable() {
                    stopProbing();
                    probeCache.clear();
                    cachedSSID = null;
                    emitStatus();
                }

                @Override
                public void onCapabilitiesChanged(@NonNull Network n,
                                                  @NonNull NetworkCapabilities caps) {
                    // Cache un-redacted SSID (only available here on API 31+)
                    if (caps.hasTransport(NetworkCapabilities.TRANSPORT_WIFI)
                            && Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                        String ssid = ssidFromCaps(caps);
                        if (ssid != null) cachedSSID = ssid;
                    }
                    scheduleProbeIfWifi(n);
                    emitStatus();
                }
            };
        } else {
            networkCallback = new ConnectivityManager.NetworkCallback() {
                @Override public void onAvailable(@NonNull Network n) {
                    scheduleProbeIfWifi(n); emitStatus();
                }
                @Override public void onLost(@NonNull Network n) {
                    probeCache.remove(n);
                    if (n.equals(activeWifiNetwork)) stopProbing();
                    emitStatus();
                }
                @Override public void onUnavailable() {
                    stopProbing(); probeCache.clear(); emitStatus();
                }
                @Override public void onCapabilitiesChanged(
                        @NonNull Network n, @NonNull NetworkCapabilities caps) {
                    scheduleProbeIfWifi(n); emitStatus();
                }
            };
        }

        try {
            cm.registerNetworkCallback(request, networkCallback);
        } catch (Exception e) {
            Log.e(TAG, "registerNetworkCallback failed: " + e.getMessage());
            networkCallback = null;
        }
    }

    /** Starts probing if the given network is a WiFi network we aren't already probing. */
    private void scheduleProbeIfWifi(Network network) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.LOLLIPOP) return;
        NetworkCapabilities caps = cm.getNetworkCapabilities(network);
        if (caps != null && caps.hasTransport(NetworkCapabilities.TRANSPORT_WIFI)) {
            if (!network.equals(activeWifiNetwork)) {
                startProbing(network);
            }
        }
    }

    private void stopNetworkCallback() {
        if (networkCallback == null) return;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
            try { cm.unregisterNetworkCallback(networkCallback); }
            catch (Exception ignored) {}
        }
        networkCallback = null;
        cachedSSID = null;
        // Reset dedup state so the next subscription fires a fresh initial event
        lastWifi = false; lastInternet = false;
        lastWifiInternet = false; lastType = "none"; lastSSID = null;
    }

    /**
     * Schedules a debounced emit.  Any call within 250 ms of a previous call
     * cancels the previous one, so a burst of onCapabilitiesChanged callbacks
     * collapses into a single JS event fired after the last callback settles.
     */
    private void emitStatus() {
        synchronized (emitLock) {
            if (pendingEmit != null) pendingEmit.cancel(false);
            ScheduledExecutorService exec = probeExecutor;
            if (exec == null || exec.isShutdown()) return;
            pendingEmit = exec.schedule(this::doEmit, DEBOUNCE_MS, TimeUnit.MILLISECONDS);
        }
    }

    /**
     * Runs after the debounce window.  Computes the 4 key state fields and
     * skips the JS event entirely if they are identical to the last emission
     * (deduplication).  Only fires when something the caller actually cares
     * about has changed.
     */
    private void doEmit() {
        try {
            ReactApplicationContext ctx = getReactApplicationContext();
            if (ctx == null || !ctx.hasActiveCatalystInstance()) return;

            // Lightweight state read — no WritableMap allocation yet
            boolean wifi        = false;
            boolean internet    = false;
            boolean wifiInternet = false;
            String  type        = "none";
            String  ssid        = cachedSSID; // volatile read; proxy for SSID dedup

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                for (Network n : cm.getAllNetworks()) {
                    NetworkCapabilities caps = cm.getNetworkCapabilities(n);
                    if (caps == null) continue;
                    boolean hasWifi     = caps.hasTransport(NetworkCapabilities.TRANSPORT_WIFI);
                    Boolean probe       = probeCache.get(n);
                    boolean validated   = caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED);
                    boolean hasNet      = probe != null ? probe : validated;
                    if (hasWifi)              wifi        = true;
                    if (hasWifi && hasNet)    wifiInternet = true;
                    if (hasNet)               internet    = true;
                }
                Network active = cm.getActiveNetwork();
                if (active != null) {
                    NetworkCapabilities caps = cm.getNetworkCapabilities(active);
                    if (caps != null) {
                        if      (caps.hasTransport(NetworkCapabilities.TRANSPORT_WIFI))     type = "wifi";
                        else if (caps.hasTransport(NetworkCapabilities.TRANSPORT_CELLULAR)) type = "cellular";
                        else if (caps.hasTransport(NetworkCapabilities.TRANSPORT_ETHERNET)) type = "ethernet";
                        else                                                                 type = "other";
                    }
                }
            }

            // Deduplicate — skip if nothing changed, including SSID.
            // SSID must be in the check: onCapabilitiesChanged can populate cachedSSID
            // after the first doEmit() already fired, and without this guard the SSID
            // update would be silently dropped.
            if (wifi == lastWifi && internet == lastInternet
                    && wifiInternet == lastWifiInternet && type.equals(lastType)
                    && Objects.equals(ssid, lastSSID)) {
                Log.d(TAG, "doEmit: no change, skipping");
                return;
            }

            lastWifi         = wifi;
            lastInternet     = internet;
            lastWifiInternet = wifiInternet;
            lastType         = type;
            lastSSID         = ssid;

            ctx.getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class)
               .emit(EVENT_NETWORK_CHANGED, buildCurrentStatus());
        } catch (Exception ignored) {}
    }

    // ------------------------------------------------------------------
    //  SSID helpers
    // ------------------------------------------------------------------

    @RequiresApi(api = Build.VERSION_CODES.Q)
    @Nullable
    private String ssidFromCaps(NetworkCapabilities caps) {
        try {
            android.net.TransportInfo info = caps.getTransportInfo();
            if (!(info instanceof WifiInfo)) return null;
            return cleanSSID(((WifiInfo) info).getSSID());
        } catch (Exception e) {
            return null;
        }
    }

    @SuppressWarnings("deprecation")
    @Nullable
    private String ssidFromWifiManager() {
        try {
            WifiManager wm = (WifiManager) getReactApplicationContext()
                    .getApplicationContext().getSystemService(Context.WIFI_SERVICE);
            if (wm == null) return null;
            WifiInfo info = wm.getConnectionInfo();
            if (info == null) return null;
            return cleanSSID(info.getSSID());
        } catch (Exception e) {
            return null;
        }
    }

    @Nullable
    private String cleanSSID(@Nullable String raw) {
        if (raw == null || raw.isEmpty() || raw.equals("<unknown ssid>")) return null;
        if (raw.startsWith("\"") && raw.endsWith("\"") && raw.length() > 2) {
            return raw.substring(1, raw.length() - 1);
        }
        return raw;
    }

    // ------------------------------------------------------------------
    //  Location diagnostics
    // ------------------------------------------------------------------

    private boolean isLocationServiceEnabled() {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                LocationManager lm = (LocationManager) getReactApplicationContext()
                        .getSystemService(Context.LOCATION_SERVICE);
                return lm != null && lm.isLocationEnabled();
            }
            int mode = Settings.Secure.getInt(
                    getReactApplicationContext().getContentResolver(),
                    Settings.Secure.LOCATION_MODE, Settings.Secure.LOCATION_MODE_OFF);
            return mode != Settings.Secure.LOCATION_MODE_OFF;
        } catch (Exception e) { return false; }
    }

    private boolean hasLocationPermission() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            return getReactApplicationContext()
                    .checkSelfPermission(android.Manifest.permission.ACCESS_FINE_LOCATION)
                    == PackageManager.PERMISSION_GRANTED;
        }
        return true;
    }

    // ------------------------------------------------------------------
    //  Map builder
    // ------------------------------------------------------------------

    private WritableMap toMap(boolean wifi, boolean internet,
                              boolean wifiInternet, String type,
                              @Nullable String ssid) {
        WritableMap map = Arguments.createMap();
        map.putBoolean("isWifiConnected",        wifi);
        map.putBoolean("isInternetConnected",     internet);
        map.putBoolean("isWifiWithInternet",      wifiInternet);
        map.putString("connectionType",           type);
        map.putBoolean("locationPermission",      hasLocationPermission());
        map.putBoolean("locationServiceEnabled",  isLocationServiceEnabled());
        if (ssid != null) map.putString("wifiSSID", ssid);
        else              map.putNull("wifiSSID");
        return map;
    }

    // ------------------------------------------------------------------
    //  Lifecycle
    // ------------------------------------------------------------------

    @Override
    public void onCatalystInstanceDestroy() {
        stopProbing();
        if (probeExecutor != null) {
            probeExecutor.shutdownNow();
            probeExecutor = null;
        }
        stopNetworkCallback();
        probeCache.clear();
    }
}
