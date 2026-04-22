// SwitchName.jsx
import React, { useState, useEffect } from "react";
import {
	StyleSheet,
	Text,
	TextInput,
	View,
	Modal,
	TouchableOpacity,
	ScrollView,
	Switch,
	Pressable,
} from "react-native";
import SelectDropdown from "react-native-select-dropdown";
import Entypo from "react-native-vector-icons/Entypo";
import AntDesign from "react-native-vector-icons/AntDesign";
import { PRIMARY } from "../config/theme";
import { useSelector } from "react-redux";
import { toPascalCase } from "../UserControl_Management/helper";
import { useResponsive } from "../config/responsiveConvert";
import { FAN_CONTROL, LIGHT_DIMMER, PRODUCT_TYPE } from "../constants";
import {
	singleAlert,
	toastShow,
} from "../Application_Configuration_Modules/screenComponents/All_toast";
import { useTheme } from "@packages/shared";

// ─── IR Config ───────────────────────────────────────────────────────────────

const IR_Support = [
	{
		label: "TV",
		value: "tv",
		Inputs: [
			{
				id: "tvBrand",
				label: "TV Brand Name",
				type: "select",
				options: [
					"Select brand",
					"Samsung",
					"LG",
					"Sony",
					"TCL",
					"Hisense",
					"Philips",
					"Panasonic",
				],
			},
			{
				id: "tvModel",
				label: "TV Model Name",
				type: "text",
				placeholder: "e.g. Samsung Crystal 4K UHD AU7700",
			},
			{
				id: "screenSize",
				label: "Screen Size",
				type: "select",
				options: [
					"Select screen size",
					"24 Inches",
					"32 Inches",
					"40 Inches",
					"43 Inches",
					"50 Inches",
					"55 Inches",
					"65 Inches",
					"75 Inches",
				],
			},
		],
	},
	{
		label: "AC",
		value: "ac",
		Inputs: [
			{
				id: "acBrand",
				label: "AC Brand Name",
				type: "select",
				options: [
					"Select brand",
					"Daikin",
					"Mitsubishi",
					"LG",
					"Samsung",
					"Carrier",
					"Voltas",
					"Blue Star",
					"Hitachi",
				],
			},
			{
				id: "acModel",
				label: "Model Name",
				type: "text",
				placeholder: "Enter model name",
			},
			{
				id: "capacity",
				label: "Capacity",
				type: "text",
				placeholder: "Enter capacity in ton",
			},
			{
				id: "roomSize",
				label: "Room Size",
				type: "select",
				options: [
					"Select room size",
					"Small (< 100 sq ft)",
					"Medium (100–200 sq ft)",
					"Large (200–350 sq ft)",
					"Extra Large (> 350 sq ft)",
				],
			},
		],
	},
];

// ─── IR Details Modal ─────────────────────────────────────────────────────────

