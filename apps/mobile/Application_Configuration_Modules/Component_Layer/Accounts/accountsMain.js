// import React from "react";
// import { useState, useEffect } from "react";
// import {
// 	View,
// 	Text,
// 	StyleSheet,
// 	ScrollView,
// 	SafeAreaView,
// 	Pressable,
// 	Alert,
// 	TouchableOpacity,
// 	TextInput,
// } from "react-native";
// import Icon from "react-native-vector-icons/AntDesign";
// import Feather from "react-native-vector-icons/Feather";
// import BackIcon from "../../screenComponents/BackIcon";
// import Mailicon from "react-native-vector-icons/Fontisto";
// import { AuthContext } from "../../../Store/context";
// import {
// 	COLORED_TEXT,
// 	PRIMARY,
// 	PADDING,
// 	MARGIN,
// 	width,
// 	Button_Text_Font,
// 	isDarkMode,
// 	textColor,
// 	descriptionColor,
// } from "../../../config/theme";
// import {
// 	saveConsole,
// 	admin_provisioning,
// 	getAllDeviceList,
// 	getselectedDevice,
// 	body,
// 	elementProps,
// 	clear_console,
// 	DialogService,
// } from "@packages/shared";
// import Dialog from "react-native-dialog";

// import { singleAlert, toastShow } from "../../screenComponents/All_toast";
// import { sendMessage } from "../../Pairing_Communication_Module/messageSender/messageSender";
// import EventEmitter from "react-native-eventemitter";
// import { accountDelete, age_gender_new_aiml_api } from "../../api/auth/http_api";
// import SelectDropdown from "react-native-select-dropdown";
// import Entypo from "react-native-vector-icons/Entypo";
// import withPreventDoubleClick from "../../commonScreen/withPreventDoubleClick";
// import {
// 	getAsyncStorage,
// 	setAsyncStorage,
// } from "../../commonFunctions/common_appStateHandler";
// import Globalstrings from "../../Localisation/Localisation";
// import ToggleSwitch from "toggle-switch-react-native";
// import { Age_component } from "../../../components/age_Component";
// import { age_gender_offline_replace_storage } from "../../commonFunctions/offlineBuffer";
// import DeviceInfo from "react-native-device-info";
// import LocalStrings from "../../../config/localization";
// import { CONSOLE } from "../../api/base_url";

// import {
// 	CONSOLE_MODE,
// 	HomeAnalyticsPrecision,
// 	LOG_TYPE,
// 	MODULE_NUMBER,
// } from "../../commonConfiguration/commonConstants";
// import RemoveAdminDialog from "./UI_Component/RemoveAdminDialogue";
// import { useSelector } from "react-redux";
// // import PhoneIcon from "react-native-vector-icons/Fontisto";
// import PhoneIcon from "react-native-vector-icons/FontAwesome5";
// import { PhoneNo_Component } from "../../../components/PhoneNo_Component";
// import SiriComponent from "../SIRI-Shortcuts/SiriComponent";

// const PressableEx = withPreventDoubleClick(TouchableOpacity);

// var infoLog = "[info] ";
// var errorLog = "[err ] ";
// var warningLog = "[warn] ";
// var fileName = "accounts.js";

// const Accounts = ({ route, navigation }) => {
// 	let deviceIndex = route?.params;
// 	const { loginState, signOut, userDetailUpdate, languageUpdate } =
// 		React.useContext(AuthContext);
// 	const { UserName, _id } =
// 		loginState.userToken == ""
// 			? loginState.guestDetails
// 				? loginState.guestDetails
// 				: {}
// 			: loginState.userDetails
// 			? loginState.userDetails
// 			: {};
// 	const { associative_devices, userDetails } = loginState;
// 	const { language } = loginState;
// 	const [allDevices, setAllDevices] = useState(associative_devices);
// 	const [lang, setLang] = useState(Globalstrings.getLanguage());
// 	const [onEdit, setEdit] = useState(false);
// 	const [Remove_admin, Set_Removeadmin] = useState(false);
// 	const [Admininfo, setAdmindetails] = useState(false);
// 	const [email_Id, setEmailid] = useState(userDetails.EmailId);
// 	const [Mobile_Number, setMobileNo] = useState(userDetails.MobileNumber);
// 	const [editType, setEditType] = useState(null);

// 	const [precisionChange, setPrecisionChange] = useState(false);
// 	let currectAppVersion = DeviceInfo.getVersion();

