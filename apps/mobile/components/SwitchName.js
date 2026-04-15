import { StyleSheet, Text, TextInput, View } from "react-native";
import React from "react";
import SelectDropdown from "react-native-select-dropdown";
import Entypo from "react-native-vector-icons/Entypo";
import { PRIMARY } from "../config/theme";
import { useSelector } from "react-redux";
import { toPascalCase } from "../UserControl_Management/helper";
import { useResponsive } from "../config/responsiveConvert";
import { FAN_CONTROL, LIGHT_DIMMER, PRODUCT_TYPE } from "../constants";
import {
	singleAlert,
	toastShow,
} from "../Application_Configuration_Modules/screenComponents/All_toast";

const dropdown = () => {
	return (
		<View>
			<Entypo name="chevron-small-down" size={18} color={"black"} />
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
	typeError,
	typeTouched,
	itemList,
}) => {
	const THEME = useSelector((state) => state.ui_state.app_theme);
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx } = useResponsive();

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
				"Please ensure a dimmable light is connected. Using a non-dimmable device may cause flickering"
			);
		}
		onSelect(selectedItem, index);
	};
	return (
		<View
			style={[
				styles.switchRow,
				{ backgroundColor: PRODUCT_TYPE == 5 ? (THEME.mode === "dark" ? "#333" : "#fff") : null },
			]}
		>
			<View
				style={{
					flex: 1,
					backgroundColor: PRODUCT_TYPE == 5 ? (THEME.mode === "dark" ? "#333" : "#fff") : null,
				}}
			>
				<TextInput
					style={[
						styles.input,
						{
							fontSize: wpFromPx(isTablet ? 20 : 13),
							color:
								PRODUCT_TYPE == 5 ? (THEME.mode === "dark" ? "#fff" : "#000") : PRIMARY.textColor,
						},
					]}
					value={value}
					onChangeText={onChangeText}
					onBlur={onBlur}
					placeholder={placeholder}
					placeholderTextColor={
						PRODUCT_TYPE == 5
							? THEME.mode === "dark"
								? "#fff"
								: "#585757ff"
							: PRIMARY.placeholderTextColor
					}
				/>
				<View style={{ flex: 1 }}>
					{touched && error && (
						<Text style={{ color: "red", fontSize: 11, marginTop: 2 }}>{error}</Text>
					)}
				</View>
			</View>
			<View style={{ flex: 1, marginRight: wpFromPx(isTablet ? 50 : 40) }}>
				<SelectDropdown
					data={filterList}
					onSelect={handleSelect}
					defaultButtonText="Select the type"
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
					renderDropdownIcon={dropdown}
					dropdownIconPosition="right"
					defaultValue={typeValue}
					showsVerticalScrollIndicator={false}
					scrollViewProps={{ showsVerticalScrollIndicator: false }}
				/>
			</View>
		</View>
	);
};

const styles = StyleSheet.create({
	switchRow: {
		flexDirection: "row",
		alignItems: "center",
		marginVertical: 10,
		borderRadius: 12,
		padding: 8,
		marginBottom: 20,
		elevation: 1,
		flex: 1,
	},
	input: {
		flex: 1,
		height: 45,
		color: "black",
		borderBottomWidth: 2,
		borderBottomColor: "#eee",
		borderRadius: 0,
		paddingHorizontal: 12,
		marginRight: 8,
	},
	inputError: {
		borderBottomColor: "#ff5252",
	},
	dropdownButton: {
		flex: 1,
		height: 40,
		backgroundColor: "#f5f5f5",
		borderRadius: 8,
		borderWidth: 0,
		flexDirection: "row-reverse",
		alignItems: "center",
		justifyContent: "space-between",
		paddingHorizontal: 12,
	},
	dropdownButtonText: {
		color: "#222",
		fontSize: 14,
		textAlign: "left",
	},
	dropdownMenu: {
		backgroundColor: "#fff",
		borderRadius: 8,
		elevation: 4,
	},
	dropdownRow: {
		backgroundColor: "#fff",
		borderBottomColor: "#eee",
		borderBottomWidth: 1,
		height: 40,
	},
	dropdownRowText: {
		color: "black",
		fontSize: 14,
		textAlign: "left",
		paddingHorizontal: 12,
	},
	errorText: {
		color: "#ff5252",
		marginTop: 4,
		position: "absolute",
		bottom: -22,
		left: 0,
	},
});

export default SwitchName;