const IRModal = ({ visible, product, onSave, onClose, theme, initialData = {} }) => {
	const THEME = useSelector((state) => state.ui_state.app_theme);
	const [formData, setFormData] = useState(initialData);

	useEffect(() => {
		// Populate form with saved data when modal opens
		if (visible) {
			setFormData(initialData || {});
		}
	}, [visible, initialData]);

	if (!product) return null;

	const isDark = THEME?.mode === "dark";
	const surfaceBg = isDark ? "#2a2a2a" : "#f5f5f5";
	const inputBg = isDark ? "#333" : "#fff";
	const textColor = isDark ? "#fff" : "#111";
	const subColor = isDark ? "#aaa" : "#666";
	const borderColor = isDark ? "#444" : "#e0e0e0";
	const sheetBg = isDark ? "#1e1e1e" : "#fff";

	const update = (id, value) => setFormData((prev) => ({ ...prev, [id]: value }));

	return (
		<Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
			<Pressable style={styles.overlay} onPress={onClose}>
				{/* Inner Pressable stops tap inside sheet from closing */}
				<Pressable style={[styles.sheet, { backgroundColor: theme.colors.card1 }]}>
					<View style={[styles.handle, { backgroundColor: theme.colors.divider1 }]} />

					{/* Header */}
					<View style={styles.modalHeader}>
						<Text style={[styles.modalTitle, { color: theme.colors.textPrimary }]}>
							{product.label} Details
						</Text>
						<TouchableOpacity style={styles.closeBtn} onPress={onClose}>
							<AntDesign name="close" size={14} color={theme.colors.textSecondary} />
						</TouchableOpacity>
					</View>

					<ScrollView showsVerticalScrollIndicator={false}>
						{product.Inputs.map((field) => (
							<View key={field.id} style={styles.fieldWrap}>
								{field.type === "toggle" ? (
									<View
										style={[
											styles.toggleRow,
											{ backgroundColor: theme.colors.card1, borderColor: theme.colors.divider1 },
										]}
									>
										<Text style={[styles.toggleLabel, { color: theme.colors.textPrimary }]}>
											{field.label}
										</Text>
										<Switch
											value={!!formData[field.id]}
											onValueChange={(val) => update(field.id, val)}
											trackColor={{ false: theme.colors.divider1, true: "#1D9E75" }}
											thumbColor="#fff"
										/>
									</View>
								) : field.type === "select" ? (
									<>
										<Text style={[styles.fieldLabel, { color: theme.colors.textSecondary }]}>
											{field.label}
										</Text>
										<SelectDropdown
											data={field.options.slice(1)}
											defaultButtonText={field.options[0]}
											defaultValue={
												formData[field.id] && formData[field.id] !== field.options[0]
													? formData[field.id]
													: null
											}
											onSelect={(item) => update(field.id, item)}
											buttonTextAfterSelection={(item) => item}
											rowTextForSelection={(item) => item}
											buttonStyle={[
												styles.dropdownBtn,
												{ backgroundColor: theme.colors.card2, borderColor: theme.colors.divider1 },
											]}
											buttonTextStyle={[styles.dropdownBtnText, { color: theme.colors.textPrimary }]}
											dropdownStyle={[styles.dropdownMenu, { backgroundColor: inputBg }]}
											rowStyle={[styles.dropdownRow, { borderBottomColor: theme.colors.divider1 }]}
											rowTextStyle={[styles.dropdownRowText, { color: theme.colors.textPrimary }]}
											renderDropdownIcon={() => (
												<Entypo name="chevron-small-down" size={18} color={subColor} />
											)}
											dropdownIconPosition="right"
											showsVerticalScrollIndicator={false}
										/>
									</>
								) : (
									<>
										<Text style={[styles.fieldLabel, { color: theme.colors.textSecondary }]}>
											{field.label}
										</Text>
										<TextInput
											style={[
												styles.fieldInput,
												{
													backgroundColor: inputBg,
													borderColor: theme.colors.divider1,
													color: theme.colors.textPrimary,
												},
											]}
											placeholder={field.placeholder}
											placeholderTextColor={subColor}
											value={formData[field.id] || ""}
											onChangeText={(val) => update(field.id, val)}
											keyboardType={field.label === "Capacity" ? "decimal-pad" : "default"}
										/>
									</>
								)}
							</View>
						))}

						<TouchableOpacity
							style={[
								styles.saveBtn,
								{ backgroundColor: theme.colors.primaryBrand, borderRadius: 30 },
							]}
							activeOpacity={0.85}
							onPress={() => onSave(formData)} // ← sends only IR data up
						>
							<Text style={styles.saveBtnText}>Save Details</Text>
						</TouchableOpacity>
					</ScrollView>
				</Pressable>
			</Pressable>
		</Modal>
	);
};

// ─── Dropdown Icon ────────────────────────────────────────────────────────────

const DropdownIcon = () => (
	<View>
		<Entypo name="chevron-small-down" size={18} color="black" />
	</View>
);

// ─── SwitchName ───────────────────────────────────────────────────────────────

