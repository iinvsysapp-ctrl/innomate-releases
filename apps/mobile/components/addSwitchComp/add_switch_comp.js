import React, { useEffect, useState } from "react";
import {
	View,
	Text,
	TextInput,
	TouchableOpacity,
	StyleSheet,
	SafeAreaView,
	Platform,
	KeyboardAvoidingView,
	TouchableWithoutFeedback,
	Keyboard,
	ScrollView,
} from "react-native";
import { hpFromPx, wpFromPx } from "../../config/responsiveConvert";
import { useSelector } from "react-redux";
import { PRIMARY } from "../../config/theme";
import SwitchToggle from "react-native-switch-toggle";
import * as Yup from "yup";
import { Formik } from "formik";
import { DropdownField } from "../dropDownComp/drop_down_comp";
import { apiService, BASEURL_COMMON, useTheme, elementProps } from "@packages/shared";

const AddSwitchScreen = ({
	panelName,
	product_type,
	filterList,
	// initialValue,
	handleAppLockClick,
	onSubmit1,
	sensorType,
}) => {
	const [thermostatModels, setThermostatModels] = useState([]);
	const [mappedThermostatModels, setMappedThermostatModels] = useState([]);
	const thermostatFilterItem = filterList?.find(
		(item) => item?.switch_type?.toLowerCase() === "thermostat",
	);
	const [openDropdown, setOpenDropdown] = useState(null);

	const thermostatimage = thermostatFilterItem?.switch_image ?? "";
	const thermostatSwitchTypeLabel = thermostatFilterItem?.switch_type ?? "Thermostat";
	useEffect(() => {
		setMappedThermostatModels(
			thermostatModels.map((item) => ({
				// _id: String(item.thermostat_id),
				// name: item.model_name,
				switch_image: item.switch_image,
			})),
		);
	}, [thermostatModels]);
	console.warn(
		"thermossssssssssssss",
		JSON.stringify(thermostatModels),
		JSON.stringify(mappedThermostatModels),
	);

	const ProductOneAndTwoSchema = Yup.object().shape({
		brand_name: Yup.string().required("Brand is required"),
		model_name: Yup.string().trim().required("Model name is required"),
		capacity: Yup.number()
			.typeError("Capacity must be a number")
			.positive("Capacity must be greater than 0")
			.required("Capacity is required"),
		roomSize: Yup.string().when("productType", {
			is: 2,
			then: (schema) => schema.required("Room size is required"),
		}),
	});

	const ProductThreeSchema = Yup.object().shape({
		deviceName: Yup.string().trim(),
	});

	const FloatSchema = Yup.object().shape({
		deviceName: Yup.string().trim(),
		capacity: Yup.number()
			.typeError("Capacity must be a number")
			.positive("Capacity must be greater than 0")
			.required("Capacity is required"),
	});

	useEffect(() => {
		if (product_type == "9") {
			const getThermostatModels = async () => {
				const payload = {
					url: "admin/device/all",
					baseUrl: BASEURL_COMMON,
					method: "get",
				};
				const response = await apiService(payload);
				setThermostatModels(response?.data?.data);
			};
			getThermostatModels();
		}
	}, []);

	// ── Thermostat validation: device name required; switch_type auto-set ──────
	const ThermostatSchema = Yup.object().shape({
		switch_name: Yup.string()
			.trim()
			.required("Device name is required")
			.max(25, "Max 25 characters allowed"),
		switch_type: Yup.string().required("Switch type is required"),
	});

	const { theme } = useTheme();
	const { isTablet } = useSelector((state) => state.ui_state.isTablet);
	const PRODUCT_TYPE = product_type;

	const Acbrands = [
		{ label: "Light", value: "light" },
		{ label: "Samsung", value: "samsung" },
		{ label: "LG", value: "lg" },
		{ label: "Daikin", value: "daikin" },
		{ label: "Carrier", value: "carrier" },
		{ label: "Godrej", value: "godrej" },
		{ label: "Haier", value: "haier" },
		{ label: "Kenstar", value: "kenstar" },
		{ label: "Mitsubishi", value: "mitsubishi" },
		{ label: "Onida", value: "onida" },
		{ label: "Blue Star", value: "blue star" },
		{ label: "Voltas", value: "voltas" },
		{ label: "Videocon", value: "videocon" },
		{ label: "Hitachi", value: "hitachi" },
		{ label: "Panasonic", value: "panasonic" },
		{ label: "Whirlpool", value: "whirlpool" },
	];

	const Heaterbrands = [
		{ label: "Samsung", value: "samsung" },
		{ label: "LG", value: "lg" },
		{ label: "Daikin", value: "daikin" },
		{ label: "AO Smith", value: "ao smith" },
		{ label: "Bajaj", value: "bajaj" },
		{ label: "Crompton", value: "crompton" },
		{ label: "Havells", value: "havells" },
		{ label: "Racold", value: "racold" },
		{ label: "V-Guard", value: "v-guard" },
		{ label: "Orient Electric", value: "orient electric" },
		{ label: "Usha", value: "usha" },
		{ label: "Kenstar", value: "kenstar" },
		{ label: "Hindware", value: "hindware" },
		{ label: "Jaquar", value: "jaquar" },
		{ label: "Venus", value: "venus" },
		{ label: "Supreme", value: "supreme" },
		{ label: "Longway", value: "longway" },
	];

	const RoomSize = [
		{ label: "Small", value: "small" },
		{ label: "Medium", value: "medium" },
		{ label: "Large", value: "large" },
	];

	const [ledQuiteMode, setLedQuiteMode] = useState(false);
	const [infinityPowerOn, setInfinityPowerOn] = useState(false);

	const initialValues = {
		deviceName: panelName,
		brand_name: "",
		model_name: "",
		capacity: "",
		roomSize: "",
		productType: PRODUCT_TYPE,
	};

	const thermostatInitialValues = React.useMemo(
		() => ({
			switch_name: "",
			switch_type: thermostatSwitchTypeLabel,
			switch_image: thermostatimage,
			// thermostat_id: thermostatModels[0]?.thermostat_id
			// 	? String(thermostatModels[0].thermostat_id) // ← string
			// 	: "",
		}),
		[thermostatSwitchTypeLabel, thermostatModels],
	);

	const ProcessStep2 = () => {
		return (
			<View style={[styles.row, { marginTop: 20, backgroundColor: theme.colors.secondary }]}>
				<Text style={{ color: theme.colors.textPrimary }}>LED Quiet Mode</Text>
				<SwitchToggle
					switchOn={ledQuiteMode}
					duration={400}
					containerStyle={{
						width: wpFromPx(isTablet ? 80 : 60),
						height: hpFromPx(isTablet ? 40 : 32),
						borderRadius: wpFromPx(isTablet ? 20 : 16),
						padding: 4,
					}}
					circleStyle={{
						width: wpFromPx(isTablet ? 32 : 24),
						height: hpFromPx(isTablet ? 32 : 24),
						borderRadius: wpFromPx(isTablet ? 16 : 12),
					}}
					onPress={() => setLedQuiteMode(!ledQuiteMode)}
					circleColorOff={PRIMARY}
					circleColorOn="white"
					backgroundColorOn={"#CBAF87"}
					backgroundColorOff={theme.colors.background}
				/>
			</View>
		);
	};

	// ── THERMOSTAT UI (product_type == "9") ────────────────────────────────────
	if (String(PRODUCT_TYPE) === "9") {
		return (
			<KeyboardAvoidingView
				style={{ flex: 1 }}
				behavior={Platform.OS === "ios" ? "padding" : undefined}
			>
				<TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
					<SafeAreaView {...elementProps("add_switch_comp_Container")} style={styles.container}>
						<Formik
							enableReinitialize={true}
							initialValues={thermostatInitialValues}
							validationSchema={ThermostatSchema}
							onSubmit={(values) => onSubmit1(values)}
						>
							{({ values, errors, touched, handleSubmit, setFieldValue }) => (
								<View style={{ flex: 1 }}>
									<ScrollView
										style={{ flex: 1, paddingHorizontal: 4 }}
										keyboardShouldPersistTaps="handled"
										contentContainerStyle={{ paddingBottom: 20 }}
									>
										{/* ── Device Name / Switch Type row (single card) ── */}
										<Text style={[styles.label, { color: theme.colors.textSecondary || "#555" }]}>
											Switch Name / Switch Type
										</Text>
										<View
											style={[
												styles.thermostatComboCard,
												{ backgroundColor: theme.colors.card1, opacity: 0.8 },
											]}
										>
											{/* Device Name — editable */}
											<TextInput
												style={[styles.thermostatNameInput, { color: theme.colors.textPrimary }]}
												editable={true}
												value={values.switch_name}
												onChangeText={(text) => setFieldValue("switch_name", text)}
												placeholder="Enter switch name"
												placeholderTextColor={theme.colors.textSecondary}
												maxLength={25}
											/>

											<View
												style={[
													styles.thermostatPickerWrapper,
													{ backgroundColor: theme.colors.card2 ?? "#F5F5F5", opacity: 0.8 },
												]}
											>
												<Text style={[styles.thermostatStaticType, { color: theme.colors.textSecondary }]}>
													{thermostatSwitchTypeLabel}
												</Text>
											</View>
										</View>

										{/* Validation errors */}
										{touched.switch_name && errors.switch_name ? (
											<Text style={styles.error}>{errors.switch_name}</Text>
										) : null}
										{/* {touched.switch_type && errors.switch_type ? (
											<Text style={styles.error}>{errors.switch_type}</Text>
										) : null}

										<View
											style={{
												marginTop: 10,
												zIndex: 1000,
												minHeight: openDropdown === "Model Name" ? 280 : 70,
											}}
										>
											<DropdownField
												label={"Model Name"}
												enabled={true}
												selectedValue={values.thermostat_id}
												placeholder={"Select Model Name"}
												items={mappedThermostatModels}
												dropdownBgColor="card1"
												isOpen={openDropdown === "Model Name"}
												onOpen={(label) => setOpenDropdown(label)} // ← add this
												onValueChange={(value) => {
													setFieldValue("thermostat_id", String(value)); // ← string
													setFieldValue("switch_image", thermostatimage);
												}}
											/>
										</View> */}
									</ScrollView>

									{/* ── Footer buttons ── */}
									<View style={styles.thermostatFooter}>
										<TouchableOpacity
											{...elementProps("AddSwitchComp_Submit_Button")}
											onPress={handleSubmit}
											style={styles.primaryBtn}
										>
											<Text style={styles.primaryText}>Save</Text>
										</TouchableOpacity>

										{/* <TouchableOpacity
											{...elementProps("AddSwitchComp_Button2")}
											// onPress={() => handleAppLockClick()}
											style={[styles.outlineBtn, { borderColor: theme.colors.primaryBrand }]}
										>
											<Text style={[styles.outlineText, { color: theme.colors.primaryBrand }]}>
												App Switch Lock
											</Text>
										</TouchableOpacity> */}
									</View>
								</View>
							)}
						</Formik>
					</SafeAreaView>
				</TouchableWithoutFeedback>
			</KeyboardAvoidingView>
		);
	}
	// ── END THERMOSTAT UI ──────────────────────────────────────────────────────

	return (
		<KeyboardAvoidingView
			style={{ flex: 1 }}
			behavior={Platform.OS === "ios" ? "padding" : undefined}
		>
			<TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
				<SafeAreaView style={styles.container}>
					<Formik
						initialValues={initialValues}
						validationSchema={
							sensorType == 1
								? FloatSchema
								: PRODUCT_TYPE == 0
								? ProductThreeSchema
								: ProductOneAndTwoSchema
						}
						onSubmit={(values) => {
							onSubmit1({
								...values,
								ledQuiteMode,
								infinityPowerOn,
							});
						}}
					>
						{({ values, errors, touched, handleChange, handleSubmit, setFieldValue }) => (
							<View style={{ flex: 1, backgroundColor: theme.colors.background }}>
								{/* ── All form fields scroll freely ── */}

								<ScrollView
									style={{ flex: 1, width: "100%", padding: 20 }}
									contentContainerStyle={{ paddingBottom: 20 }}
									keyboardShouldPersistTaps="handled"
									showsVerticalScrollIndicator={false}
									decelerationRate="fast"
									overScrollMode="never"
								>
									{sensorType == 1 ? (
										<>
											<Text style={[styles.label, { color: theme.colors.textPrimary }]}>
												Float Device Name
											</Text>
											<TextInput
												{...elementProps("AddSwitchComp_EnterDeviceName_Input")}
												readOnly={true}
												style={[
													styles.input,
													{ backgroundColor: theme.colors.secondary, color: theme.colors.textPrimary },
												]}
												value={panelName}
												// onChangeText={handleChange("deviceName")}
												// placeholder="Enter device name"
												// placeholderTextColor={theme.colors.textSecondary}
											/>
											{/* {touched.deviceName && errors.deviceName && (
												<Text style={styles.error}>{errors.deviceName}</Text>
											)} */}
											<Text style={[styles.label, { color: theme.colors.textPrimary }]}>
												Tank Capacity
											</Text>
											<TextInput
												{...elementProps("AddSwitchComp_Input2")}
												style={[
													styles.input,
													{ backgroundColor: theme.colors.secondary, color: theme.colors.textPrimary },
												]}
												value={values.capacity}
												onChangeText={handleChange("capacity")}
												keyboardType="numeric"
												placeholder="Enter capacity in ton"
												placeholderTextColor={theme.colors.textSecondary}
											/>
											{touched.capacity && errors.capacity && (
												<Text style={styles.error}>{errors.capacity}</Text>
											)}
										</>
									) : PRODUCT_TYPE == 0 ? (
										<>
											<Text style={[styles.label, { color: theme.colors.textPrimary }]}>
												{"SmAmp Max"} Device Name
											</Text>
											<TextInput
												{...elementProps("AddSwitchComp_EnterDeviceName_Input")}
												readOnly={true}
												style={[
													styles.input,
													{ backgroundColor: theme.colors.secondary, color: theme.colors.textPrimary },
												]}
												value={panelName}
												onChangeText={handleChange("deviceName")}
												placeholder="Enter device name"
												placeholderTextColor={theme.colors.textSecondary}
											/>
											{touched.deviceName && errors.deviceName && (
												<Text style={styles.error}>{errors.deviceName}</Text>
											)}
										</>
									) : (
										<>
											<Text style={[styles.label, { color: theme.colors.textPrimary }]}>
												{PRODUCT_TYPE == 1 ? "SmaZer" : "sZephyr"} Device Name
											</Text>
											<TextInput
												{...elementProps("AddSwitchComp_EnterDeviceName_Input")}
												readOnly={true}
												style={[
													styles.input,
													{ backgroundColor: theme.colors.secondary, color: theme.colors.textPrimary },
												]}
												value={panelName}
												onChangeText={handleChange("deviceName")}
												placeholder="Enter device name"
												placeholderTextColor={theme.colors.textSecondary}
											/>
											{touched.deviceName && errors.deviceName && (
												<Text style={styles.error}>{errors.deviceName}</Text>
											)}
											<View style={{ marginTop: 10 }}>
												<DropdownField
													label={`${PRODUCT_TYPE == 1 ? "Heater" : "AC"} Brand Name`}
													enabled={true}
													selectedValue={values.brand_name}
													placeholder={`Select Brand Name`}
													isOpen={openDropdown === `${PRODUCT_TYPE == 1 ? "Heater" : "AC"} Brand Name`}
													onOpen={(label) => {
														setOpenDropdown(label);
													}}
													items={PRODUCT_TYPE == 1 ? Heaterbrands : Acbrands}
													dropdownBgColor="card1"
													onValueChange={(value) => {
														setFieldValue("brand_name", value);
														setOpenDropdown(null);
													}}
												/>
											</View>
											{touched.brand_name && errors.brand_name && (
												<Text style={styles.error}>{errors.brand_name}</Text>
											)}

											<Text style={[styles.label, { color: theme.colors.textPrimary }]}>Model Name</Text>
											<TextInput
												{...elementProps("AddSwitchComp_EnterModelName_Input")}
												style={[
													styles.input,
													{ backgroundColor: theme.colors.secondary, color: theme.colors.textPrimary },
												]}
												value={values.model_name}
												onChangeText={handleChange("model_name")}
												placeholder="Enter model name"
												placeholderTextColor={theme.colors.textSecondary}
											/>
											{touched.model_name && errors.model_name && (
												<Text style={styles.error}>{errors.model_name}</Text>
											)}

											<Text style={[styles.label, { color: theme.colors.textPrimary }]}>Capacity</Text>
											<TextInput
												{...elementProps("AddSwitchComp_Input6")}
												style={[
													styles.input,
													{ backgroundColor: theme.colors.secondary, color: theme.colors.textPrimary },
												]}
												value={values.capacity}
												onChangeText={handleChange("capacity")}
												keyboardType="numeric"
												placeholder="Enter capacity in ton"
												placeholderTextColor={theme.colors.textSecondary}
											/>
											{touched.capacity && errors.capacity && (
												<Text style={styles.error}>{errors.capacity}</Text>
											)}

											{PRODUCT_TYPE === 6 && (
												<>
													<View style={{ marginTop: 10 }}>
														<DropdownField
															label={"Room Size"}
															enabled={true}
															selectedValue={values.roomSize}
															isOpen={openDropdown === "Room Size"}
															onOpen={(label) => setOpenDropdown(label)}
															placeholder={"Select room size"}
															items={RoomSize}
															dropdownBgColor="card1"
															onValueChange={(value) => {
																setFieldValue("roomSize", value);
																setOpenDropdown(null);
															}}
														/>
													</View>
													{/* </View> */}
													{touched.roomSize && errors.roomSize && (
														<Text style={styles.error}>{errors.roomSize}</Text>
													)}
												</>
											)}

											<ProcessStep2 />
										</>
									)}
								</ScrollView>
								{sensorType == 1 && (
									<TouchableOpacity
										{...elementProps("AddSwitchComp_Button3")}
										onPress={() => handleAppLockClick()}
										style={[styles.outlineBtn, { borderColor: theme.colors.primaryBrand }]}
									>
										<Text style={[styles.outlineText, { color: theme.colors.primaryBrand }]}>
											App Switch Lock
										</Text>
									</TouchableOpacity>
								)}

								{/* ── Save always pinned at bottom, never moves ── */}
								<View style={styles.footer}>
									<TouchableOpacity
										{...elementProps("AddSwitchComp_Submit_Button")}
										onPress={handleSubmit}
										style={styles.primaryBtn}
									>
										<Text style={styles.primaryText}>Save</Text>
									</TouchableOpacity>
								</View>
							</View>
						)}
					</Formik>
				</SafeAreaView>
			</TouchableWithoutFeedback>
		</KeyboardAvoidingView>
	);
};

