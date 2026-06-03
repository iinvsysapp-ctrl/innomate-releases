#import "NetworkStatusModule.h"

#import <Network/Network.h>
#import <NetworkExtension/NetworkExtension.h>
#import <CoreLocation/CoreLocation.h>
#import <SystemConfiguration/CaptiveNetwork.h>

// ─── Probe / timing constants (match Android values) ─────────────────────────
static char const * const kProbeHost     = "8.8.8.8";
static char const * const kProbePort     = "53";
static NSTimeInterval     kProbeTimeout  = 2.0;   // TCP connect timeout (s)
static NSTimeInterval     kProbeInterval = 3.0;   // re-probe cadence (s)
static NSTimeInterval     kDebounceDelay = 0.25;  // 250 ms debounce window
// ─────────────────────────────────────────────────────────────────────────────

// CLLocationManagerDelegate conformance is declared in this class extension
// (not in the public header) so the protocol is satisfied without exposing it.
@interface NetworkStatusModule () <CLLocationManagerDelegate>
@end

@implementation NetworkStatusModule {
    // ── Path monitors ─────────────────────────────────────────────────────────
    nw_path_monitor_t  _allMonitor;   // watches every transport
    nw_path_monitor_t  _wifiMonitor;  // watches WiFi specifically
    dispatch_queue_t   _netQueue;     // serial queue for monitor callbacks

    nw_path_t          _allPath;      // latest snapshot — all interfaces
    nw_path_t          _wifiPath;     // latest snapshot — WiFi only

    // ── Active probe ──────────────────────────────────────────────────────────
    // TCP socket to 8.8.8.8:53 bound to WiFi via nw_parameters_set_required_
    // interface_type(). This catches "WiFi connected but no internet" exactly
    // like the Android NetworkCapabilities / socket probe combination.
    dispatch_source_t  _probeTimer;   // fires every kProbeInterval seconds
    nw_connection_t    _probeConn;    // in-flight TCP connection
    BOOL               _probeResult;  // YES = 8.8.8.8:53 reachable via WiFi
    BOOL               _hasProbe;     // first result received

    // ── Debounce (version-counter pattern) ────────────────────────────────────
    // NWPathMonitor fires multiple callbacks during a single connect event.
    // Each scheduleEmit increments _emitVersion; the dispatch_after block only
    // calls doEmit when its captured version still matches _emitVersion, so a
    // burst collapses into a single JS event after the window expires.
    dispatch_queue_t   _emitQueue;    // serial queue for all emit logic
    NSInteger          _emitVersion;

    // ── Deduplication ─────────────────────────────────────────────────────────
    BOOL               _lastWifi;
    BOOL               _lastInternet;
    BOOL               _lastWifiInternet;
    NSString          *_lastType;

    // ── SSID + location permission ────────────────────────────────────────────
    NSString          *_cachedSSID;
    CLLocationManager *_locationManager;  // requests WhenInUse auth for SSID access
}

RCT_EXPORT_MODULE()

// ─────────────────────────────────────────────────────────────────────────────
//  RCTEventEmitter
// ─────────────────────────────────────────────────────────────────────────────

- (NSArray<NSString *> *)supportedEvents {
    return @[@"NetworkStatusChanged"];
}

/// startObserving / stopObserving are the idiomatic iOS hooks for tracking
/// whether JS currently has any active listeners.  RCTEventEmitter calls them
/// automatically when the listener count transitions 0→1 or 1→0.
- (void)startObserving { [self startMonitoring]; }
- (void)stopObserving  { [self stopMonitoring];  }

+ (BOOL)requiresMainQueueSetup { return NO; }

// ─────────────────────────────────────────────────────────────────────────────
//  JS-exported API
// ─────────────────────────────────────────────────────────────────────────────

RCT_EXPORT_METHOD(getConnectionStatus:(RCTPromiseResolveBlock)resolve
                              reject:(RCTPromiseRejectBlock)reject) {
    resolve([self buildCurrentStatus]);
}

// ─────────────────────────────────────────────────────────────────────────────
//  Monitoring lifecycle
// ─────────────────────────────────────────────────────────────────────────────