// 	const connectivity = useSelector(
// 		(state) =>
// 			state.deviceStatus_state.connection[allDevices[deviceIndex]?.serial_no]?.connection ||
// 			false,
// 	);
// 	const languageType = ["English", "Hindi", "Telugu", "Tamil", "Malayalam"];
// 	const dropdown = () => {
// 		return (
// 			<View>
// 				<Entypo name="chevron-small-down" size={18} color={PRIMARY} />
// 			</View>
// 		);
// 	};

// 	/**
// 	 * @description
// 	 * Retrieves and updates the precision value state from AsyncStorage.
// 	 * @copyright
// 	 * Last modified 2/12/2024 Prasanthi
// 	 * @returns {Promise<void>}
// 	 */
// 	const getPrecisionValueState = async () => {
// 		var state = await getAsyncStorage("PrecisionState", MODULE_NUMBER[9] + "10");
// 		state = state ? state : false;

// 		setPrecisionChange(state);
// 	};

// 	/**
// 	 * @description
// 	 * Sets the precision value state based on the provided data and sends configuration to the connected device if available.
// 	 * @copyright
// 	 * Last modified 2/12/2024 Prasanthi
// 	 * @param {boolean} data - The new precision state to be set. Determines notification configuration parameters.
// 	 * @returns {Promise<void>}
// 	 */

// 	const setPrecisionValueState = async (data) => {
// 		var index = await getselectedDevice();
// 		if (connectivity) {
// 			var data0, data1;
// 			if (data) {
// 				data0 = {
// 					setorquery: 1,
// 					message: "Periodic_notify_set_msg",
// 					parameterID: 1,
// 					periodic_time_sec: 5,
// 					notify_on_change_only: 0,
// 					threshold_vol_value: 5,
// 					threshold_curr_value: 200,
// 					threshold_power_value: 50,
// 				};
// 			} else {
// 				data0 = {
// 					setorquery: 1,
// 					message: "Periodic_notify_set_msg",
// 					parameterID: 1,
// 					periodic_time_sec: 5,
// 					notify_on_change_only: 1,
// 					threshold_vol_value: 5,
// 					threshold_curr_value: 200,
// 					threshold_power_value: 50,
// 				};
// 			}
// 			var { frame, trancact } = await body([data0]);

// 			sendMessage(frame, associative_devices[index].serial_no);
// 			setPrecisionChange(data);
// 			setAsyncStorage(["PrecisionState"], [data], "Accounts.js", MODULE_NUMBER[9] + "11");
// 		} else {
// 			toastShow(Globalstrings.plsConnectWithDevice);
// 		}
// 	};

// 	useEffect(() => {
// 		(async function () {
// 			setLang(language);
// 		})();
// 		getPrecisionValueState();
// 		get_admin_details();
// 		EventEmitter.on("adminRemove", get_admin_details);
// 		return () => {
// 			EventEmitter.off("adminRemove", get_admin_details);
// 		};
// 	}, []);

// 	/**
// 	 * @description
// 	 * Updates the application language and saves the selection to AsyncStorage for persistence across sessions.
// 	 * @copyright
// 	 * Last modified 2/12/2024 Prasanthi
// 	 * @param {string} itemValue - The selected language code or identifier.
// 	 * @param {number} itemIndex - The index of the selected language in the language list.
// 	 * @returns {Promise<void>}
// 	 */
// 	const setlanguageFunc = async (itemValue, itemIndex) => {
// 		languageUpdate(itemValue, MODULE_NUMBER[9] + "13");
// 		setLang(itemValue);
// 		await setAsyncStorage(
// 			["Language"],
// 			[itemValue],
// 			"setlanguageFunc Accounts.js",
// 			MODULE_NUMBER[9] + "12",
// 		);
// 	};

// 	/**
// 	 * @description
// 	 * Retrieves and updates the admin details of the selected device and handles specific status cases based on the input data.
// 	 * Logs actions and provides feedback to the user through toast messages as necessary.
// 	 * @copyright
// 	 * Last modified 2/12/2024 Prasanthi
// 	 * @param {object} data - Input data containing status flags (`remove_success`, `status_falied`) to handle specific scenarios.
// 	 * @returns {Promise<void>}
// 	 */

// 	const get_admin_details = async (data) => {
// 		saveConsole(LOG_TYPE[0], CONSOLE_MODE[6], MODULE_NUMBER[9] + "1", `Data: ${data}`);
// 		const [allDevices, selectedDevice] = await Promise.all([
// 			getAllDeviceList(),
// 			getselectedDevice(),
// 		]);
// 		var admin_details = allDevices[selectedDevice]?.is_admin;
// 		setAdmindetails(admin_details);

