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
import { Picker } from "@react-native-picker/picker";
import { hpFromPx, wpFromPx } from "../../config/responsiveConvert";
import { useSelector } from "react-redux";
import { PRIMARY } from "../../config/theme";
import SwitchToggle from "react-native-switch-toggle";
import * as Yup from "yup";
import { Formik } from "formik";
import { apiService, BASEURL_COMMON, useTheme } from "@packages/shared";

// import { elementProps } from "../../helper/elementid";

const AddSwitchScreen = ({
	panelName,
	product_type,
	filterList,
	// initialValue,
	// handleAppLockClick,
	onSubmit1,
}) => {
	const [thermostatModels, setThermostatModels] = useState([]);

	// ── Resolve the thermostat entry from filterList (case-insensitive) ────────
	const thermostatFilterItem = filterList?.find(
		(item) => item?.switch_type?.toLowerCase() === "thermostat",
	);
	// _id to submit, label to display
	const thermostatSwitchTypeId = thermostatFilterItem?._id ?? "";
	const thermostatSwitchTypeLabel = thermostatFilterItem?.switch_type ?? "Thermostat";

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
				console.warn("getThermostat response", JSON.stringify(response));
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

	// Replace the plain object assignment with useMemo
	const thermostatInitialValues = React.useMemo(
		() => ({
			switch_name: panelName || "",
			switch_type: thermostatSwitchTypeId,
			model_name: thermostatModels[0]?.thermostat_id ?? "",
		}),
		[panelName, thermostatSwitchTypeId, thermostatModels],
	);

	console.warn("thermostat initialValues", JSON.stringify(thermostatInitialValues));
	console.warn("thermostat filterItem", JSON.stringify(thermostatFilterItem));

	const ProcessStep2 = () => {
		return (
			<View style={[styles.row, { marginTop: 20 }]}>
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
					<SafeAreaView style={styles.container}>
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
											Device Name / Switch Type
										</Text>
										<View style={styles.thermostatComboCard}>
											{/* Device Name — left portion, read-only */}
											<TextInput
												style={[styles.thermostatNameInput, { color: theme.colors.textPrimary ?? "#222" }]}
												value={values.switch_name}
												editable={false}
												pointerEvents="none"
											/>

											{/* Divider */}
											<View style={styles.thermostatDivider} />

											{/* Switch Type — static label from filterList */}
											<View
												style={[
													styles.thermostatPickerWrapper,
													{ backgroundColor: theme.colors.card2 ?? "#F5F5F5" },
												]}
											>
												<Text style={styles.thermostatStaticType}>{thermostatSwitchTypeLabel}</Text>
											</View>
										</View>

										{/* Validation errors */}
										{touched.switch_name && errors.switch_name ? (
											<Text style={styles.error}>{errors.switch_name}</Text>
										) : null}
										{touched.switch_type && errors.switch_type ? (
											<Text style={styles.error}>{errors.switch_type}</Text>
										) : null}

										{/* ── Device Model dropdown ── */}
										<Text
											style={[
												styles.label,
												{ marginTop: 16, color: theme.colors.textSecondary || "#555" },
											]}
										>
											Device Model
										</Text>
										<View style={styles.thermostatModelCard}>
											<Picker
												selectedValue={values.model_name}
												onValueChange={(value) => setFieldValue("model_name", value)}
												style={styles.thermostatModelPicker}
												dropdownIconColor="#ABABAB"
											>
												{thermostatModels.map((item) => (
													<Picker.Item
														key={item._id}
														label={item.model_name}
														value={item.thermostat_id}
														style={{ fontSize: 14 }}
													/>
												))}
											</Picker>
										</View>
									</ScrollView>

									{/* ── Footer buttons ── */}
									<View style={styles.thermostatFooter}>
										<TouchableOpacity onPress={handleSubmit} style={styles.primaryBtn}>
											<Text style={styles.primaryText}>Save</Text>
										</TouchableOpacity>

										<TouchableOpacity
											// onPress={() => handleAppLockClick()}
											style={styles.outlineBtn}
										>
											<Text style={styles.outlineText}>App Switch Lock</Text>
										</TouchableOpacity>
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
						validationSchema={PRODUCT_TYPE == 0 ? ProductThreeSchema : ProductOneAndTwoSchema}
						onSubmit={(values) => {
							onSubmit1({
								...values,
								ledQuiteMode,
								infinityPowerOn,
							});
						}}
					>
						{({ values, errors, touched, handleChange, handleSubmit, setFieldValue }) => (
							<ScrollView
								style={{
									flex: 1,
									width: "100%",
									backgroundColor: theme.colors.background,
									padding: 20,
								}}
							>
								<View
									style={{
										height: hpFromPx(
											isTablet ? 900 : PRODUCT_TYPE == 0 ? 800 : PRODUCT_TYPE == 1 ? 800 : 950,
										),
										justifyContent: "space-between",
									}}
								>
									<View
										style={{
											height: hpFromPx(
												isTablet ? 700 : PRODUCT_TYPE == 0 ? 650 : PRODUCT_TYPE == 1 ? 650 : 700,
											),
										}}
									>
										{PRODUCT_TYPE == 0 ? (
											<>
												{/* Device Name */}
												<Text style={styles.label}>{"SmAmp Max"} Device Name</Text>
												<TextInput
													readOnly={true}
													style={styles.input}
													value={panelName}
													onChangeText={handleChange("deviceName")}
													placeholder="Enter device name"
												/>
												{touched.deviceName && errors.deviceName && (
													<Text style={styles.error}>{errors.deviceName}</Text>
												)}
											</>
										) : (
											<>
												{/* Device Name */}
												<Text style={styles.label}>
													{PRODUCT_TYPE == 1 ? "SmaZer" : "sZephyr"} Device Name
												</Text>
												<TextInput
													readOnly={true}
													style={styles.input}
													value={panelName}
													onChangeText={handleChange("deviceName")}
													placeholder="Enter device name"
												/>
												{touched.deviceName && errors.deviceName && (
													<Text style={styles.error}>{errors.deviceName}</Text>
												)}

												{/* Brand Name */}
												<Text style={styles.label}>{PRODUCT_TYPE == 1 ? "Heater" : "AC"} Brand Name</Text>
												<View style={styles.dropdown}>
													<Picker
														selectedValue={values.brand_name}
														onValueChange={(value) => setFieldValue("brand_name", value)}
													>
														<Picker.Item
															style={{ fontSize: 13, color: "#000" }}
															label="Select brand"
															value=""
														/>
														{(PRODUCT_TYPE == 1 ? Heaterbrands : Acbrands).map((item) => (
															<Picker.Item
																style={{ fontSize: 13, color: "#000" }}
																key={item.value}
																label={item.label}
																value={item.value}
															/>
														))}
													</Picker>
												</View>
												{touched.brand_name && errors.brand_name && (
													<Text style={styles.error}>{errors.brand_name}</Text>
												)}

												{/* Model Name */}
												<Text style={styles.label}>Model Name</Text>
												<TextInput
													style={styles.input}
													value={values.model_name}
													onChangeText={handleChange("model_name")}
													placeholder="Enter model name"
												/>
												{touched.model_name && errors.model_name && (
													<Text style={styles.error}>{errors.model_name}</Text>
												)}

												{/* Capacity */}
												<Text style={styles.label}>Capacity</Text>
												<TextInput
													style={styles.input}
													value={values.capacity}
													onChangeText={handleChange("capacity")}
													keyboardType="numeric"
													placeholder="Enter capacity in ton"
												/>
												{touched.capacity && errors.capacity && (
													<Text style={styles.error}>{errors.capacity}</Text>
												)}

												{/* Room Size */}
												{PRODUCT_TYPE === 6 && (
													<>
														<Text style={styles.label}>Room Size</Text>
														<View style={styles.dropdown}>
															<Picker
																selectedValue={values.roomSize}
																onValueChange={(value) => setFieldValue("roomSize", value)}
															>
																<Picker.Item
																	style={{ fontSize: 13, color: "#000" }}
																	label="Select room size"
																	value=""
																/>
																<Picker.Item
																	style={{ fontSize: 13, color: "#000" }}
																	label="Small"
																	value="small"
																/>
																<Picker.Item
																	style={{ fontSize: 13, color: "#000" }}
																	label="Medium"
																	value="medium"
																/>
																<Picker.Item
																	style={{ fontSize: 13, color: "#000" }}
																	label="Large"
																	value="large"
																/>
															</Picker>
														</View>
														{touched.roomSize && errors.roomSize && (
															<Text style={styles.error}>{errors.roomSize}</Text>
														)}
													</>
												)}

												<ProcessStep2 />
											</>
										)}
									</View>

									{/* Footer */}
									<View style={[styles.footer, { height: hpFromPx(isTablet ? 120 : 220) }]}>
										<TouchableOpacity onPress={handleSubmit} style={styles.primaryBtn}>
											<Text style={styles.primaryText}>Save</Text>
										</TouchableOpacity>
									</View>
								</View>
							</ScrollView>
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
		color: "#555",
		marginBottom: 6,
		marginTop: 12,
	},
	row: {
		paddingHorizontal: 16,
		paddingVertical: 14,
		marginBottom: 12,
		backgroundColor: "#FFF",
		borderRadius: 12,
		alignItems: "center",
		justifyContent: "space-between",
		flexDirection: "row",
	},
	input: {
		color: "#000000",
		backgroundColor: "#FFF",
		borderRadius: 12,
		paddingHorizontal: 16,
		paddingVertical: 14,
		fontSize: 14,
	},
	dropdown: {
		backgroundColor: "#FFF",
		borderRadius: 12,
		overflow: "hidden",
	},
	footer: {
		padding: 20,
		paddingBottom: 10,
	},
	outlineBtn: {
		borderWidth: 1.5,
		borderColor: "#C9A36A",
		backgroundColor: "white",
		borderRadius: 14,
		paddingVertical: 14,
		alignItems: "center",
	},
	outlineText: {
		color: "#C9A36A",
		fontWeight: "600",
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
		backgroundColor: "#FFFFFF",
		borderRadius: 12,
		overflow: "hidden",
		paddingHorizontal: 25,
		shadowColor: "#000",
		shadowOffset: { width: 0, height: 1 },
		shadowOpacity: 0.06,
		shadowRadius: 4,
		elevation: 2,
	},
	thermostatNameInput: {
		flex: 1,
		paddingHorizontal: 16,
		paddingVertical: 16,
		fontSize: 14,
	},
	thermostatDivider: {
		width: 1,
		height: 32,
		backgroundColor: "#E5E5E5",
	},
	thermostatPickerWrapper: {
		width: 130,
		borderRadius: 10,
		justifyContent: "center",
		alignItems: "center",
	},
	thermostatStaticType: {
		fontSize: 14,
		color: "#555",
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
