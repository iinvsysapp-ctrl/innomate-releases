import { NativeModules, NativeEventEmitter, Platform } from 'react-native';
import { check, request, PERMISSIONS, RESULTS } from 'react-native-permissions';

const { NetworkStatusModule } = NativeModules;

if (__DEV__ && !NetworkStatusModule) {
    console.warn(
        '[NetworkStatus] Native module not found.\n' +
        'Rebuild the app after registering NetworkStatusPackage / RCT_EXPORT_MODULE.'
    );
}

const emitter = NetworkStatusModule ? new NativeEventEmitter(NetworkStatusModule) : null;

// ─── Android location permission ──────────────────────────────────────────────
// ACCESS_FINE_LOCATION is required by Android (API 26+) before the OS will
// return the connected WiFi SSID from WifiManager or NetworkCapabilities.
// The permission is declared in AndroidManifest.xml; this requests it at
// runtime if it has not been granted yet.
const _requestAndroidLocation = async () => {
    if (Platform.OS !== 'android') return true;
    try {
        const perm   = PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION;
        const status = await check(perm);
        if (status === RESULTS.GRANTED || status === RESULTS.LIMITED) return true;
        if (status === RESULTS.DENIED) {
            const result = await request(perm);
            return result === RESULTS.GRANTED || result === RESULTS.LIMITED;
        }
        return false; // BLOCKED or UNAVAILABLE — user must open Settings
    } catch {
        return false;
    }
};

// ─────────────────────────────────────────────────────────────────────────────

/**
 * One-shot query — returns the current connection state as a Promise.
 *
 * Resolves to:
 *   {
 *     isWifiConnected:        boolean
 *     isInternetConnected:    boolean
 *     isWifiWithInternet:     boolean
 *     connectionType:         "wifi" | "cellular" | "ethernet" | "other" | "none"
 *     wifiSSID:               string | null
 *     locationPermission:     boolean
 *     locationServiceEnabled: boolean
 *   }
 */
export const getConnectionStatus = () => {
    if (!NetworkStatusModule) {
        return Promise.resolve({
            isWifiConnected: false,
            isInternetConnected: false,
            isWifiWithInternet: false,
            connectionType: 'unknown',
            wifiSSID: null,
            locationPermission: false,
            locationServiceEnabled: false,
        });
    }
    return NetworkStatusModule.getConnectionStatus();
};

/**
 * Subscribe to real-time network status changes.
 *
 * On Android, ACCESS_FINE_LOCATION is requested automatically so the native
 * module can include the WiFi SSID in every status event.  After permission
 * is granted, getConnectionStatus() is called once and the result is pushed
 * to the callback immediately — the SSID appears without waiting for the
 * next network event.
 *
 * @param {Function} callback   Receives a status object (same shape as getConnectionStatus)
 * @returns {Function}          Call the returned function to unsubscribe
 */
export const subscribeToNetworkChanges = (callback) => {
    if (!emitter) return () => {};

    const subscription = emitter.addListener('NetworkStatusChanged', callback);

    // Fire-and-forget: request location permission on Android and refresh
    // status once granted so the SSID populates immediately.
    if (Platform.OS === 'android') {
        _requestAndroidLocation()
            .then(granted => {
                if (granted) {
                    // Re-query now that permission is in place; the native
                    // module's ssidFromWifiManager() can now return a real value.
                    return getConnectionStatus().then(status => callback(status));
                }
            })
            .catch(() => {});
    }

    return () => subscription.remove();
};

export default NetworkStatusModule;
