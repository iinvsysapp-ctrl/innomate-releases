// SwitchName.jsx
import React, { useState, useEffect, useMemo, useCallback, memo } from "react";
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
import { useTheme, elementProps } from "@packages/shared";

// ─── IR Config ───────────────────────────────────────────────────────────────

const IR_Support = [
	{
		label: "TV",
		value: "tv",
		Inputs: [
			{
				id: "brand_name",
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
				id: "model_name",
				label: "TV Model Name",
				type: "text",
				placeholder: "e.g. Samsung Crystal 4K UHD AU7700",
			},
			{
				id: "size",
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
				id: "brand_name",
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
				id: "model_name",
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
				id: "size",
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

// ─── Helpers ──────────────────────────────────────────────────────────────────

const normalizeSwitchType = (value = "") =>
	String(value)
		.toLowerCase()
		.replace(/[\s_-]/g, "");

const getIRValueFromType = (typeValue) => {
	const raw = typeValue?.value || typeValue?.switch_type || typeValue;
	const normalized = normalizeSwitchType(raw);

	if (
		normalized.includes("irairconditioner") ||
		normalized === "irac" ||
		normalized.includes("airconditioner") ||
		normalized === "ac"
	)
		return "ac";
	if (
		normalized.includes("irtelevision") ||
		normalized === "irtv" ||
		normalized.includes("television") ||
		normalized === "tv"
	)
		return "tv";

	return raw;
};

const getIRSwitchOptionFromFilterList = (switchTypeOptions = [], irValue) => {
	if (!irValue) return null;
	const normalizedIR = normalizeSwitchType(irValue);

	return switchTypeOptions.find((option) => {
		const normalizedType = normalizeSwitchType(option?.switch_type);
		if (!normalizedType.startsWith("ir")) return false;

		if (normalizedIR === "tv")
			return normalizedType.includes("television") || normalizedType.endsWith("tv");
		if (normalizedIR === "ac")
			return normalizedType.includes("airconditioner") || normalizedType.endsWith("ac");

		return false;
	});
};

// ─── Dropdown Icon ────────────────────────────────────────────────────────────

// Stable reference — no need to recreate on every render
const DropdownIcon = memo(() => (
	<View>
		<Entypo name="chevron-small-down" size={18} color="black" />
	</View>
));

const renderDropdownIcon = () => <DropdownIcon />;

// ─── IR Details Modal ─────────────────────────────────────────────────────────

const IRModal = memo(({ visible, product, onSave, onClose, theme, initialData = {} }) => {
	const themeMode = useSelector((state) => state.ui_state.app_theme?.mode);
	const [formData, setFormData] = useState(initialData);

	useEffect(() => {
		if (visible) setFormData(initialData || {});
	}, [visible, initialData]);

	// Derive colour tokens once per render (only two are actually used in JSX)
	const isDark = themeMode === "dark";
	const inputBg = isDark ? "#333" : "#fff";
	const subColor = isDark ? "#aaa" : "#666";

	const update = useCallback(
		(id, value) => setFormData((prev) => ({ ...prev, [id]: value })),
		[],
	);

	if (!product) return null;

	return (
		<Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
			<Pressable {...elementProps("SwitchName_Close_Button")} style={styles.overlay} onPress={onClose}>
				<Pressable {...elementProps("SwitchName_Button2")} style={[styles.sheet, { backgroundColor: theme.colors.card1 }]}>
					<View
          {...elementProps("SwitchName_Container")} style={[styles.handle, { backgroundColor: theme.colors.divider1 }]} />

					{/* Header */}
					<View style={styles.modalHeader}>
						<Text style={[styles.modalTitle, { color: theme.colors.textPrimary }]}>
							{product.label} Details
						</Text>
						<TouchableOpacity {...elementProps("SwitchName_Close_Button")} style={styles.closeBtn} onPress={onClose}>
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
											{...elementProps("SwitchName_Input1")}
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
							{...elementProps("SwitchName_Button2")}
							style={[
								styles.saveBtn,
								{ backgroundColor: theme.colors.primaryBrand, borderRadius: 30 },
							]}
							activeOpacity={0.85}
							onPress={() => onSave(formData)}
						>
							<Text style={styles.saveBtnText}>Save Details</Text>
						</TouchableOpacity>
					</ScrollView>
				</Pressable>
			</Pressable>
		</Modal>
	);
});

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

	const [irType, setIrType] = useState(null);
	const [modalVisible, setModal] = useState(false);
	const [irSetupDone, setIrSetupDone] = useState(false);
	const [savedIRData, setSavedIRData] = useState({});

	// ── Derived values (memoized) ───────────────────────────────────────────
	const switchTypeOptions = useMemo(
		() =>
			Array.isArray(filterList?.SwitchTypes)
				? filterList.SwitchTypes
				: Array.isArray(filterList)
				? filterList
				: [],
		[filterList],
	);

	const senseTypes = useMemo(() => itemList?.sense_type || [], [itemList]);

	const isIRMode = useMemo(() => senseTypes.includes(3), [senseTypes]);
	const Water_Level_Mode = useMemo(() => senseTypes.includes(1), [senseTypes]);
	const PIR_Mode = useMemo(() => senseTypes.includes(2), [senseTypes]);
	const All_Mode = useMemo(() => senseTypes.includes(4), [senseTypes]);
	const Normal_Mode = useMemo(() => senseTypes.includes(0), [senseTypes]);
	const isSenseSupported = !!itemList?.is_sense_sup;

	const waterLevelOption = useMemo(
		() =>
			switchTypeOptions.find(
				(option) => normalizeSwitchType(option?.switch_type) === "waterlevel",
			),
		[switchTypeOptions],
	);

	const motionSensorOption = useMemo(
		() =>
			switchTypeOptions.find(
				(option) => normalizeSwitchType(option?.switch_type) === "motionsensor",
			),
		[switchTypeOptions],
	);

	const multiSensorOption = useMemo(
		() =>
			switchTypeOptions.find(
				(option) => normalizeSwitchType(option?.switch_type) === "multisensor",
			),
		[switchTypeOptions],
	);

	const isPIRLockedMode = PIR_Mode && isSenseSupported && !isIRMode;
	const isAllLockedMode = All_Mode && isSenseSupported && !isIRMode;
	const isWaterLevelLockedMode = Water_Level_Mode && isSenseSupported && !isIRMode;
	const isSpecialSensorMode =
		!isIRMode && !Normal_Mode && (isPIRLockedMode || isAllLockedMode || isWaterLevelLockedMode);

	// ── Theme tokens (memoized) ─────────────────────────────────────────────
	const isDark = useMemo(() => THEME?.mode === "dark", [THEME, theme]);
	const inputColor = useMemo(() => (isDark ? "#fff" : "#000"), [isDark, theme]);
	const phColor = useMemo(() => (isDark ? "#fff" : "#585757ff"), [isDark, theme]);
	const inputFontSize = useMemo(() => wpFromPx(isTablet ? 20 : 13), [wpFromPx, isTablet]);

	// ── Default IR type selector (memoized) ────────────────────────────────
	const defaultIRValue = useMemo(
		() =>
			isIRMode ? IR_Support.find((ir) => ir.value === getIRValueFromType(typeValue)) : undefined,
		[isIRMode, typeValue],
	);

	// ── Effects ─────────────────────────────────────────────────────────────
	useEffect(() => {
		if (!isIRMode) {
			setIrType(null);
			return;
		}
		if (defaultIRValue) setIrType(defaultIRValue);
	}, [isIRMode, defaultIRValue]);

	useEffect(() => {
		if (!isSpecialSensorMode) return;

		const defaultSwitch = isPIRLockedMode
			? motionSensorOption
			: isAllLockedMode
			? multiSensorOption
			: waterLevelOption;

		const fallbackSwitch = isWaterLevelLockedMode
			? {
					switch_type: "Water Level",
					switch_image: "WaterLevel.webp",
			  }
			: null;

		const finalSwitch = defaultSwitch?.switch_type ? defaultSwitch : fallbackSwitch;
		if (!finalSwitch?.switch_type) return;

		const selectedType = typeValue?.switch_type || typeValue?.value || typeValue;
		if (normalizeSwitchType(selectedType) === normalizeSwitchType(finalSwitch.switch_type))
			return;

		const defaultType = finalSwitch.switch_type;
		const defaultImage =
			finalSwitch?.switch_image ||
			(defaultType.endsWith(".webp") ? defaultType : `${defaultType}.webp`);

		onSelect?.({
			switch_type: defaultType,
			switch_image: defaultImage,
			...(finalSwitch?._id ? { _id: finalSwitch._id } : {}),
		});
	}, [
		isSpecialSensorMode,
		isPIRLockedMode,
		isAllLockedMode,
		isWaterLevelLockedMode,
		motionSensorOption,
		multiSensorOption,
		waterLevelOption,
		typeValue,
		onSelect,
	]);

	// ── Handlers (stable references via useCallback) ────────────────────────
	const handleSelect = useCallback(
		(selectedItem, index) => {
			if (isSpecialSensorMode) return;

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
		},
		[isSpecialSensorMode, itemList, onSelect],
	);

	const handleIRSelect = useCallback(
		(selectedItem, index) => {
			const mappedSwitchType = getIRSwitchOptionFromFilterList(
				switchTypeOptions,
				selectedItem?.value,
			);
			const irFallbackType =
				selectedItem?.value === "ac" ? "IR Air Conditioner" : "IR Television";
			const irFallbackImage =
				selectedItem?.value === "ac" ? "IRAirConditioner.webp" : "IRTelevision.webp";

			setIrType(selectedItem);
			setIrSetupDone(false);
			onSelect(
				mappedSwitchType
					? {
							_id: mappedSwitchType?._id,
							switch_type: mappedSwitchType?.switch_type,
							switch_image: mappedSwitchType?.switch_image,
					  }
					: { switch_type: irFallbackType, switch_image: irFallbackImage },
				index,
			);
		},
		[switchTypeOptions, onSelect],
	);

	const handleIRSave = useCallback(
		(data) => {
			setModal(false);
			setIrSetupDone(true);
			setSavedIRData(data);
			onIRSave?.(data);
		},
		[onIRSave],
	);

	const openModal = useCallback(() => setModal(true), []);
	const closeModal = useCallback(() => setModal(false), []);

	// ── Button-text helpers (memoized) ──────────────────────────────────────
	const buttonTextAfterSelection = useCallback(
		(selectedItem) => {
			if (isIRMode) return selectedItem?.label ?? "Select the type";
			if (
				!itemList?.is_dimmer_supported &&
				(selectedItem?.switch_type === LIGHT_DIMMER || selectedItem?.switch_type === FAN_CONTROL)
			)
				return "Select the type";
			return toPascalCase(selectedItem?.switch_type || "");
		},
		[isIRMode, itemList],
	);

	const rowTextForSelection = useCallback(
		(item) => (isIRMode ? item.label : toPascalCase(item?.switch_type || "")),
		[isIRMode],
	);

	return (
		<>
			<View style={[styles.switchRow, { backgroundColor: theme.colors.card1 }]}>
				{/* Switch Name Input */}
				<View style={{ flex: 1, backgroundColor: theme.colors.card1 }}>
					<TextInput
						{...elementProps("SwitchName_Input2")}
						style={[styles.input, { fontSize: inputFontSize, color: inputColor }]}
						value={value}
						onChangeText={onChangeText}
						onBlur={onBlur}
						placeholder={placeholder}
						placeholderTextColor={phColor}
					/>
					{touched && error && <Text style={styles.errorText}>{error}</Text>}
				</View>

				{/* Type Dropdown — hidden in PIR/All mode */}
				{!isSpecialSensorMode && (
					<View style={{ flex: 1, marginRight: wpFromPx(isTablet ? 50 : 40) }}>
						<SelectDropdown
							data={isIRMode ? IR_Support : switchTypeOptions}
							onSelect={isIRMode ? handleIRSelect : handleSelect}
							defaultButtonText="Select the type"
							buttonTextAfterSelection={buttonTextAfterSelection}
							rowTextForSelection={rowTextForSelection}
							buttonStyle={styles.dropdownButton}
							buttonTextStyle={styles.dropdownButtonText}
							dropdownStyle={styles.dropdownMenu}
							rowStyle={styles.dropdownRow}
							rowTextStyle={styles.dropdownRowText}
							renderDropdownIcon={renderDropdownIcon}
							dropdownIconPosition="right"
							defaultValue={defaultIRValue ?? (isIRMode ? undefined : typeValue)}
							showsVerticalScrollIndicator={false}
							scrollViewProps={{ showsVerticalScrollIndicator: false }}
						/>
					</View>
				)}

				{/* Setup / Edit badge — only after an IR type is picked */}
				{!isSpecialSensorMode && isIRMode && irType && (
					<TouchableOpacity
						{...elementProps("SwitchName_OpenModal_Button")}
						style={[styles.irBadge, irSetupDone ? styles.irBadgeEdit : styles.irBadgeSetup]}
						onPress={openModal}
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
					onClose={closeModal}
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
