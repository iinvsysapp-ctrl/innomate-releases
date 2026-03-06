import { PermissionsAndroid, Linking, Alert, Platform } from "react-native";

/**
 * Check and request RECEIVE_SMS permission.
 * @returns {Promise<boolean>} true if permission is granted, false otherwise.
 */
export const checkAndRequestPermission = async () => {
	// iOS doesn't need SMS permission
	if (Platform.OS !== "android") return false;

	// 1. Check current status first
	const alreadyGranted = await PermissionsAndroid.check(
		PermissionsAndroid.PERMISSIONS.RECEIVE_SMS,
	);

	if (alreadyGranted) {
		console.log("✅ Permission already granted");
		return true;
	}

	// 2. Request permission and get detailed status
	const result = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.RECEIVE_SMS, {
		title: "SMS Permission",
		message: "App needs SMS access to auto-read OTP",
		buttonPositive: "Allow",
		buttonNegative: "Deny",
	});

	// 3. Handle all possible statuses
	switch (result) {
		case PermissionsAndroid.RESULTS.GRANTED:
			console.log("✅ GRANTED — permission allowed");
			return true;

		case PermissionsAndroid.RESULTS.DENIED:
			console.log("❌ DENIED — user said no, can ask again");
			return false;

		case PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN:
			console.log("🚫 BLOCKED — user said never ask again");
			Alert.alert("Permission Blocked", "Please enable SMS permission from App Settings", [
				{ text: "Cancel", style: "cancel" },
				{ text: "Open Settings", onPress: () => Linking.openSettings() },
			]);
			return false;

		default:
			return false;
	}
};
