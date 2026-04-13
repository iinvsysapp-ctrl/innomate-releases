import Toast from "react-native-root-toast";
import { Linking, View, Text, Image, Platform, Dimensions, Keyboard } from "react-native";
// import Globalstrings from "../../Application_Configuration_Modules/Localisation/Localisation";
// import DialogService from "../Component_Layer/DialogBox/popUpClass";
// import { PRODUCT_TYPE } from "../../constants";

const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get("window");

// ---------- Keyboard height tracking (module-level, lives for app lifetime) ----------
let _keyboardHeight = 0;

Keyboard.addListener("keyboardDidShow", (e) => {
	_keyboardHeight = e.endCoordinates.height;
});

Keyboard.addListener("keyboardDidHide", () => {
	_keyboardHeight = 0;
});

/**
 * Returns the toast position.
 * When the keyboard is open the toast is placed 20 px above it so it is
 * always visible regardless of any bottom-sheet or keyboard overlay.
 */
const getToastPosition = () => {
	if (_keyboardHeight > 0) {
		// Negative = offset from the bottom edge of the screen.
		// Place toast 20 px above the top of the keyboard.
		return -(_keyboardHeight + 20);
	}
	return Platform.OS === "android"
		? Toast.positions.BOTTOM - SCREEN_HEIGHT * 0.1
		: Toast.positions.BOTTOM - SCREEN_HEIGHT * 0.12;
};
// --------------------------------------------------------------------------------------

const defaultToastConfig = {
	duration: Toast.durations.SHORT,
	// position is resolved dynamically via getToastPosition() at show-time
	shadow: false,
	animation: true,
	hideOnPress: true,
	opacity: 1,
};

let _activeRootToast = null;

const DEFAULT_TOAST_LOGO = require("../../../../../apps/mobile/assets/images/logo.png");

const _showRootToast = (message, duration = defaultToastConfig.duration, onHiddenCallback) => {
	if (!message) return;

	try {
		if (_activeRootToast) Toast.hide(_activeRootToast);
	} catch (e) {}

	const content = (
		<View style={{ flexDirection: "row", alignItems: "center", flexShrink: 1 }}>
			{DEFAULT_TOAST_LOGO && (
				<Image
					source={DEFAULT_TOAST_LOGO}
					style={{ width: 25, height: 25, marginRight: 8, borderRadius: 6 }}
					resizeMode="cover"
				/>
			)}
			<Text
				style={{
					color: "#fdf8f8ff",
					fontSize: 12,
					fontWeight: "500",
					flexShrink: 1,
				}}
				numberOfLines={0}
			>
				{message}
			</Text>
		</View>
	);

	_activeRootToast = Toast.show(content, {
		...defaultToastConfig,
		// Resolve position at call-time so it always reflects the current
		// keyboard state and stays above any bottom popup / keyboard overlay.
		position: getToastPosition(),
		duration,
		containerStyle: {
			borderRadius: 30,
			paddingHorizontal: 15,
			paddingVertical: 7,
			maxWidth: SCREEN_WIDTH * 0.9,
			alignSelf: "center",
			backgroundColor: "rgba(49, 49, 49, 0.96)",
		},
		onHidden: () => {
			_activeRootToast = null;
			if (typeof onHiddenCallback === "function") {
				try {
					onHiddenCallback();
				} catch (e) {}
			}
		},
	});
};

export const toastShow = (message) => {
	_showRootToast(message, defaultToastConfig.duration, null);
};

export const toastShowONOFF = (message, callback = null) => {
	_showRootToast(message, Toast.durations.SHORT, callback);
};

// export const malFunction_alert = (Title, message, functionCall) => {
// 	DialogService.show({
// 		model: 3,
// 		title: Title,
// 		desc: message,
// 		but2Text: Globalstrings.ok,
// 		but2Func: () => functionCall(),
// 	});
// };

// export const singleAlert = (Title, message) =>
// 	DialogService.show({
// 		model: 3,
// 		title: Title,
// 		desc: message,
// 		but2Text: Globalstrings.ok,
// 		but2Func: () => {},
// 	});

// export const AlertButton = (Title, message) =>
// 	DialogService.show({
// 		model: 3,
// 		title: Title,
// 		desc: message,
// 		but1Text: Globalstrings.cancel,
// 		but1Func: () => {},
// 		but2Text: Globalstrings.ok,
// 		but2Func: () => Linking.canOpenURL("app-settings:"),
// 	});

// export const single_message_callback_alert = (Title, message, functionCall) => {
// 	DialogService.show({
// 		model: 3,
// 		title: Title,
// 		desc: message,
// 		but2Text: Globalstrings.ok,
// 		but2Func: (param) => functionCall(param),
// 	});
// };