- (void)startMonitoring {
    if (!_netQueue) {
        _netQueue = dispatch_queue_create("com.geezer.networkstatus.net",
                                          DISPATCH_QUEUE_SERIAL);
    }
    if (!_emitQueue) {
        _emitQueue = dispatch_queue_create("com.geezer.networkstatus.emit",
                                           DISPATCH_QUEUE_SERIAL);
    }

    [self startAllMonitor];
    [self startWifiMonitor];
    [self startProbeTimer];
    [self requestLocationPermissionForSSID];
}

- (void)stopMonitoring {
    [self stopAllMonitor];
    [self stopWifiMonitor];
    [self stopProbeTimer];

    _cachedSSID   = nil;
    _hasProbe     = NO;
    _probeResult  = NO;
    _emitVersion++;       // invalidate any in-flight debounce block

    _lastWifi         = NO;
    _lastInternet     = NO;
    _lastWifiInternet = NO;
    _lastType         = nil;
}

// ─────────────────────────────────────────────────────────────────────────────
//  NWPathMonitor — all interfaces
// ─────────────────────────────────────────────────────────────────────────────

- (void)startAllMonitor {
    if (_allMonitor) return;
    _allMonitor = nw_path_monitor_create();
    __weak typeof(self) weak = self;
    nw_path_monitor_set_update_handler(_allMonitor, ^(nw_path_t path) {
        __strong typeof(weak) s = weak; if (!s) return;
        s->_allPath = path;
        [s fetchSSIDThenEmit];
    });
    nw_path_monitor_set_queue(_allMonitor, _netQueue);
    nw_path_monitor_start(_allMonitor);
}

- (void)stopAllMonitor {
    if (!_allMonitor) return;
    nw_path_monitor_cancel(_allMonitor);
    _allMonitor = nil;
    _allPath    = nil;
}

// ─────────────────────────────────────────────────────────────────────────────
//  NWPathMonitor — WiFi only
// ─────────────────────────────────────────────────────────────────────────────

- (void)startWifiMonitor {
    if (_wifiMonitor) return;
    _wifiMonitor = nw_path_monitor_create_with_type(nw_interface_type_wifi);
    __weak typeof(self) weak = self;
    nw_path_monitor_set_update_handler(_wifiMonitor, ^(nw_path_t path) {
        __strong typeof(weak) s = weak; if (!s) return;
        s->_wifiPath = path;
        // When WiFi drops, clear stale probe result immediately
        if (nw_path_get_status(path) != nw_path_status_satisfied) {
            s->_hasProbe    = NO;
            s->_probeResult = NO;
        }
        [s scheduleEmit];
    });
    nw_path_monitor_set_queue(_wifiMonitor, _netQueue);
    nw_path_monitor_start(_wifiMonitor);
}

- (void)stopWifiMonitor {
    if (!_wifiMonitor) return;
    nw_path_monitor_cancel(_wifiMonitor);
    _wifiMonitor = nil;
    _wifiPath    = nil;
}

// ─────────────────────────────────────────────────────────────────────────────
//  Active probe — TCP 8.8.8.8:53 bound to WiFi interface
// ─────────────────────────────────────────────────────────────────────────────

- (void)startProbeTimer {
    if (_probeTimer) return;
    dispatch_queue_t q = dispatch_queue_create("com.geezer.networkstatus.probe",
                                                DISPATCH_QUEUE_SERIAL);
    _probeTimer = dispatch_source_create(DISPATCH_SOURCE_TYPE_TIMER, 0, 0, q);
    uint64_t interval = (uint64_t)(kProbeInterval * NSEC_PER_SEC);
    uint64_t leeway   = (uint64_t)(0.1 * NSEC_PER_SEC);
    dispatch_source_set_timer(_probeTimer,
                               dispatch_time(DISPATCH_TIME_NOW, 0),
                               interval, leeway);
    __weak typeof(self) weak = self;
    dispatch_source_set_event_handler(_probeTimer, ^{ [weak runProbe]; });
    dispatch_resume(_probeTimer);
}

