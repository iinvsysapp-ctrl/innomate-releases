// components/SettingsItem.js
import React from "react";
import { Text, TouchableOpacity, StyleSheet, View } from "react-native";
import { FONT_FAMILY_REGULAR } from "../../../config/theme";
import { useSelector } from "react-redux";
import BackIcon from "../../../assets/Svg/BackIcon";
import AddIcon from "../../../assets/Svg/AddIcon";
import { useResponsive } from "../../../config/responsiveConvert";
import { elementProps } from "@packages/shared";
import ToggleSwitch from "toggle-switch-react-native";
import { PRIMARY } from "../../../Application_Configuration_Modules/common_constants";
import { BORDER_RADIUS } from "@packages/shared/theme/base/spacing";

const SettingsItem = ({
	item,
	onPress,
	toggle,
	setToggle,
	isFirst,
	isLast,
	currentSwitchboard,
	associative_devices,
	serial_no,
}) => {
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();
	const selectedDeviceIndex = associative_devices?.findIndex(
		(dev) => (dev.Name || dev.name) === currentSwitchboard,
	);
	const settingsDetails = useSelector((s) => s.settings_state?.settings_data[serial_no]);

	const dynamicRowStyle = {
		...(isFirst && {
			borderTopLeftRadius: BORDER_RADIUS.sm,
			borderTopRightRadius: BORDER_RADIUS.sm,
			borderBottomLeftRadius: 5,
			borderBottomRightRadius: 5,
		}),
		...(isLast && {
			borderBottomLeftRadius: BORDER_RADIUS.sm,
			borderBottomRightRadius: BORDER_RADIUS.sm,
			borderTopLeftRadius: 5,
			borderTopRightRadius: 5,
		}),
		...(!isFirst &&
			!isLast && {
				borderRadius: 5,
			}),
	};

	let rightComponent = null;
	if (item.type === "arrowIcon") {
		rightComponent = (
			<View style={{ transform: [{ rotate: "180deg" }] }}>
				<BackIcon color={app_theme?.mode == "dark" ? "#797979" : "#797979"} />
			</View>
		);
	} else if (item.type === "ToggleButton") {
		rightComponent = (
			// <Switch
			// value={toggle}
			//onValueChange={setToggle}
			//thumbColor={toggle ? "#cbaf87" : "#ccc"}
			// trackColor={{ false: "#ccc", true: "#cbaf87" }}
			///>
			<ToggleSwitch
				onColor={app_theme?.mode == "dark" ? "#CBAF87" : "#CBAF87"}
				offColor={app_theme?.mode == "dark" ? "#000000" : "#E6EBEC"}
				size="medium"
				thumbOnStyle={{ backgroundColor: "white" }}
				thumbOffStyle={{ backgroundColor: PRIMARY }}
				isOn={toggle || false}
				onToggle={setToggle}
			/>
		);
	} else if (item.type === "AddIcon") {
		rightComponent = (
			<AddIcon
				width={wpFromPx(isTablet ? 20 : 20)}
				height={hpFromPx(isTablet ? 20 : 20)}
				color={app_theme?.mode == "dark" ? "#797979" : "#797979"}
			/>
		);
	}

	const styles = StyleSheet.create({
		container: {
			flexDirection: "row",
			alignItems: "center",
			paddingHorizontal: wpFromPx(isTablet ? 28 : 28),
			paddingVertical: hpFromPx(isTablet ? 24 : 20),
			marginBottom: 2,
		},
		label: {
			flex: 1,
			fontSize: rfFromPx(isTablet ? 18 : 14),
			fontFamily: FONT_FAMILY_REGULAR,
		},
	});

	return (
		<TouchableOpacity
			{...elementProps(`SettingsItem_${item.title.replace(/\s+/g, "")}`)}
			style={[
				styles.container,
				{ backgroundColor: app_theme?.mode == "dark" ? "#23262A" : "#ffffff" },
				dynamicRowStyle,
			]}
			activeOpacity={item.type === "None" ? 1 : 0.7}
			onPress={onPress}
		>
			<View style={{ flex: 1 }}>
				<Text
					{...elementProps(`SettingsItem_Label_${item.title.replace(/\s+/g, "")}`)}
					style={[
						styles.label,
						{
							color: app_theme?.mode == "dark" ? "#F2F2F2" : "#323232",

							textAlignVertical: "center",
						},
					]}
				>
					{item.title}
				</Text>

				{item.type == "Text" && (
					<Text
						{...elementProps(`SettingsItem_SubText_${item.title.replace(/\s+/g, "")}`)}
						style={{
							marginTop: hpFromPx(5),
							color: app_theme?.mode == "dark" ? "rgba(242, 242, 242, 0.5)" : "rgba(50, 50, 50, 0.5)",
							fontSize: rfFromPx(isTablet ? 16 : 12),
						}}
					>
						{settingsDetails?.router_ssid != "-" && settingsDetails?.router_ssid}
					</Text>
				)}
			</View>
			{rightComponent}
		</TouchableOpacity>
	);
};

export default SettingsItem;
