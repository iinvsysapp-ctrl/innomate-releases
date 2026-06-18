#import <React/RCTBridgeModule.h>
#import <React/RCTEventEmitter.h>

NS_ASSUME_NONNULL_BEGIN

/// iOS mirror of the Android NetworkStatusModule.
///
/// Monitors WiFi / internet connectivity using Network.framework (NWPathMonitor)
/// and an active TCP probe to 8.8.8.8:53 bound to the WiFi interface — the same
/// strategy as the Android side — so isWifiWithInternet reflects real internet
/// availability, not just the OS-cached validated flag.
///
/// JS contract (identical to Android):
///   NativeModules.NetworkStatusModule.getConnectionStatus() → Promise<Status>
///   NativeEventEmitter.addListener("NetworkStatusChanged", cb) → subscription
///
/// Status fields:
///   isWifiConnected        boolean  — WiFi radio is associated with an AP
///   isInternetConnected    boolean  — any transport has confirmed internet
///   isWifiWithInternet     boolean  — WiFi specifically carries internet
///   connectionType         string   — "wifi"|"cellular"|"ethernet"|"other"|"none"
///   wifiSSID               string|null
///   locationPermission     boolean
///   locationServiceEnabled boolean
@interface NetworkStatusModule : RCTEventEmitter <RCTBridgeModule>
@end

NS_ASSUME_NONNULL_END