// 		if (data?.remove_success) {
// 			admin_details.is_admin = false;
// 			setAdmindetails(false);
// 			toastShow(Globalstrings.YourAdminProvisioningRemovedSuccessfully);
// 		} else if (data?.status_falied) {
// 			toastShow(Globalstrings.NoOtherAdminUseFoundForYourDevice);
// 		}
// 	};

// 	/**
// 	 * @description
// 	 * Removes admin provisioning for the selected device if it is connected, and sends the appropriate provisioning message. Provides feedback if the device is not connected.
// 	 * @copyright
// 	 * Last modified 2/12/2024 Prasanthi
// 	 * @returns {Promise<void>}
// 	 */

// 	const remove_admin = async () => {
// 		const [allDevices, selectedDevice] = await Promise.all([
// 			getAllDeviceList(),
// 			getselectedDevice(),
// 		]);

// 		Set_Removeadmin(false);
// 		if (connectivity) {
// 			var info = await admin_provisioning({
// 				set1: 1,
// 				set2: 0,
// 				app_id: allDevices[selectedDevice].app_id,
// 				token: allDevices[selectedDevice].token_key,
// 			});

// 			sendMessage(info.frame, allDevices[selectedDevice].serial_no);
// 		} else {
// 			toastShow(Globalstrings.YourDeviceIsNotInConnection);
// 		}
// 	};

// 	/**
// 	 * @description
// 	 * Displays an alert with a customizable title, button text, and action callback to handle user responses. Used for confirmation prompts.
// 	 * @copyright
// 	 * Last modified 2/12/2024 Prasanthi
// 	 * @param {string} title - The message to display in the alert.
// 	 * @param {string} buttontext - The text for the confirmation button.
// 	 * @param {Function} func - The callback function to execute when the confirmation button is pressed.
// 	 * @returns {void}
// 	 */
// 	const AlertFuntion = (title, buttontext, func) => {
// 		Alert.alert(Globalstrings.AccountDelete, title, [
// 			{ text: Globalstrings.cancel, onPress: cancelled },
// 			{ text: buttontext, onPress: func },
// 		]);
// 	};

// 	/**
// 	 * @description
// 	 * Logs a cancellation message to the console when a user action is canceled. Used as a callback for alert cancellations.
// 	 * @copyright
// 	 * Last modified 2/12/2024 Prasanthi
// 	 * @returns {void}
// 	 */
// 	const cancelled = () => {};

// 	/**
// 	 * @description
// 	 * Triggers an alert to confirm account deletion or provides a warning if devices are still linked to the account. Handles account deletion flow conditionally.
// 	 * @copyright
// 	 * Last modified 2/12/2024 Prasanthi
// 	 * @returns {void}
// 	 */
// 	const toAlertDeleteAccount = () => {
// 		var allDevice_length = getAllDeviceList();

// 		if (allDevice_length?.length == 0) {
// 			AlertFuntion(
// 				Globalstrings.AreYouSureYouWantToDeleteYourAccountPermanently,
// 				Globalstrings.delete,
// 				DeleteAccount,
// 			);
// 		} else {
// 			singleAlert(Globalstrings.AccountDelete, Globalstrings.BeforeDeleteYourAccount);
// 		}
// 	};

// 	/**
// 	 * @description
// 	 * Initiates the account deletion process by sending a request to the server and handles success or error responses. Signs out the user upon successful deletion. Provides feedback to the user via toast messages.
// 	 * @copyright
// 	 * Last modified 2/12/2024 Prasanthi
// 	 * @returns {void}
// 	 */
// 	const DeleteAccount = () => {
// 		var config = {
// 			user_id: _id,
// 		};

// 		accountDelete(config, MODULE_NUMBER[9] + "2")
// 			.then((response) => {
// 				if (response?.status == "success") {
// 					toastShow(Globalstrings.YourAccountWasRemovedSuccessfully);
// 					signOut(allDevices);
// 				} else {
// 					toastShow(response.message);
// 				}
// 			})
// 			.catch((error) => {
// 				if (error) {
// 					toastShow(Globalstrings.CheckYourInternetConnection);
// 				} else {
// 					toastShow(Globalstrings.somethingWentWrong);
// 				}
// 			});
// 	};

