import {
	View,
	Text,
	StyleSheet,
	SafeAreaView,
	TouchableOpacity,
	BackHandler,
} from "react-native";
import React from "react";
import { Formik } from "formik";
import * as Yup from "yup";
import { useState, useEffect } from "react";
import { toastShow } from "../Application_Configuration_Modules/screenComponents/All_toast";
import { device_details_update_api } from "../Application_Configuration_Modules/api/auth/http_api";
import { offline_replace_storage } from "../Application_Configuration_Modules/commonFunctions/offlineBuffer";
import Entypo from "react-native-vector-icons/Entypo";
import { COLOR_1, COLOR_2, PRIMARY, SECONDARY_COLOR, text_color } from "../config/theme";
import withPreventDoubleClick from "../Application_Configuration_Modules/commonScreen/withPreventDoubleClick";
import Globalstrings from "../Application_Configuration_Modules/Localisation/Localisation";
import LinearGradient from "react-native-linear-gradient";
import LocalStrings from "../config/localization";
import { Capacity_Range, Room_Size } from "../constants";
import { MODULE_NUMBER } from "../Application_Configuration_Modules/commonConfiguration/commonConstants";
import { elementProps } from "../helper/elementid";
import DialogService from "../Application_Configuration_Modules/Component_Layer/DialogBox/popUpClass";
import InputComponent from "../Application_Configuration_Modules/Component_Layer/InputComponent";

import SearchSelectDropdown from "../Application_Configuration_Modules/Component_Layer/reuseSearchDropdown";
import ReusableDropdown from "../Application_Configuration_Modules/Component_Layer/ReuseDropdown";
import { useSelector } from "react-redux";

const PressableEx = withPreventDoubleClick(TouchableOpacity);
var BrandName = [
	"+ Add a new brand",
	"Carrier",
	"Godrej",
	"Haier",
	"Kenstar",
	"LG",
	"Mitsubishi",
	"Onida",
	"Samsung",
	"Blue Star",
	"Voltas",
	"Videocon",
	"Hitachi",
	"Daikin",
	"Panasonic",
	"Whirlpool",
];