- (void)stopProbeTimer {
    if (_probeTimer) {
        dispatch_source_cancel(_probeTimer);
        _probeTimer = nil;
    }
    if (_probeConn) {
        nw_connection_cancel(_probeConn);
        _probeConn = nil;
    }
}

- (void)runProbe {
    // No WiFi path — mark as unreachable immediately
    if (!_wifiPath || nw_path_get_status(_wifiPath) != nw_path_status_satisfied) {
        BOOL prev    = _probeResult;
        _probeResult = NO;
        _hasProbe    = YES;
        if (prev) [self scheduleEmit];
        return;
    }

    // Plain TCP (no TLS) — we just need a successful TCP handshake
    nw_endpoint_t   endpoint = nw_endpoint_create_host(kProbeHost, kProbePort);
    nw_parameters_t params   = nw_parameters_create_secure_tcp(
        NW_PARAMETERS_DISABLE_PROTOCOL,       // no TLS
        NW_PARAMETERS_DEFAULT_CONFIGURATION   // default TCP
    );
    // Bind to WiFi so the probe cannot fall back to cellular
    nw_parameters_set_required_interface_type(params, nw_interface_type_wifi);

    if (_probeConn) {
        nw_connection_cancel(_probeConn);
        _probeConn = nil;
    }

    nw_connection_t conn = nw_connection_create(endpoint, params);
    _probeConn = conn;

    __weak typeof(self) weak = self;
    __block BOOL done        = NO;

    nw_connection_set_state_changed_handler(conn, ^(nw_connection_state_t state,
                                                      nw_error_t error) {
        if (done) return;
        __strong typeof(weak) s = weak; if (!s) return;

        BOOL resolved = NO, success = NO;
        if (state == nw_connection_state_ready) {
            resolved = YES; success = YES;
        } else if (state == nw_connection_state_failed ||
                   state == nw_connection_state_cancelled) {
            resolved = YES; success = NO;
        }
        if (!resolved) return;

        done = YES;
        BOOL prev        = s->_probeResult;
        s->_probeResult  = success;
        s->_hasProbe     = YES;
        if (s->_probeConn == conn) {
            nw_connection_cancel(s->_probeConn);
            s->_probeConn = nil;
        }
        if (prev != success) [s scheduleEmit];
    });

    dispatch_queue_t cbQ = dispatch_get_global_queue(QOS_CLASS_UTILITY, 0);
    nw_connection_set_queue(conn, cbQ);
    nw_connection_start(conn);

    // Hard timeout — cancel if no result within kProbeTimeout
    dispatch_after(dispatch_time(DISPATCH_TIME_NOW,
                                  (int64_t)(kProbeTimeout * NSEC_PER_SEC)), cbQ, ^{
        if (done) return;
        done = YES;
        __strong typeof(weak) s = weak; if (!s) return;
        if (s->_probeConn == conn) {
            nw_connection_cancel(conn);
            s->_probeConn = nil;
        }
        BOOL prev       = s->_probeResult;
        s->_probeResult = NO;
        s->_hasProbe    = YES;
        if (prev) [s scheduleEmit];
    });
}

// ─────────────────────────────────────────────────────────────────────────────
//  SSID
// ─────────────────────────────────────────────────────────────────────────────

- (void)fetchSSIDThenEmit {
    // NEHotspotNetwork.fetchCurrent requires:
    //   com.apple.developer.networking.wifi-info entitlement   ✓ (Geezer.entitlements)
    //   NSLocationWhenInUseUsageDescription in Info.plist       ✓
    if (@available(iOS 14.0, *)) {
        __weak typeof(self) weak = self;
        [NEHotspotNetwork fetchCurrentWithCompletionHandler:^(NEHotspotNetwork *net) {
            __strong typeof(weak) s = weak; if (!s) return;
            s->_cachedSSID = net.SSID.length > 0 ? net.SSID : nil;
            [s scheduleEmit];
        }];
    } else {
        _cachedSSID = [self legacySSID];
        [self scheduleEmit];
    }
}