export default AddSwitchScreen;

const styles = StyleSheet.create({
	container: {
		flex: 1,
	},
	label: {
		fontSize: 13,
		marginBottom: 6,
		marginTop: 12,
	},
	row: {
		paddingHorizontal: 16,
		paddingVertical: 14,
		marginBottom: 12,
		borderRadius: 12,
		alignItems: "center",
		justifyContent: "space-between",
		flexDirection: "row",
	},
	readOnlyField: {
		flex: 1,
		justifyContent: "center",
		paddingHorizontal: 12,
		borderRadius: 8,
	},

	readOnlyText: {
		fontSize: 14,
	},
	input: {
		borderRadius: 12,
		paddingHorizontal: 16,
		paddingVertical: 14,
		fontSize: 14,
	},
	dropdown: {
		borderRadius: 12,
		overflow: "hidden",
	},
	footer: {
		padding: 20,
		paddingBottom: 10,
	},
	primaryBtn: {
		backgroundColor: "#C9A36A",
		borderRadius: 14,
		paddingVertical: 14,
		alignItems: "center",
	},
	primaryText: {
		color: "#FFF",
		fontWeight: "600",
	},
	error: {
		color: "red",
		fontSize: 12,
		marginTop: 4,
	},

	// ── Thermostat-specific styles ─────────────────────────────────────────────
	thermostatComboCard: {
		flexDirection: "row",
		alignItems: "center",
		borderRadius: 12,
		overflow: "hidden",
		paddingHorizontal: 8,
		paddingVertical: 4,
	},
	thermostatNameInput: {
		flex: 1,
		paddingHorizontal: 16,
		paddingVertical: 12,
		fontSize: 14,
	},
	thermostatDivider: {
		width: 1,
		height: 32,
		backgroundColor: "#E5E5E5",
	},
	outlineBtn: {
		borderWidth: 1.5,
		borderRadius: 14,
		paddingVertical: 14,
		alignItems: "center",
	},
	outlineText: {
		fontWeight: "600",
	},
	thermostatPickerWrapper: {
		width: 130,
		borderRadius: 10,
		justifyContent: "center",
		alignItems: "center",
	},
	thermostatStaticType: {
		fontSize: 14,
		textAlign: "center",
		paddingVertical: 14,
		paddingHorizontal: 8,
	},
	thermostatModelCard: {
		backgroundColor: "#FFFFFF",
		borderRadius: 12,
		overflow: "hidden",
		shadowColor: "#000",
		shadowOffset: { width: 0, height: 1 },
		shadowOpacity: 0.06,
		shadowRadius: 4,
		elevation: 2,
	},
	thermostatModelPicker: {
		width: "100%",
		color: "#333",
		paddingHorizontal: 8,
	},
	thermostatFooter: {
		paddingHorizontal: 4,
		paddingBottom: Platform.OS === "ios" ? 16 : 8,
		paddingTop: 12,
		gap: 10,
	},
});