const GeyserInfo = (props) => {
	let deviceIndex = props.deviceIndex;
	const [updateAssociative, setUpdateAssociative] = useState(props.associativeDevices);
	const [add_NewBrand, setAdd_NewBrand] = useState(false);
	const [updateDevIndex, setUpdateDevIndex] = useState(props.deviceIndex);
	const [brandPicker, setBrandPicker] = useState("Select Brand");
	const connectivity = useSelector(
		(state) =>
			state.deviceStatus_state.connection[props.associativeDevices[props.deviceIndex].serial_no]
				.connection,
	);

	//  const NameRexExp = /^[a-zA-Z0-9]([._-](?![._-])|[a-zA-Z0-9]){1,20}[a-zA-Z0-9]$/;
	const NameRexExp = /^[a-zA-Z0-9]{3,22}$/;
	const modelRexExp = /^[A-Za-z0-9 ]+$/;
	const DeviceEditValidation = Yup.object().shape({
		DeviceName: Yup.string()
			.trim()
			.required(Globalstrings.deviceNameRequired)
			.max(17, Globalstrings.deviceNameMaxChar)
			.min(3, Globalstrings.deviceMinChar)
			.matches(NameRexExp, Globalstrings.deviceNameMustBe),
		ModelName: Yup.string()
			.matches(modelRexExp, Globalstrings.selectModelName)
			.max(20, Globalstrings.modelNameMaxChar),

		capacity: Yup.string()
			.transform((originalValue) => {
				const processedValue = originalValue.replace(",", ".");
				return processedValue;
			})
			.matches(/^\d+(\.\d{1,2})?$/, "Invalid number")
			.typeError("Invalid number")
			.test(
				"is-between-0-and-5",
				Globalstrings.formatString(
					Globalstrings.capacityRangevalue,
					Capacity_Range.min_capacity,
					Capacity_Range.max_capacity,
				),
				(value) => {
					const numericValue = parseFloat(value);
					if (value) {
						return (
							numericValue >= Capacity_Range.min_capacity &&
							numericValue <= Capacity_Range.max_capacity
						);
					} else {
						return true;
					}
				},
			),
	});
	const goBack1 = () => {
		props.showUpdate();
		return true;
	};
	useEffect(() => {
		const backHandler = BackHandler.addEventListener("hardwareBackPress", goBack1);
		return () => {
			backHandler.remove();
		};
	}, []);

	const deviceDetailsEditFun = async (edited_details) => {
		edited_details.ModelName = edited_details?.ModelName?.trim();
		edited_details.ModelName = edited_details?.ModelName?.replace(/ +/g, " ");
		var edit_data = {
			DeviceName: edited_details?.DeviceName?.trim(),
			BrandName: edited_details?.BrandName,
			ModelName: edited_details?.ModelName,
			capacity: edited_details?.capacity,
			room_size: edited_details?.room_size,
		};
		var deviceDetailAPI_data = {
			brand_name: edit_data.BrandName,
			model_name: edit_data.ModelName,
			capacity: edit_data.capacity,
			room_size: edit_data.room_size,
			serial_no: updateAssociative[updateDevIndex].serial_no,
			name: edit_data.DeviceName,
		};

		device_details_update_api(deviceDetailAPI_data, MODULE_NUMBER[10] + "14")
			.then(async (response) => {
				if (response) {
					toastShow(Globalstrings.DeviceDetailsUpdated);
				} else if (response.status_code == 1001) {
					saveConsole(
						infoLog,
						fileName,
						"serialNumberUnauthorisedByServer called by API ",
						data?.serial_no,
					);
				} else {
					await offline_replace_storage({
						data: deviceDetailAPI_data,
						id: 4,
					});
				}
			})
			.catch(async (err) => {
				await offline_replace_storage({ data: deviceDetailAPI_data, id: 4 });
				toastShow(Globalstrings.DeviceDetailsUpdatedLocally);
			});
		props.dataSave(edit_data);
	};
	const Device_name_Duplication_Check = (edited_details) => {
		if (connectivity) {
			var All_Device = [...updateAssociative];
			if (All_Device.length <= 1 && All_Device.length) {
				deviceDetailsEditFun(edited_details);
			} else {
				var deviceName_exists_Check = All_Device?.findIndex(
					(ele) =>
						ele.serial_no != updateAssociative[updateDevIndex].serial_no &&
						ele.name == edited_details?.DeviceName.trim(),
				);

				if (deviceName_exists_Check == -1) {
					deviceDetailsEditFun(edited_details);
				} else {
					toastShow(Globalstrings.enteredAlreadyExistedDeviceName);
				}
			}
		} else {
			toastShow(Globalstrings.plsConnectWithDevice);
		}
	};
	const dropdown = () => {
		return (
			<View>
				<Entypo name="chevron-small-down" size={18} color={PRIMARY} />
			</View>
		);
	};

	return (
		<SafeAreaView>
			<View>
				<Formik
					initialValues={{
						DeviceName: updateAssociative[deviceIndex]?.name,
						BrandName: updateAssociative[deviceIndex]?.brand_name,
						capacity: updateAssociative[deviceIndex]?.capacity,
						ModelName: updateAssociative[deviceIndex]?.model_name,
						room_size: updateAssociative[deviceIndex]?.room_size,
					}}
					enableReinitialize={false}
					validationSchema={DeviceEditValidation}
					onSubmit={Device_name_Duplication_Check}
				>
					{({ handleChange, handleSubmit, setFieldValue, touched, values, errors }) => (
						<View style={{ flexDirection: "column", paddingHorizontal: "5%", padding: 16 }}>
							<View style={{ width: "100%" }}>
								<InputComponent
									label={LocalStrings.deviceName}
									placeholder={
										updateAssociative[deviceIndex]?.name
											? updateAssociative[deviceIndex]?.name
											: "Enter a device name"
									}
									defaultValue={updateAssociative[deviceIndex]?.name}
									onChangeText={handleChange("DeviceName")}
									error={errors.DeviceName}
									touched={touched.DeviceName}
									elementProps={{
										labelProps: "EditDevice_Device_Name",
										inputProps: "EditDevice_YourDevice",
									}}
									styles={styles}
								/>
							</View>

							{/* <View style={{ paddingTop: "4%", width: "100%" }}>
        <SearchSelectDropdown
         title={Globalstrings.brandName}
         data={BrandName}
         placeholder={
          updateAssociative[deviceIndex]?.brand_name == ""
           ? Globalstrings.selectBrand
           : updateAssociative[deviceIndex]?.brand_name
         }
         defaultValue={brandPicker}
         onSelect={(selectedItem, index) => {
          if (index == 0) {
           setAdd_NewBrand(true);
           DialogService.show({
            model: 4,
            title: "Add Brand",
            desc: "Type your brand name",
            input2Plac: "Type here",
            input2Value: brandPicker,
            but1Text: "Cancel",
            but2Text: "CREATE",

            but1Func: () => {},
            but2Func: (brandPicker) => {
             setFieldValue("BrandName", brandPicker);
             setBrandPicker(brandPicker);
             setAdd_NewBrand(false);
            },
           });
           setBrandPicker("");
          } else {
           setFieldValue("BrandName", selectedItem);
           setBrandPicker(selectedItem);
           
          }
         }}
         buttonTextAfterSelection={(selectedItem, index) =>
          index === 0 ? brandPicker : selectedItem
         }
         rowTextForSelection={(item, index) => {
          return item;
         }}
         styles={styles}
         dropdownIcon={dropdown}
         dropdownStyle={{
          width: "100%",
          borderRadius: 10,
          borderWidth: 1,
          borderColor: "rgba(255,255, 255, 0.3)",
          backgroundColor: SECONDARY_COLOR,
         }}
         errorMessage={touched.BrandName && errors.BrandName}
        />
       </View> */}

							<View style={{ paddingTop: "4%", width: "100%" }}>
								<SearchSelectDropdown
									title={Globalstrings.brandName}
									data={BrandName}
									placeholder={
										updateAssociative[deviceIndex]?.brand_name == ""
											? Globalstrings.selectBrand
											: updateAssociative[deviceIndex]?.brand_name
									}
									defaultValue={brandPicker}
									onSelect={(selectedItem, index) => {
										if (index == 0) {
											setAdd_NewBrand(true);
											// setBrandPicker("")
											DialogService.show({
												model: 4,
												title: "Add Brand",
												desc: "Type your brand name",
												input2Plac: "Type here",
												input2Value: "",
												but1Text: "Cancel",
												but2Text: "CREATE",

												but1Func: () => {
													// setAdd_NewBrand(false);
													// setBrandPicker(brandPicker);

													if (updateAssociative[deviceIndex]?.brand_name === "") {
														setBrandPicker("Select Brand");
													} else {
														setBrandPicker(updateAssociative[deviceIndex]?.brand_name);
													}
												},

												but2Func: (brandPicker) => {
													let input = brandPicker.toString().trim();
													if (!brandPicker || input == "") {
														toastShow("Please enter a brand name. An empty value cannot be Created.");
													} else {
														setFieldValue("BrandName", input);
														setBrandPicker(input);
														setAdd_NewBrand(false);
													}
												},
											});
											setBrandPicker(updateAssociative[deviceIndex]?.brand_name);
										} else {
											setFieldValue("BrandName", selectedItem);
											setBrandPicker(selectedItem);
										}
									}}
									buttonTextAfterSelection={(selectedItem, index) =>
										index === 0 ? brandPicker : selectedItem
									}
									rowTextForSelection={(item, index) => {
										return item;
									}}
									styles={styles}
									dropdownIcon={dropdown}
									dropdownStyle={{
										width: "100%",
										borderRadius: 10,
										borderWidth: 1,
										borderColor: "rgba(255,255, 255, 0.3)",
										backgroundColor: SECONDARY_COLOR,
									}}
									errorMessage={touched.BrandName && errors.BrandName}
								/>
							</View>

							<View style={{ paddingTop: "4%", width: "100%" }}>
								<InputComponent
									label={Globalstrings.modelName}
									placeholder={Globalstrings.acModelNameplaceholder}
									defaultValue={updateAssociative[deviceIndex]?.model_name}
									onChangeText={handleChange("ModelName")}
									error={errors.ModelName}
									touched={touched.ModelName}
									styles={styles}
								/>
							</View>

							<View style={{ width: "100%" }}>
								<InputComponent
									label={Globalstrings.capacity}
									placeholder={Globalstrings.enteracapacityinton}
									defaultValue={
										updateAssociative[deviceIndex]?.capacity
											? updateAssociative[deviceIndex]?.capacity + ""
											: ""
									}
									onChangeText={handleChange("capacity")}
									error={errors.capacity}
									touched={touched.capacity}
									keyboardType="numeric"
									styles={styles}
								/>
							</View>

							<View style={{ paddingTop: "4%", width: "100%" }}>
								<ReusableDropdown
									data={Room_Size}
									defaultValue={updateAssociative[deviceIndex].room_size}
									placeholder={
										updateAssociative[deviceIndex]?.room_size == ""
											? Globalstrings.selectroomsize
											: updateAssociative[deviceIndex]?.room_size
									}
									onSelect={(selectedItem, index) => {
										setFieldValue("room_size", selectedItem);
									}}
									dropdownIcon={dropdown}
									styles={styles}
									errorMessage={touched.BrandName && errors.BrandName}
								/>
							</View>
							<Text style={styles.helperText}>
								💡 Tip: Use natural object names like “fan”, “lamp”, or “Air Conditioner for Device
								Name field”.{"\n"}
								This helps Alexa recognize your device easily. Avoid usernames or names.
							</Text>

							<View style={styles.HorizontalButtonStyle}>
								<PressableEx
									style={styles.SecondaryButton}
									onPress={() => {
										props.dataCancel();
									}}
									{...elementProps("EditDevice_Cancel_Button")}
								>
									<Text
										{...elementProps("EditDevice_Cancel_ButtonText")}
										style={styles.SecondaryButtonText}
									>
										{Globalstrings.cancel}
									</Text>
								</PressableEx>
								<PressableEx onPress={handleSubmit} {...elementProps("EditDevice_Save_Button")}>
									<LinearGradient colors={[COLOR_1, COLOR_2]} style={styles.PrimaryButton}>
										<Text
											{...elementProps("EditDevice_Save_ButtonText")}
											style={styles.PrimaryButtonText}
										>
											{Globalstrings.save}
										</Text>
									</LinearGradient>
								</PressableEx>
							</View>
						</View>
					)}
				</Formik>
			</View>
		</SafeAreaView>
	);
};