/// CNCopyCurrentNetworkInfo — works pre-iOS 14 with Location permission.
- (nullable NSString *)legacySSID {
    NSArray *ifaces = (__bridge_transfer NSArray *)CNCopySupportedInterfaces();
    for (NSString *iface in ifaces) {
        NSDictionary *info = (__bridge_transfer NSDictionary *)
            CNCopyCurrentNetworkInfo((__bridge CFStringRef)iface);
        NSString *ssid = info[(NSString *)kCNNetworkInfoKeySSID];
        if (ssid.length > 0) return ssid;
    }
    return nil;
}

// ─────────────────────────────────────────────────────────────────────────────
//  Location permission — required to read SSID on iOS 13+
// ─────────────────────────────────────────────────────────────────────────────

/// iOS requires "WhenInUse" (or Always) location authorization before
/// NEHotspotNetwork.fetchCurrent() returns a real SSID instead of nil.
/// We request it here so the module is self-contained; if already granted
/// we skip the dialog entirely.
- (void)requestLocationPermissionForSSID {
    CLAuthorizationStatus status = [CLLocationManager authorizationStatus];
    if (status == kCLAuthorizationStatusAuthorizedWhenInUse ||
        status == kCLAuthorizationStatusAuthorizedAlways) {
        // Already granted — fetch SSID right away
        [self fetchSSIDThenEmit];
        return;
    }
    if (status != kCLAuthorizationStatusNotDetermined) {
        // Denied or restricted — cannot request again; SSID stays nil
        return;
    }
    // First time — show the system permission dialog (must be on main thread)
    dispatch_async(dispatch_get_main_queue(), ^{
        self->_locationManager = [[CLLocationManager alloc] init];
        self->_locationManager.delegate = self;
        [self->_locationManager requestWhenInUseAuthorization];
    });
}

// Called on iOS 14+
- (void)locationManagerDidChangeAuthorization:(CLLocationManager *)manager
    API_AVAILABLE(ios(14.0)) {
    if (manager.authorizationStatus == kCLAuthorizationStatusAuthorizedWhenInUse ||
        manager.authorizationStatus == kCLAuthorizationStatusAuthorizedAlways) {
        [self fetchSSIDThenEmit];
    }
}

// Called on iOS < 14
- (void)locationManager:(CLLocationManager *)manager
    didChangeAuthorizationStatus:(CLAuthorizationStatus)status {
    if (status == kCLAuthorizationStatusAuthorizedWhenInUse ||
        status == kCLAuthorizationStatusAuthorizedAlways) {
        [self fetchSSIDThenEmit];
    }
}

// ─────────────────────────────────────────────────────────────────────────────
//  Debounce + deduplication
// ─────────────────────────────────────────────────────────────────────────────

- (void)scheduleEmit {
    if (!_emitQueue) return;
    NSInteger myVersion = ++_emitVersion;
    __weak typeof(self) weak = self;
    dispatch_after(dispatch_time(DISPATCH_TIME_NOW,
                                  (int64_t)(kDebounceDelay * NSEC_PER_SEC)),
                   _emitQueue, ^{
        __strong typeof(weak) s = weak;
        if (!s || s->_emitVersion != myVersion) return; // superseded by newer call
        [s doEmit];
    });
}

