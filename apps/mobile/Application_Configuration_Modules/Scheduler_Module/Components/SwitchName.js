import { StyleSheet, Text, TextInput, View, Pressable } from "react-native";
import React from "react";
import SelectDropdown from "react-native-select-dropdown";
import Entypo from "react-native-vector-icons/Entypo";
import { useSelector } from "react-redux";
import { useResponsive } from "../scheduler_component/config";
import { FONT_FAMILY_REGULAR } from "../../common_constants";
import { singleAlert, toastShow } from "../../screenComponents/All_toast";
import { FAN_CONTROL, LIGHT_DIMMER } from "../../../constants";
import { elementProps } from "@packages/shared";
import { BORDER_RADIUS } from "@packages/shared/theme/base/spacing";

// const toPascalCase = (str) =>
// 	str
// 		?.split(" ")
// 		.map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
// 		.join(" ");

const toPascalCase = (str) => str ?? "";

const dropdown = (color) => {
	return (
		<View {...elementProps("SwitchName_Container")}>
			<Entypo name="chevron-small-down" size={18} color={color} />
		</View>
	);
};

const SwitchName = ({
	value,
	onChangeText,
	onBlur,
	error,
	touched,
	placeholder,
	filterList,
	onTypePress,
	onSelect,
	typeValue,
	access = null,
	itemList,
	theme,
	productId = 5,
}) => {
	// const THEME = useSelector((state) => state.ui_state.app_theme);
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx, rfFromPx, hpFromPx } = useResponsive();
	const canEditSwitchType = productId == 5;

	const handleSelect = (selectedItem, index) => {
		if (
			!itemList?.is_dimmer_supported &&
			(selectedItem?.switch_type == LIGHT_DIMMER || selectedItem?.switch_type == FAN_CONTROL)
		) {
			toastShow(`${selectedItem?.switch_type} not supported for this switch`);
			onSelect("", index);
			return;
		} else if (itemList?.is_dimmer_supported && selectedItem?.switch_type == LIGHT_DIMMER) {
			singleAlert(
				"Warning !",
				"Please ensure a dimmable light is connected. Using a non-dimmable device may cause flickering",
			);
		}
		onSelect(selectedItem, index);
	};

	const styles = StyleSheet.create({
		switchRow: {
			flexDirection: "row",
			alignItems: "center",
			// marginVertical: 10,
			// backgroundColor: "#fff",
			borderRadius: BORDER_RADIUS.sm,
			height: hpFromPx(isTablet ? 70 : 56),
			paddingHorizontal: wpFromPx(28),

			// marginBottom: 20,
			// elevation: 1,
			// flex: 1,
			// backgroundColor: "red",
		},
		input: {
			flex: 1,
			height: "100%",

			// borderBottomWidth: 2,
			borderBottomColor: "#eee",
			borderRadius: 10,
			paddingHorizontal: 12,
			// backgroundColor: "#fff",
			fontFamily: FONT_FAMILY_REGULAR,
			fontSize: rfFromPx(isTablet ? 18 : 16),
			// marginRight: 8,
		},
		inputError: {
			borderBottomColor: "#ff5252",
		},
		dropdownButton: {
			flex: 1,
			height: hpFromPx(40),
			backgroundColor: theme?.colors?.card2,
			borderRadius: 10,
			borderWidth: 0,
			flexDirection: "row-reverse",
			alignItems: "center",
			justifyContent: "space-between",
			paddingHorizontal: wpFromPx(12),
		},
		dropdownButtonText: {
			color: theme?.colors?.textPrimary,
			fontSize: rfFromPx(isTablet ? 16 : 12),
			textAlign: "left",
		},
		dropdownMenu: {
			backgroundColor: theme?.colors?.card2,
			borderRadius: 10,
			elevation: 4,
		},
		dropdownRow: {
			backgroundColor: theme?.colors?.card2,
			borderBottomColor: theme?.colors?.divider1,
			borderBottomWidth: 1,
			height: 40,
		},
		dropdownRowText: {
			color: theme?.colors?.textPrimary,
			fontSize: rfFromPx(isTablet ? 16 : 12),
			textAlign: "left",
			paddingHorizontal: 12,
		},
		errorText: {
			color: "#ff5252",
			fontSize: rfFromPx(isTablet ? 16 : 12),
			// marginTop: 14,
			position: "absolute",
			bottom: rfFromPx(isTablet ? -20 : -18),
			left: 5,
		},
	});

	return (
		<View style={[styles.switchRow, { backgroundColor: theme?.colors?.card1 }]}>
			{/* TextInput */}
			<TextInput
				{...elementProps("SwitchName_Input")}
				style={[
					styles.input,
					{ color: theme?.colors?.textPrimary },
					error && touched ? styles.inputError : null,
				]}
				defaultValue={value}
				onChangeText={onChangeText}
				onBlur={onBlur}
				placeholder={placeholder}
				placeholderTextColor={theme?.colors?.textSecondary}
				editable={access == null || access == "1"}
			/>

			{/* Dropdown */}
			{canEditSwitchType && (
				<SelectDropdown
					data={filterList}
					onSelect={handleSelect}
					defaultButtonText="Select the field"
					buttonTextAfterSelection={(selectedItem) => {
						if (
							!itemList?.is_dimmer_supported &&
							(selectedItem?.switch_type == LIGHT_DIMMER || selectedItem?.switch_type == FAN_CONTROL)
						) {
							return "Select the type";
						}
						return toPascalCase(selectedItem.switch_type);
					}}
					rowTextForSelection={(item) => toPascalCase(item.switch_type)}
					buttonStyle={styles.dropdownButton}
					buttonTextStyle={styles.dropdownButtonText}
					dropdownStyle={styles.dropdownMenu}
					rowStyle={styles.dropdownRow}
					rowTextStyle={styles.dropdownRowText}
					renderDropdownIcon={() => dropdown(theme?.colors?.textPrimary)}
					dropdownIconPosition="right"
					defaultValue={filterList.find((item) => item.switch_type === typeValue)}
				/>
			)}

			{!(access == null || access == "1") && (
				<Pressable
					{...elementProps("SwitchName_Button")}
					style={StyleSheet.absoluteFill}
					onPress={() =>
						toastShow("You don't have permission to edit the switch name or switch type!")
					}
				/>
			)}

			{error && touched && <Text style={styles.errorText}>{error}</Text>}
		</View>
	);
};

export default SwitchName;
