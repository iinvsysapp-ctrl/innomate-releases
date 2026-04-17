// Web/desktop stub — actual decryption is handled by the native BLE security module
// on the mobile platform (BluetoothSecurity/security.js).
// If you need web-side decryption, implement it here using the Web Crypto API.
export const decrypt_data = (_payload, _random_number) => {
	throw new Error(
		"decrypt_data is not implemented on this platform. Use the native BLE security module.",
	);
};