- (void)doEmit {
    // isWifiConnected: WiFi radio associated with an AP (path exists locally)
    BOOL wifi = _wifiPath &&
                nw_path_get_status(_wifiPath) == nw_path_status_satisfied;

    // isWifiWithInternet: WiFi path + probe confirms 8.8.8.8:53 reachable via WiFi.
    // Default to NO until the first probe result arrives — this prevents the false
    // positive where WiFi is connected to a router with no upstream internet and
    // nw_path_status_satisfied incorrectly suggests internet is available.
    BOOL wifiInternet = wifi && (_hasProbe ? _probeResult : NO);

    // isInternetConnected:
    //   • WiFi active   → require probe confirmation (same as wifiInternet)
    //   • Cellular/Ethernet active → trust the OS; these are validated at the
    //     system level and nw_path_status_satisfied reliably means internet.
    //   WiFi's nw_path_status_satisfied is NOT sufficient — a router with no
    //   upstream still reports satisfied for local network access.
    BOOL internet  = NO;
    NSString *type = @"none";

    if (_allPath && nw_path_get_status(_allPath) == nw_path_status_satisfied) {
        if (nw_path_uses_interface_type(_allPath, nw_interface_type_wifi)) {
            type     = @"wifi";
            internet = wifiInternet;      // probe-verified only
        } else if (nw_path_uses_interface_type(_allPath, nw_interface_type_cellular)) {
            type     = @"cellular";
            internet = YES;               // OS validates cellular
        } else if (nw_path_uses_interface_type(_allPath, nw_interface_type_wired)) {
            type     = @"ethernet";
            internet = YES;               // OS validates ethernet
        } else {
            type     = @"other";
            internet = YES;
        }
    }

    // Deduplication — skip emission if the 4 key fields are unchanged
    if (wifi == _lastWifi && internet == _lastInternet &&
        wifiInternet == _lastWifiInternet &&
        [type isEqualToString:_lastType ?: @""]) {
        return;
    }

    _lastWifi         = wifi;
    _lastInternet     = internet;
    _lastWifiInternet = wifiInternet;
    _lastType         = type;

    [self sendEventWithName:@"NetworkStatusChanged" body:[self buildCurrentStatus]];
}

// ─────────────────────────────────────────────────────────────────────────────
//  Status builder
// ─────────────────────────────────────────────────────────────────────────────

- (NSDictionary *)buildCurrentStatus {
    // isWifiConnected: WiFi radio associated with an AP (path exists locally)
    BOOL wifi = _wifiPath &&
                nw_path_get_status(_wifiPath) == nw_path_status_satisfied;

    // isWifiWithInternet: WiFi path + probe confirms 8.8.8.8:53 reachable via WiFi.
    // Default to NO until the first probe result arrives — this prevents the false
    // positive where WiFi is connected to a router with no upstream internet and
    // nw_path_status_satisfied incorrectly suggests internet is available.
    BOOL wifiInternet = wifi && (_hasProbe ? _probeResult : NO);

    // isInternetConnected:
    //   • WiFi active   → require probe confirmation (same as wifiInternet)
    //   • Cellular/Ethernet active → trust the OS; these are validated at the
    //     system level and nw_path_status_satisfied reliably means internet.
    //   WiFi's nw_path_status_satisfied is NOT sufficient — a router with no
    //   upstream still reports satisfied for local network access.
    BOOL internet  = NO;
    NSString *type = @"none";

    if (_allPath && nw_path_get_status(_allPath) == nw_path_status_satisfied) {
        if (nw_path_uses_interface_type(_allPath, nw_interface_type_wifi)) {
            type     = @"wifi";
            internet = wifiInternet;      // probe-verified only
        } else if (nw_path_uses_interface_type(_allPath, nw_interface_type_cellular)) {
            type     = @"cellular";
            internet = YES;               // OS validates cellular
        } else if (nw_path_uses_interface_type(_allPath, nw_interface_type_wired)) {
            type     = @"ethernet";
            internet = YES;               // OS validates ethernet
        } else {
            type     = @"other";
            internet = YES;
        }
    }

    // CLLocationManager.authorizationStatus — class method works on all versions
    CLAuthorizationStatus locStatus = [CLLocationManager authorizationStatus];
    BOOL locPermission = (locStatus == kCLAuthorizationStatusAuthorizedWhenInUse ||
                          locStatus == kCLAuthorizationStatusAuthorizedAlways);
    BOOL locEnabled    = [CLLocationManager locationServicesEnabled];

    return @{
        @"isWifiConnected"        : @(wifi),
        @"isInternetConnected"    : @(internet),
        @"isWifiWithInternet"     : @(wifiInternet),
        @"connectionType"         : type,
        @"locationPermission"     : @(locPermission),
        @"locationServiceEnabled" : @(locEnabled),
        @"wifiSSID"               : _cachedSSID ?: [NSNull null],
    };
}

// ─────────────────────────────────────────────────────────────────────────────
//  Lifecycle
// ─────────────────────────────────────────────────────────────────────────────

/// Called when the React Native bridge is torn down (app background, reload).
- (void)invalidate {
    [self stopMonitoring];
    [super invalidate];
}

@end