// 	/**
// 	 * @description
// 	 * Toggles the firmware auto-update settings and updates user details accordingly. Provides feedback via toast messages on success or failure.
// 	 * @copyright
// 	 * Last modified 2/12/2024 Prasanthi
// 	 * @param {boolean} toggleSettingsUpdate - A flag indicating whether to enable or disable firmware auto-upload and auto-download.
// 	 * @returns {Promise<void>}
// 	 */

// 	const firmwareAutoUpdateFunc = async (toggleSettingsUpdate) => {
// 		try {
// 			var modifyData = {
// 				firmwareAutoUpload: toggleSettingsUpdate,
// 				firmwareAutoDownload: toggleSettingsUpdate,
// 			};
// 			await userDetailUpdate(userDetails, modifyData, MODULE_NUMBER[9] + "9");
// 			if (toggleSettingsUpdate) {
// 				toastShow(Globalstrings.firmWareAutoEnabled);
// 			} else {
// 				toastShow(Globalstrings.firmWareAutoDisabled);
// 			}
// 		} catch (e) {}
// 	};

// 	/**
// 	 * @description
// 	 * Updates the user's age and gender details, then sends the data to an AI model for further processing. Handles both server and offline responses, providing feedback to the user.
// 	 * @copyright
// 	 * Last modified 2/12/2024 Prasanthi
// 	 * @param {object} submit_Data - The object containing the user's updated age and gender.
// 	 * @returns {Promise<void>}
// 	 */

// 	const AI_Age_Gender_Calculator = async (submit_Data) => {
// 		setEdit(false);
// 		toastShow(Globalstrings.AgeGenderUpdated);
// 		await userDetailUpdate(
// 			userDetails,
// 			{
// 				age: submit_Data.age,
// 				gender: submit_Data.gender,
// 			},
// 			MODULE_NUMBER[9] + "5",
// 		);
// 		var server_input = {
// 			_id: _id,
// 			age: submit_Data.age,
// 			gender: submit_Data.gender,
// 		};

// 		age_gender_new_aiml_api(server_input)
// 			.then(async (response) => {
// 				if (response) {
// 					if (response?.status == "success") {
// 					} else {
// 					}
// 				} else {
// 					await age_gender_offline_replace_storage({
// 						data: server_input,
// 						id: 7,
// 					});
// 				}
// 			})
// 			.catch(async (error) => {
// 				if (error) {
// 					toastShow(Globalstrings.CheckYourInternetConnection);
// 				} else {
// 					toastShow(Globalstrings.somethingWentWrong);
// 				}
// 				await age_gender_offline_replace_storage({
// 					data: server_input,
// 					id: 7,
// 				});
// 			});
// 	};

// 	return (
// 		<SafeAreaView style={styles.accountscontainer}>
// 			<BackIcon
// 				title={Globalstrings.accounts}
// 				onPress={() => {
// 					if (onEdit) setEdit(false);
// 					else navigation.pop();
// 				}}
// 			/>
// 			<ScrollView style={{ marginBottom: "10%" }} showsVerticalScrollIndicator={false}>
// 				{
// 					// onEdit && editType === "age" ? (
// 					//  <Age_component
// 					//   age={userDetails.age}
// 					//   gender={userDetails.gender}
// 					//   Onsubmit={AI_Age_Gender_Calculator}
// 					//   dataCancel={() => setEdit(false)}
// 					//  />
// 					// )

// 					onEdit ? (
// 						editType === "age" ? (
// 							<Age_component
// 								age={userDetails.age}
// 								gender={userDetails.gender}
// 								Onsubmit={AI_Age_Gender_Calculator}
// 								dataCancel={() => {
// 									setEdit(false);
// 									setEditType(null);
// 								}}
// 							/>
// 						) : editType === "phone" ? (
// 							<PhoneNo_Component
// 								phone={userDetails.phone}
// 								onSubmit={AI_Age_Gender_Calculator}
// 								dataCancel={() => {
// 									setEdit(false);
// 									setEditType(null);
// 								}}
// 							/>
// 						) : null
// 					) : (
// 						<>
// 							<Text {...elementProps("Accounts_UserDetails_Title")} style={styles.userSettingsText}>
// 								{Globalstrings.USERDETAILS}
// 							</Text>
// 							<View style={styles.profile}>
// 								<View style={styles.userDetailsMainView}>
// 									<Icon
// 										{...elementProps("Accounts_Username_logo")}
// 										name="user"
// 										size={24}
// 										style={styles.userDetailsIconView}
// 										color="#fff"
// 									/>
// 									<View style={styles.userDetailsTextView}>
// 										<View style={styles.userDetailsTextStyle}>
// 											<Text {...elementProps("Accounts_UserNameTitle")} style={styles.secondaryText}>
// 												{Globalstrings.UserNameText}
// 											</Text>
// 										</View>
// 										<View style={{ flexDirection: "row" }}>
// 											<Text {...elementProps("Accounts_YourName")} style={styles.primaryText}>
// 												{UserName}
// 											</Text>
// 											{Admininfo === true && (
// 												<View style={{ paddingLeft: "7%" }}>
// 													<Text style={styles.userDetailsAdminTextStyle}>{LocalStrings.GeyserAdmin}</Text>
// 												</View>
// 											)}
// 										</View>
// 									</View>
// 								</View>
// 								<View style={styles.spacer}></View>