const styles = StyleSheet.create({
	TextInput: {
		color: "#fff",
		borderWidth: 1,
		borderColor: "rgba(255,255, 255, 0.3)",
		borderRadius: 10,
		fontFamily: "ApercuPro-Medium",
		fontSize: 15,
		paddingVertical: "4%",
		paddingHorizontal: 15,
		backgroundColor: SECONDARY_COLOR,
	},
	formErrorText: {
		fontFamily: "ApercuPro-Medium",
		fontSize: 13,
		color: "#d64045",
		textAlign: "left",
		paddingLeft: "5%",
	},
	pickerStyle: {
		borderWidth: 1,
		borderColor: "rgba(255,255, 255, 0.3)",
		color: "#fff",
		borderRadius: 10,
		fontFamily: "ApercuPro-Medium",
		fontSize: 15,
		paddingHorizontal: 10,
		backgroundColor: SECONDARY_COLOR,
	},
	PrimaryButtonText: {
		fontFamily: "ApercuPro-Medium",
		fontSize: 15,
		color: text_color,
	},
	PrimaryButton: {
		backgroundColor: PRIMARY,
		height: 50,
		color: "#fff",
		marginHorizontal: 20,
		borderRadius: 35,
		alignItems: "center",
		justifyContent: "center",
		paddingHorizontal: 40,
		marginVertical: 20,
		paddingVertical: 10,
	},
	dropdownPickerText: {
		textAlign: "left",
		fontFamily: "ApercuPro-Medium",
		fontSize: 15,
		fontWeight: "bold",
		flexDirection: "column",
		color: "black",
	},
	helperText: {
		fontSize: 12,
		color: "gray",
		marginTop: "5%",
	},

	SecondaryButtonText: {
		fontFamily: "ApercuPro-Medium",
		fontSize: 15,
		color: text_color,
	},
	SecondaryButton: {
		height: 50,
		color: PRIMARY,
		marginHorizontal: 20,
		borderRadius: 35,
		borderColor: PRIMARY,
		borderWidth: 1,
		alignItems: "center",
		justifyContent: "center",
		paddingHorizontal: 40,
		marginVertical: 20,
		paddingVertical: 10,
	},
	HorizontalButtonStyle: {
		paddingVertical: 10,
		flexDirection: "row",
		justifyContent: "space-around",
		color: "white",
	},

	dropdownTextStyle: {
		textAlign: "left",
		fontFamily: "ApercuPro-Medium",
		fontSize: 15,
		fontWeight: "bold",
		flexDirection: "column",
		justifyContent: "space-evenly",
		color: "black",
	},
	ButtonTextStyle: {
		textAlign: "left",
		fontFamily: "ApercuPro-Medium",
		fontSize: 15,
		flexDirection: "column",
		justifyContent: "space-evenly",
		color: "#fff",
	},

	dropdownStyle: {
		width: "100%",
		borderRadius: 10,
		borderWidth: 1,
		borderColor: "rgba(255,255, 255, 0.3)",
		backgroundColor: SECONDARY_COLOR,
	},

	fieldTitle: {
		fontSize: 15,
		color: "#C0C0C0",
		paddingLeft: "2%",
		paddingBottom: "1%",
		paddingVertical: 10,
		fontFamily: "ApercuPro-Regular",
	},
});
export default GeyserInfo;
