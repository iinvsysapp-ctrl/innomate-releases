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

const AddSwitchScreen = () => {
	const ProductOneAndTwoSchema = Yup.object().shape({
		deviceName: Yup.string().trim().required("Device name is required"),

		brand: Yup.string().required("Brand is required"),

		modelName: Yup.string().trim().required("Model name is required"),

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
		deviceName: Yup.string().trim().required("Device name is required"),
	});

	const { isTablet } = useSelector((state) => state.SystemInfo);
	const { app_theme } = useSelector((state) => state.App_Theme);
	const PRODUCT_TYPE = 3;
	const Acbrands = [
		{ label: "Light", value: "light" },
		{ label: "Samsung", value: "samsung" },
		{ label: "LG", value: "lg" },
		{ label: "Daikin", value: "daikin" },
	];

	const Heaterbrands = [
		{ label: "Samsung", value: "samsung" },
		{ label: "LG", value: "lg" },
		{ label: "Daikin", value: "daikin" },
	];

	const [enabled, setEnabled] = useState(false);

	const initialValues = {
		deviceName: "",
		brand: "",
		modelName: "",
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
						switchOn={enabled}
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
							setEnabled(!enabled);
						}}
						circleColorOff={PRIMARY}
						circleColorOn="white"
						backgroundColorOn={app_theme.mode == "dark" ? "#CBAF87" : "#CBAF87"}
						backgroundColorOff={app_theme.mode == "dark" ? "#000000" : "#E6EBEC"}
					/>
				</View>
				<Text>The default duration for powering on.</Text>
				<View style={[styles.row, { marginTop: 5 }]}>
					<Text>Infinite power ON</Text>
					<SwitchToggle
						// {...elementProps(`SwitchToggle_${item.switch_id}`)}
						switchOn={enabled}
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
							setEnabled(!enabled);
						}}
						circleColorOff={PRIMARY}
						circleColorOn="white"
						backgroundColorOn={app_theme.mode == "dark" ? "#CBAF87" : "#CBAF87"}
						backgroundColorOff={app_theme.mode == "dark" ? "#000000" : "#E6EBEC"}
					/>
				</View>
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
						validationSchema={PRODUCT_TYPE == 3 ? ProductThreeSchema : ProductOneAndTwoSchema}
						onSubmit={(values) => {
							console.log("Final submit values:", values);
						}}
					>
						{({ values, errors, touched, handleChange, handleSubmit, setFieldValue }) => (
							<ScrollView
								// {...elementProps("AddSwitch_ScrollView")}
								style={{
									flex: 1,
									backgroundColor:
										app_theme.mode === "dark" ? SECONDARY_COLOR : "#rgba(242, 242, 242, 1)",
								}}
								keyboardShouldPersistTaps="handled"
							>
								<View
									style={{
										height: hpFromPx(isTablet ? 900 : PRODUCT_TYPE == 2 ? 900 : 800),
										justifyContent: "space-between",
										// backgroundColor: "red",
									}}
								>
									<View style={{ height: hpFromPx(isTablet ? 600 : PRODUCT_TYPE == 2 ? 700 : 580) }}>
										{PRODUCT_TYPE == 3 ? (
											<>
												{/* Device Name */}
												<Text style={styles.label}>
													{PRODUCT_TYPE == 1 ? "SmaZer" : PRODUCT_TYPE == 2 ? "sZephyr" : "SmAmp Max"}{" "}
													Device Name
												</Text>
												<TextInput
													style={styles.input}
													value={values.deviceName}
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
													style={styles.input}
													value={values.deviceName}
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
														selectedValue={values.brand}
														onValueChange={(value) => setFieldValue("brand", value)}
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
												{touched.brand && errors.brand && <Text style={styles.error}>{errors.brand}</Text>}

												{/* Model Name */}
												<Text style={styles.label}>Model Name</Text>
												<TextInput
													style={styles.input}
													value={values.modelName}
													onChangeText={handleChange("modelName")}
													placeholder="Enter model name"
												/>
												{touched.modelName && errors.modelName && (
													<Text style={styles.error}>{errors.modelName}</Text>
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
												{PRODUCT_TYPE === 2 && (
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
									<View style={[styles.footer, { height: hpFromPx(isTablet ? 220 : 140) }]}>
										<TouchableOpacity style={styles.outlineBtn}>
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
		backgroundColor: "#EEF0EF",
		padding: 15,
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