const SwitchName = ({
	value,
	onChangeText,
	onBlur,
	error,
	touched,
	placeholder,
	filterList,
	onSelect,
	typeValue,
	itemList,
	sens_connected,
	onIRSave,
}) => {
	const THEME = useSelector((state) => state.ui_state.app_theme);
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx } = useResponsive();
	const { theme } = useTheme();

	// Local state: which IR type is selected & modal open flag
	const [irType, setIrType] = useState(null); // IR_Support item
	const [modalVisible, setModal] = useState(false);
	const [irSetupDone, setIrSetupDone] = useState(false); // Track if setup was completed
	const [savedIRData, setSavedIRData] = useState({}); // Store saved IR configuration data

	// IR mode is active when sens_connected has items
	const isIRMode =
		Array.isArray(sens_connected) && sens_connected.length > 0 && sens_connected.includes(3);
	const PIR_Mode =
		Array.isArray(sens_connected) && sens_connected.length > 0 && sens_connected.includes(2);
	const All_Mode =
		Array.isArray(sens_connected) && sens_connected.length > 0 && sens_connected.includes(4);
	const Normal_Mode =
		Array.isArray(sens_connected) && sens_connected.length > 0 && sens_connected.includes(0);
	const isSpecialSensorMode = PIR_Mode || All_Mode;

	useEffect(() => {
		if (!isSpecialSensorMode || typeValue) return;

		const defaultSwitch = filterList?.[0];
		const defaultType = defaultSwitch?.switch_type || "smazer";
		const defaultImage =
			defaultSwitch?.switch_image ||
			(defaultType.endsWith(".webp") ? defaultType : `${defaultType}.webp`);

		onSelect?.({
			switch_type: defaultType,
			switch_image: defaultImage,
		});
	}, [isSpecialSensorMode, typeValue, filterList, onSelect]);

	const isDark = PRODUCT_TYPE === 5 && THEME?.mode === "dark";
	const rowBg = PRODUCT_TYPE === 5 ? (isDark ? "#333" : "#fff") : undefined;
	const inputColor = PRODUCT_TYPE === 5 ? (isDark ? "#fff" : "#000") : PRIMARY.textColor;
	const phColor =
		PRODUCT_TYPE === 5 ? (isDark ? "#fff" : "#585757ff") : PRIMARY.placeholderTextColor;

	// ── Normal switch type selection (non-IR mode) ──────────────────────────
	const handleSelect = (selectedItem, index) => {
		if (
			!itemList?.is_dimmer_supported &&
			(selectedItem?.switch_type === LIGHT_DIMMER || selectedItem?.switch_type === FAN_CONTROL)
		) {
			toastShow(`${selectedItem?.switch_type} not supported for this switch`);
			onSelect("", index);
			return;
		}
		if (itemList?.is_dimmer_supported && selectedItem?.switch_type === LIGHT_DIMMER) {
			singleAlert(
				"Warning !",
				"Please ensure a dimmable light is connected. Using a non-dimmable device may cause flickering",
			);
		}
		onSelect(selectedItem, index);
	};

	// ── IR type selection ───────────────────────────────────────────────────
	const handleIRSelect = (selectedItem, index) => {
		setIrType(selectedItem); // selectedItem is an IR_Support object
		setIrSetupDone(false); // Reset setup state when type changes
		onSelect(selectedItem, index);
	};

	// ── IR modal save — lift only IR data to parent ─────────────────────────
	const handleIRSave = (data) => {
		setModal(false);
		setIrSetupDone(true); // Mark setup as completed
		setSavedIRData(data); // Persist the saved data
		onIRSave && onIRSave(data);
	};

	return (
		<>
			<View style={[styles.switchRow, { backgroundColor: theme.colors.card1 }]}>
				{/* Switch Name Input */}
				<View style={{ flex: 1, backgroundColor: theme.colors.card1 }}>
					<TextInput
						style={[styles.input, { fontSize: wpFromPx(isTablet ? 20 : 13), color: inputColor }]}
						value={value}
						onChangeText={onChangeText}
						onBlur={onBlur}
						placeholder={placeholder}
						placeholderTextColor={phColor}
					/>
					{touched && error && <Text style={styles.errorText}>{error}</Text>}
				</View>

				{/* Type Dropdown is hidden for PIR/All mode */}
				{!isSpecialSensorMode && (
					<View style={{ flex: 1, marginRight: wpFromPx(isTablet ? 50 : 40) }}>
						<SelectDropdown
							data={isIRMode ? IR_Support : filterList}
							onSelect={isIRMode ? handleIRSelect : handleSelect}
							defaultButtonText="Select the type"
							buttonTextAfterSelection={(selectedItem) => {
								if (isIRMode) return selectedItem?.label ?? "Select the type";
								if (
									!itemList?.is_dimmer_supported &&
									(selectedItem?.switch_type === LIGHT_DIMMER ||
										selectedItem?.switch_type === FAN_CONTROL)
								)
									return "Select the type";
								return toPascalCase(selectedItem.switch_type);
							}}
							rowTextForSelection={(item) => (isIRMode ? item.label : toPascalCase(item.switch_type))}
							buttonStyle={styles.dropdownButton}
							buttonTextStyle={styles.dropdownButtonText}
							dropdownStyle={styles.dropdownMenu}
							rowStyle={styles.dropdownRow}
							rowTextStyle={styles.dropdownRowText}
							renderDropdownIcon={DropdownIcon}
							dropdownIconPosition="right"
							defaultValue={
								isIRMode
									? IR_Support.find((ir) => ir.value === typeValue?.value || ir.value === typeValue)
									: typeValue
							}
							showsVerticalScrollIndicator={false}
							scrollViewProps={{ showsVerticalScrollIndicator: false }}
						/>
					</View>
				)}

				{/* Setup / Edit badge — only in IR mode and after a type is picked */}
				{!isSpecialSensorMode && isIRMode && irType && (
					<TouchableOpacity
						style={[styles.irBadge, irSetupDone ? styles.irBadgeEdit : styles.irBadgeSetup]}
						onPress={() => setModal(true)}
						activeOpacity={0.75}
					>
						<Text style={[styles.irBadgeText, { color: irSetupDone ? "#22C55E" : "#185FA5" }]}>
							{irSetupDone ? "Edit" : "Setup"}
						</Text>
					</TouchableOpacity>
				)}
			</View>

			{/* IR Modal — only rendered in IR mode */}
			{!isSpecialSensorMode && isIRMode && (
				<IRModal
					visible={modalVisible}
					product={irType}
					onSave={handleIRSave}
					onClose={() => setModal(false)}
					theme={theme}
					initialData={savedIRData}
				/>
			)}
		</>
	);
};