// 								<View style={styles.userDetailsMainView}>
// 									<Mailicon
// 										{...elementProps("Email_Icon")}
// 										name="email"
// 										size={24}
// 										style={styles.userDetailsIconView}
// 										color="#fff"
// 									/>
// 									<View style={styles.userDetailsTextView}>
// 										<Text {...elementProps("Accounts_EmailTitle")} style={styles.secondaryText}>
// 											{Globalstrings.EmailText}
// 										</Text>
// 										<Text {...elementProps("Accounts_YourEmail")} style={styles.primaryText}>
// 											{email_Id}
// 										</Text>
// 									</View>
// 								</View>

// 								<View style={styles.spacer}></View>

// 								<View style={styles.userDetailsMainView}>
// 									{/* <PhoneIcon
//           {...elementProps("Phone_Icon")}
//           name="phone"
//           size={22}
//           style={styles.userDetailsIconView}
//           color="#fff"
//          /> */}

// 									<PhoneIcon
// 										{...elementProps("Phone_Icon")}
// 										name="mobile-alt"
// 										size={22}
// 										style={styles.userDetailsIconViews}
// 										color="#fff"
// 									/>
// 									<View style={styles.userDetailsTextView}>
// 										<Text {...elementProps("Accounts_ContactTitle")} style={styles.secondaryText}>
// 											{Globalstrings.MobileText}
// 										</Text>
// 										<Text {...elementProps("Accounts_YourContact")} style={styles.primaryText}>
// 											{Mobile_Number}
// 										</Text>
// 									</View>

// 									<View
// 										style={{
// 											flexDirection: "row-reverse",
// 											flex: 1,
// 											alignSelf: "center",
// 										}}
// 									>
// 										<TouchableOpacity
// 											{...elementProps("AccountsMain_Button1")}
// 											onPress={() => {
// 												setEdit(true);
// 												setEditType("phone");
// 											}}
// 										>
// 											{/* <Icon
//             {...elementProps("Accounts_EditIcon")}
//             name="edit"
//             size={24}
//             style={styles.userDetailsIconView}
//             color={PRIMARY}
//            /> */}
// 										</TouchableOpacity>
// 									</View>
// 								</View>

// 								<View style={styles.spacer} />
// 								<View
// 									style={{
// 										width: "100%",
// 										borderBottomWidth: 0.3,
// 										borderColor: "grey",
// 									}}
// 								></View>
// 								<View style={styles.spacer} />

// 								<View
// 									style={{
// 										flexDirection: "row",
// 									}}
// 								>
// 									<Feather
// 										{...elementProps("Accounts_AgeIcon")}
// 										name="user-plus"
// 										size={24}
// 										style={styles.userDetailsIconView}
// 										color="#fff"
// 									/>
// 									<View style={styles.userDetailsTextView}>
// 										<Text {...elementProps("Accounts_AgeTitle")} style={styles.secondaryText}>
// 											{Globalstrings.age}
// 										</Text>
// 										<Text {...elementProps("Accounts_YourAge")} style={styles.primaryText}>
// 											{userDetails.age}
// 										</Text>
// 									</View>
// 									<View
// 										style={{
// 											flexDirection: "row-reverse",
// 											flex: 1,
// 											alignSelf: "center",
// 										}}
// 									>
// 										<TouchableOpacity
// 											{...elementProps("AccountsMain_Button2")}
// 											onPress={() => {
// 												setEdit(true);
// 												setEditType("age");
// 											}}
// 										>
// 											<Icon
// 												{...elementProps("Accounts_EditIcon")}
// 												name="edit"
// 												size={24}
// 												style={styles.userDetailsIconView1}
// 												color={PRIMARY}
// 											/>
// 										</TouchableOpacity>
// 									</View>
// 								</View>

