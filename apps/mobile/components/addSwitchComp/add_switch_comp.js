import React, { useState } from "react";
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
import { PRIMARY, SECONDARY_COLOR } from "../../config/theme";
import SwitchToggle from "react-native-switch-toggle";
import * as Yup from "yup";
import { Formik } from "formik";

// import { elementProps } from "../../helper/elementid";

const AddSwitchScreen = ({
	panelName,
	product_type,
	initialValue,
	handleAppLockClick,
	onSubmit1,
}) => {
	const ProductOneAndTwoSchema = Yup.object().shape({
		// deviceName: Yup.string().trim().required("Device name is required"),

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

	const { isTablet } = useSelector((state) => state.ui_state.isTablet);
	const { app_theme } = useSelector((state) => state.ui_state.app_theme);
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

	const ProcessStep2 = () => {
		return (
			<>
				<View style={[styles.row, { marginTop: 20 }]}>
					<Text>LED Quiet Mode</Text>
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
						onPress={() => {
							setLedQuiteMode(!ledQuiteMode);
						}}
						circleColorOff={PRIMARY}
						circleColorOn="white"
						backgroundColorOn={app_theme?.mode == "dark" ? "#CBAF87" : "#CBAF87"}
						backgroundColorOff={app_theme?.mode == "dark" ? "#000000" : "#E6EBEC"}
					/>
				</View>
				{/* <Text>The default duration for powering on.</Text>
				<View style={[styles.row, { marginTop: 5 }]}>
					<Text>Infinite power ON</Text>
					<SwitchToggle
						// {...elementProps(`SwitchToggle_${item.switch_id}`)}
						switchOn={infinityPowerOn}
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
						onPress={() => {
							setInfinityPowerOn(!infinityPowerOn);
						}}
						circleColorOff={PRIMARY}
						circleColorOn="white"
						backgroundColorOn={app_theme?.mode == "dark" ? "#CBAF87" : "#CBAF87"}
						backgroundColorOff={app_theme?.mode == "dark" ? "#000000" : "#E6EBEC"}
					/>
				</View> */}
			</>
		);
	};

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
								// {...elementProps("AddSwitch_ScrollView")}
								style={{
									flex: 1,
									width: "100%",
									// backgroundColor: "red",
									padding: 20,
									// backgroundColor:
									// 	app_theme?.mode === "dark" ? SECONDARY_COLOR : "#rgba(242, 242, 242, 1)",
								}}
								// keyboardShouldPersistTaps="handled"
							>
								<View
									style={{
										height: hpFromPx(
											isTablet ? 900 : PRODUCT_TYPE == 0 ? 800 : PRODUCT_TYPE == 1 ? 800 : 950
										),
										justifyContent: "space-between",
										// backgroundColor: "yellow",
									}}
								>
									<View
										style={{
											height: hpFromPx(
												isTablet ? 700 : PRODUCT_TYPE == 0 ? 650 : PRODUCT_TYPE == 1 ? 650 : 700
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

												{/* Brand */}
												<Text style={styles.label}>{PRODUCT_TYPE == 1 ? "Heater" : "AC"} Brand Name</Text>
												<View style={styles.dropdown}>
													<Picker
														selectedValue={values.brand_name}
														onValueChange={(value) => setFieldValue("brand_name", value)}
													>
														<Picker.Item style={{ fontSize: 13 }} label="Select brand" value="" />
														{(PRODUCT_TYPE == 1 ? Heaterbrands : Acbrands).map((item) => (
															<Picker.Item
																style={{ fontSize: 13 }}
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
																<Picker.Item style={{ fontSize: 13 }} label="Select room size" value="" />
																<Picker.Item style={{ fontSize: 13 }} label="Small" value="small" />
																<Picker.Item style={{ fontSize: 13 }} label="Medium" value="medium" />
																<Picker.Item style={{ fontSize: 13 }} label="Large" value="large" />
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
										<TouchableOpacity onPress={() => handleAppLockClick()} style={styles.outlineBtn}>
											<Text style={styles.outlineText}>App Switch Lock</Text>
										</TouchableOpacity>

										<TouchableOpacity onPress={handleSubmit} style={styles.primaryBtn}>
											<Text style={styles.primaryText}>{"Save"}</Text>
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
		// backgroundColor: "#EEF0EF",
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
		gap: 10,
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
});
