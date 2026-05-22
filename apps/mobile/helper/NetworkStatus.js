import { NativeModules, NativeEventEmitter } from 'react-native';

const { NetworkStatusModule } = NativeModules;

if (__DEV__ && !NetworkStatusModule) {
    console.warn(
        '[NetworkStatus] Native module not found.\n' +
        'Rebuild the Android app after adding NetworkStatusPackage to MainApplication.kt.'
    );
}

const emitter = NetworkStatusModule ? new NativeEventEmitter(NetworkStatusModule) : null;

/**
 * One-shot query — returns the current connection state as a Promise.
 *
 * Resolves to:
 *   {
 *     isWifiConnected:     boolean  — WiFi radio is associated with an AP
 *     isInternetConnected: boolean  — any transport has validated internet
 *     isWifiWithInternet:  boolean  — WiFi specifically carries validated internet
 *     connectionType:      string   — "wifi" | "cellular" | "ethernet" | "other" | "none"
 *   }
 */
export const getConnectionStatus = () => {
    if (!NetworkStatusModule) {
        return Promise.resolve({
            isWifiConnected: false,
            isInternetConnected: false,
            isWifiWithInternet: false,
            connectionType: 'unknown',
        });
    }
    return NetworkStatusModule.getConnectionStatus();
};

/**
 * Subscribe to real-time network status changes.
 * The native layer fires an event whenever:
 *   - A new network interface becomes available or is lost
 *   - The VALIDATED flag changes (e.g. captive portal signed in → internet now works)
 *
 * @param {Function} callback  Receives a status object identical to getConnectionStatus
 * @returns {Function}         Call the returned function to unsubscribe
 */
export const subscribeToNetworkChanges = (callback) => {
    if (!emitter) return () => {};
    const subscription = emitter.addListener('NetworkStatusChanged', callback);
    return () => subscription.remove();
};

export default NetworkStatusModule;