// 								<View style={styles.spacer} />
// 								<View style={styles.userDetailsMainView}>
// 									<Feather
// 										{...elementProps("Accounts_GenderIcon")}
// 										name="users"
// 										size={24}
// 										style={styles.userDetailsIconView}
// 										color="#fff"
// 									/>
// 									<View style={styles.userDetailsTextView}>
// 										<Text {...elementProps("Accounts_GenderTitle")} style={styles.secondaryText}>
// 											{Globalstrings.gender}
// 										</Text>
// 										<Text {...elementProps("Accounts_YourGender")} style={styles.primaryText}>
// 											{userDetails.gender}
// 										</Text>
// 									</View>
// 								</View>
// 							</View>
// 							{/* <SiriComponent /> */}
// 							<Text {...elementProps("Accounts_Language_Title")} style={styles.userSettingsText}>
// 								{Globalstrings.SELECTLANGUAGE}
// 							</Text>
// 							<View style={styles.userSettingsButton}>
// 								<Text
// 									{...elementProps("Accounts_Language_Sub_Title")}
// 									style={styles.userSettingsButtonText}
// 								>
// 									{Globalstrings.selectLanguage}
// 								</Text>
// 								<View testID="select_language_dropdown">
// 									<SelectDropdown
// 										renderDropdownIcon={dropdown}
// 										data={languageType}
// 										defaultButtonText={lang}
// 										rowTextStyle={styles.selectDropdownRowTextStyle}
// 										dropdownIconPosition="right"
// 										buttonTextStyle={styles.dropDownButtonTextStyle}
// 										buttonStyle={styles.selectDropdownButtonStyle}
// 										onSelect={(selectedItem, index) => {
// 											setlanguageFunc(selectedItem, index);
// 										}}
// 										renderCustomizedRowChild={(item, index) => (
// 											<Text testID={`Language_Option_${item}`} style={styles.selectDropdownRowTextStyle}>
// 												{item}
// 											</Text>
// 										)}
// 									/>
// 								</View>
// 							</View>

// 							{allDevices.length != 0 && (
// 								<>
// 									<Text
// 										{...elementProps("Accounts_FIRMWAREUPDATESETTINGS")}
// 										style={styles.userSettingsText}
// 									>
// 										{Globalstrings.FIRMWAREUPDATESETTINGS}
// 									</Text>
// 									<View style={styles.buttonGroupView}>
// 										<Pressable
// 											{...elementProps("AccountsMain_Button1")}
// 											style={styles.switchButtonStyle}
// 											activeOpacity={0.1}
// 											android_ripple={{ color: "#101010", borderless: false }}
// 										>
// 											<Text
// 												{...elementProps("Accounts_FirmwareAutoUpdate")}
// 												style={styles.switchButtonTextStyle}
// 											>
// 												{Globalstrings.firmwareAutoUpdate}
// 											</Text>
// 											<View {...elementProps("firmwr_toggle_switch")} style={styles.switchIconViewStyle}>
// 												<ToggleSwitch
// 													onColor={PRIMARY}
// 													offColor="#000"
// 													size="medium"
// 													circleColor="#282828"
// 													thumbOnStyle={{ backgroundColor: "#000" }}
// 													thumbOffStyle={{ backgroundColor: PRIMARY }}
// 													isOn={userDetails?.firmwareAutoUpload}
// 													onToggle={(e) => {
// 														firmwareAutoUpdateFunc(e);
// 													}}
// 												/>
// 											</View>
// 										</Pressable>
// 									</View>
// 								</>
// 							)}

// 							{Admininfo === true && (
// 								<>
// 									<Text {...elementProps("Accounts_RemoveAdmin")} style={styles.userSettingsText}>
// 										{Globalstrings.REMOVEADMIN}
// 									</Text>
// 									<View style={styles.buttonGroupView}>
// 										<Pressable
// 											{...elementProps("AccountsMain_Button2")}
// 											style={styles.discriptionButtonViewStyle}
// 											onPress={() => {
// 												DialogService.show({
// 													model: 3,
// 													title: Globalstrings.RemoveAdminProvisioning,

// 													desc: Globalstrings.DoYouWantToRemoveYourGeyserAdminProvisioning,

// 													but1Text: Globalstrings.no,