// ─── Styles ───────────────────────────────────────────────────────────────────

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
	errorText: {
		color: "red",
		fontSize: 11,
		marginTop: 2,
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
	irBadge: {
		paddingHorizontal: 10,
		paddingVertical: 5,
		borderRadius: 20,
		marginLeft: 4,
	},
	irBadgeSetup: { backgroundColor: "#E6F1FB" },
	irBadgeEdit: { backgroundColor: "#EAF3DE" },
	irBadgeText: { fontSize: 11, fontWeight: "600" },

	// Modal
	overlay: {
		flex: 1,
		backgroundColor: "rgba(0,0,0,0.38)",
		justifyContent: "flex-end",
		alignItems: "center",
	},
	sheet: {
		width: "100%",
		borderTopLeftRadius: 20,
		borderTopRightRadius: 20,
		padding: 20,
		paddingBottom: 36,
		maxHeight: "85%",
	},
	handle: {
		width: 40,
		height: 4,
		borderRadius: 2,
		alignSelf: "center",
		marginBottom: 16,
	},
	modalHeader: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		marginBottom: 20,
	},
	modalTitle: {
		fontSize: 16,
		fontWeight: "600",
	},
	closeBtn: {
		width: 28,
		height: 28,
		borderRadius: 14,
		backgroundColor: "#f0f0f0",
		alignItems: "center",
		justifyContent: "center",
	},
	fieldWrap: { marginBottom: 14 },
	fieldLabel: { fontSize: 12, fontWeight: "500", marginBottom: 6 },
	fieldInput: {
		height: 42,
		borderRadius: 8,
		borderWidth: 0.5,
		paddingHorizontal: 12,
		fontSize: 14,
	},
	toggleRow: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		borderWidth: 0.5,
		borderRadius: 8,
		paddingHorizontal: 14,
		paddingVertical: 10,
	},
	toggleLabel: { fontSize: 14 },
	dropdownBtn: {
		flex: 1,
		height: 42,
		borderRadius: 8,
		borderWidth: 0.5,
		flexDirection: "row-reverse",
		alignItems: "center",
		justifyContent: "space-between",
		paddingHorizontal: 12,
	},
	dropdownBtnText: { fontSize: 13, textAlign: "left" },
	saveBtn: {
		height: 46,
		backgroundColor: "#1D9E75",
		borderRadius: 10,
		alignItems: "center",
		justifyContent: "center",
		marginTop: 8,
		marginBottom: 4,
	},
	saveBtnText: { color: "#fff", fontSize: 15, fontWeight: "600" },
});

export default SwitchName;
