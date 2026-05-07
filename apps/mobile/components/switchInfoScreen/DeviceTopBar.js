import { Animated, Text, TouchableOpacity, View } from "react-native";
import { FONT_FAMILY_BOLD, FONT_FAMILY_REGULAR } from "../../config/theme";
import SwitchToggle from "react-native-switch-toggle";
import DisconnectedSVG from "../../Application_Configuration_Modules/commonAssets/svg/DisconnectedSVG";
import {
	ArrowIcon,
	elementProps
} from "@packages/shared";

const DeviceTopBar = ({
	onBack,
	onMenu,
	switchName,
	panelName,
	variant,
	currentLevel,
	onOffStatus,
	connectivity,
	AppLockOn,
	onTogglePress,
	toggleFadeAnim,
	switch_index,
	loadingStatus,
	theme,
	wpFromPx,
	hpFromPx,
	rfFromPx,
	isTablet,
}) => {
	const isFan = variant === "fan";
	const isDimmer = variant === "dimmer";

	return (
		<View
			style={{
				flexDirection: "row",
				alignItems: "center",
				justifyContent: "space-between",
				paddingHorizontal: wpFromPx(18),
				paddingTop: hpFromPx(8),
				paddingBottom: hpFromPx(10),
			}}
		>
			{/* Back button */}
			<TouchableOpacity {...elementProps("DeviceTopBar_Back_Button")} onPress={onBack} style={{ padding: 4 }}>
				<ArrowIcon />
			</TouchableOpacity>

			{/* Centre: switch name + panel name + level + toggle */}

			{/* Menu button */}
			<TouchableOpacity {...elementProps("DeviceTopBar_Menu_Button")} onPress={onMenu} style={{ padding: 4 }}>
				<Text
					style={{
						fontSize: rfFromPx(22),
						color: theme.colors.text,
						letterSpacing: 1,
					}}
				>
					⋮
				</Text>
			</TouchableOpacity>
		</View>
	);
};
export default DeviceTopBar;