// 													but2Text: Globalstrings.yes,
// 													but2Func: () => remove_admin(),
// 												});
// 												Set_Removeadmin(true);
// 											}}
// 											android_ripple={{ color: "#101010", borderless: false }}
// 										>
// 											<Text
// 												{...elementProps("Accounts_RemoveAdmin_Des")}
// 												style={styles.discriptionButtonPrimaryText}
// 											>
// 												{Globalstrings.RemoveAdmin}
// 											</Text>
// 											<Text
// 												{...elementProps("Accounts_RemoveAdmin_Des1")}
// 												style={styles.discriptionButtonSecondaryText}
// 											>
// 												{Globalstrings.AfterRemoveAdminUserCannotUseAdminFeatures}
// 											</Text>
// 										</Pressable>
// 									</View>
// 								</>
// 							)}
// 							<Text {...elementProps("Accounts_DeleteAccount_Title")} style={styles.userSettingsText}>
// 								{Globalstrings.DELETEACCOUNT}
// 							</Text>
// 							<View style={styles.buttonGroupView}>
// 								<Pressable
// 									{...elementProps("AccountsMain_ToAlertDeleteAccount_Button")}
// 									style={styles.discriptionButtonViewStyle}
// 									onPress={toAlertDeleteAccount}
// 									android_ripple={{ color: "#101010", borderless: false }}
// 								>
// 									<Text
// 										{...elementProps("Accounts_DeleteAccount_SubTitle")}
// 										style={styles.discriptionButtonPrimaryText}
// 									>
// 										{Globalstrings.deleteAccount}
// 									</Text>
// 									<Text
// 										{...elementProps("Accounts_DeleteAccount_SubTitle1")}
// 										style={styles.discriptionButtonSecondaryText}
// 									>
// 										{Globalstrings.YourAccountWillBeDeleted}
// 									</Text>
// 								</Pressable>
// 							</View>
// 							{CONSOLE && (
// 								<>
// 									<Text {...elementProps("Accounts_ClearLogs_Ttitle")} style={styles.userSettingsText}>
// 										{Globalstrings.clearLogs}
// 									</Text>
// 									<View style={styles.buttonGroupView}>
// 										<Pressable
// 											{...elementProps("AccountsMain_Clearconsole_Button")}
// 											style={styles.discriptionButtonViewStyle}
// 											onPress={clear_console}
// 											android_ripple={{ color: "#101010", borderless: false }}
// 										>
// 											<Text
// 												{...elementProps("Accounts_ClearLogs_SubTitle")}
// 												style={styles.discriptionButtonPrimaryText}
// 											>
// 												{Globalstrings.clickToClearLogs}
// 											</Text>
// 										</Pressable>
// 									</View>
// 								</>
// 							)}
// 						</>
// 					)
// 				}
// 				{associative_devices.length && HomeAnalyticsPrecision ? (
// 					<>
// 						<Text style={styles.userSettingsText}>{"Precision change settings"}</Text>
// 						<View style={styles.buttonGroupView}>
// 							<Pressable
// 								{...elementProps("AccountsMain_Button5")}
// 								style={styles.switchButtonStyle}
// 								activeOpacity={0.1}
// 								android_ripple={{ color: "#101010", borderless: false }}
// 							>
// 								<Text style={styles.switchButtonTextStyle}>{"Precision change"}</Text>
// 								<View style={styles.switchIconViewStyle}>
// 									<ToggleSwitch
// 										onColor={PRIMARY}
// 										offColor="#000"
// 										size="medium"
// 										circleColor="#282828"
// 										thumbOnStyle={{ backgroundColor: "#000" }}
// 										thumbOffStyle={{ backgroundColor: PRIMARY }}
// 										isOn={precisionChange}
// 										onToggle={(e) => {
// 											setPrecisionValueState(e);
// 										}}
// 									/>
// 								</View>
// 							</Pressable>
// 						</View>
// 					</>
// 				) : (
// 					<></>
// 				)}
// 			</ScrollView>
// 			<View>
// 				<Text
// 					style={{
// 						color: "white",
// 						textAlign: "center",
// 						bottom: 20,
// 						opacity: 0.5,
// 						fontFamily: Button_Text_Font,
// 						fontSize: 12,
// 					}}
// 				>
// 					App Version : {currectAppVersion}
// 				</Text>
// 			</View>
// 		</SafeAreaView>
// 	);
// };
// const styles = StyleSheet.create({
// 	accountscontainer: {
// 		flex: 1,
// 		marginHorizontal: 3,
// 	},
// 	spacer: {
// 		padding: 10,
// 	},
// 	profile: {
// 		padding: "5%",
// 		borderRadius: 25,
// 		backgroundColor: "#202020",
// 		marginTop: "2%",
// 	},
// 	userDetailsMainView: {
// 		flexDirection: "row",
// 		justifyContent: "flex-start",
// 	},
// 	userDetailsIconView: {
// 		paddingRight: 10,
// 		alignSelf: "center",
// 	},
// 	userDetailsIconView1: {
// 		paddingRight: 10,
// 		alignSelf: "center",
// 		top: 24,
// 	},
// 	userDetailsTextView: {
// 		flexDirection: "column",
// 		justifyContent: "flex-start",
// 	},
// 	userDetailsTextStyle: {
// 		flexDirection: "row",
// 		justifyContent: "space-between",
// 	},
// 	userDetailsAdminTextStyle: {
// 		color: COLORED_TEXT,
// 		fontFamily: "ApercuPro-Medium",
// 	},
// 	primaryText: {
// 		fontFamily: "ApercuPro-Medium",
// 		fontSize: 15,
// 		color: "white",
// 	},
// 	secondaryText: {
// 		fontFamily: "ApercuPro-Medium",
// 		fontSize: 13,
// 		color: "#fff",
// 		opacity: 0.7,
// 	},
// 	dropDownButtonTextStyle: {
// 		textAlign: "left",
// 		fontFamily: "ApercuPro-Medium",
// 		fontSize: 15,
// 		color: "#fff",
// 	},
// 	userSettingsText: {
// 		color: "teal",
// 		fontFamily: "ApercuPro-Medium",
// 		textAlign: "left",
// 		fontSize: 15,
// 		left: 15,
// 		marginTop: 10,
// 	},
// 	userDetailsIconViews: {
// 		paddingRight: 10,
// 		alignSelf: "center",
// 		marginHorizontal: 5,
// 	},
// 	userSettingsButton: {
// 		flexDirection: "row",
// 		justifyContent: "space-between",
// 		alignItems: "center",
// 		padding: "3.5%",
// 		borderRadius: 25,
// 		backgroundColor: "#202020",
// 		margin: 2,
// 		marginTop: 10,
// 	},
// 	userSettingsButtonText: {
// 		fontFamily: "ApercuPro-Medium",
// 		fontSize: 15,
// 		color: "white",
// 		width: "40%",
// 	},
// 	selectDropdownRowTextStyle: {
// 		textAlign: "left",
// 		color: "black",
// 		fontFamily: "ApercuPro-Medium",
// 		paddingLeft: 10,
// 	},
// 	selectDropdownButtonStyle: {
// 		borderWidth: 1,
// 		borderRadius: 10,
// 		borderColor: "rgba(255,255, 255, 0.3)",
// 		backgroundColor: "#202020",
// 	},
// 	buttonGroupView: {
// 		flexDirection: "column",
// 		borderRadius: 25,
// 		backgroundColor: "#202020",
// 		margin: 2,
// 		marginTop: 10,
// 	},
// 	switchIconViewStyle: {
// 		flexDirection: "row-reverse",
// 		alignItems: "flex-end",
// 		flex: 1,
// 		left: 20,
// 		marginHorizontal: 30,
// 	},
// 	switchButtonStyle: {
// 		borderBottomWidth: 0,
// 		borderBottomColor: "rgba(255,255,255,0.2)",
// 		paddingVertical: 20,
// 		color: "grey",
// 		flexDirection: "row",
// 	},
// 	switchButtonTextStyle: {
// 		fontFamily: "ApercuPro-Medium",
// 		fontSize: 15,
// 		color: "white",
// 		marginLeft: 15,
// 		marginVertical: 5,
// 		width: "70%",
// 	},
// 	discriptionButtonViewStyle: {
// 		borderRadius: 25,
// 		width: width,
// 		paddingVertical: 15,
// 		margin: 0,
// 		color: "grey",
// 	},
// 	discriptionButtonPrimaryText: {
// 		fontFamily: "ApercuPro-Medium",
// 		fontSize: 15,
// 		color: "white",
// 		marginLeft: 15,
// 		marginVertical: 5,
// 	},
// 	discriptionButtonSecondaryText: {
// 		fontFamily: "ApercuPro-Medium",
// 		fontSize: 13,
// 		color: "#9A9A9B",
// 		marginLeft: 15,
// 		bottom: 7,
// 		width: width - PADDING * 4 - MARGIN * 4,
// 		marginTop: 10,
// 	},
// });
// export default Accounts;
