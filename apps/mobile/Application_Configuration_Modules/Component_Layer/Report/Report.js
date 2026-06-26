import {
	ActivityIndicator,
	Alert,
	Platform,
	SafeAreaView,
	ScrollView,
	StyleSheet,
	Text,
	TextInput,
	TouchableOpacity,
	View,
} from "react-native";
import React, { useEffect, useState } from "react";
import BackIcon from "../../screenComponents/BackIcon";
import SelectDropdown from "react-native-select-dropdown";
import Entypo from "react-native-vector-icons/Entypo";
import AntDesign from "react-native-vector-icons/AntDesign";
import {
	APP_NAME,
	Button_Text_Font,
	FONT_FAMILY_REGULAR,
	PRIMARY,
} from "../../../config/theme";
import { AuthContext } from "../../../Store/context";
import DateTimePickerModal from "react-native-modal-datetime-picker";
import ImagePicker from "react-native-image-crop-picker";
import { toastShow } from "../../screenComponents/All_toast";
import { Formik } from "formik";
import RNFS from "react-native-fs";
import Globalstrings from "../../Localisation/Localisation";
import * as Yup from "yup";
import { PRODUCT_TYPE } from "../../../constants";
import {
	APP_CONFIG,
	useTheme,
	saveConsole,
	elementProps,
	logs,
	MARGIN,
	deviceLogs,
} from "@packages/shared";

import ReportCompletedScreen from "./ReportCompletedScreen";

import {
	CONSOLE_MODE,
	IssueReportDescription,
	LOG_TYPE,
	MODULE_NUMBER,
	DEVICE_LOG_NAME,
} from "../../commonConfiguration/commonConstants";
import { checkPermission } from "../../Pairing_Communication_Module/helper/permission";
import NetInfo from "@react-native-community/netinfo";
import { useSelector } from "react-redux";
import BackIcon_Component from "../../Scheduler_Module/Components/backIcon_Component";
import ButtonComponent from "../Button/button_component";
import { useResponsive } from "../../Scheduler_Module/scheduler_component/config";
import DeviceInfo from "react-native-device-info";
import { wpFromPx } from "../../../config/responsiveConvert";
import { MOBILE_SCREEN_PADDING } from "../../../utils/Utils";
import HeaderComponent from "../../../components/header_component";

const Report = ({ navigation }) => {
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { rfFromPx, hpFromPx } = useResponsive();
	const { loginState } = React.useContext(AuthContext);
	const { associative_devices } = loginState;
	const profileInfo = useSelector((state) => state.user_state.profileInfo);
	const UserName = profileInfo?.username;
	const [pairedDeviceName_Array, setPairedDeviceName_Array] = useState(["No device found"]);
	const [isThanksReport, setIsThanksReport] = useState(false);
	const [description, setDescription] = useState("");
	const [EmailAddress, setEmailAddress] = useState(profileInfo?.email || "");
	const [IssueType, setIssueType] = useState("");
	const [DeviceName, setDeviceName] = useState("");
	const [colorPicker, setColorPicker] = useState(0);
	const [issueDate, setIssueDate] = useState(Globalstrings.enteryourdate);
	const [isDatePickerVisible, setDatePickerVisibility] = useState(false);
	const [imageSources, setImageSources] = useState([]);
	const [isLoading, setIsLoading] = useState(false);
	const [UploadPercentage, setUploadPercentage] = useState(0);
	const maximumImage = 3;
	const { theme } = useTheme();

	const dropdown = () => {
		return (
			<View>
				<Entypo name="chevron-small-down" size={18} color={PRIMARY} />
			</View>
		);
	};
	const DeviceEditValidation = Yup.object().shape({
		IssueType: Yup.string().trim().required("Issue type is required"),
		Description: Yup.string().trim().required("Issue description is required"),
		EmailId: Yup.string()
			.trim()
			.required("Email ID is required")
			.email("Please enter the valid Email ID"),
	});
	const deviceNameCollection = () => {
		var paired_Device_Name = [];
		var paired_Device_ID = [];
		associative_devices?.forEach((element) => {
			paired_Device_Name.push(element.name);
			paired_Device_ID.push(element.serial_no);
		});
		setPairedDeviceName_Array(paired_Device_Name);
	};

	useEffect(() => {
		deviceNameCollection();
	}, []);

	const epoch_To_Date_Conversion = (data) => {
		var pressedDate = new Date(data);
		var formatedDate =
			pressedDate.getDate() +
			"/" +
			(pressedDate.getMonth() + 1) +
			"/" +
			pressedDate.getFullYear();

		return formatedDate;
	};
	const DateHideDatePicker = () => {
		setDatePickerVisibility(false);
	};
	const DateHandleConfirm = async (date, setFieldValue) => {
		DateHideDatePicker();

		var check = epoch_To_Date_Conversion(date);

		setFieldValue("issueObservedDate", check);
		setIssueDate(check);
	};

	const imagePicking = async () => {
		const Galleryaccess = await checkPermission();
		if (Galleryaccess) {
			imagePicking1();
		}
	};

	const imagePicking1 = () => {
		ImagePicker.openPicker({
			mediaType: "photo",
			multiple: true,
			maxFiles: maximumImage,
			width: 300,
			height: 400,
			cropping: true,
		})
			.then((images) => {
				if (images.length > maximumImage) {
					toastShow(Globalstrings.plsSelectFiveImg);
				} else {
					const existingImages = imageSources; // Assuming imageSources is available in the scope
					const allImages = [...existingImages];
					images.forEach((images) => {
						const duplicate = allImages.find((image) => image.path === images.path);
						if (!duplicate) {
							allImages.push(images);
						}
					});
					if (allImages.length > maximumImage) {
						toastShow(Globalstrings.plsSelectFiveImg);
					} else {
						var index = allImages?.findIndex((ele) => Math.round(ele.size / 1024) >= 1024);
						if (index == -1) {
							setImageSources(allImages);
						} else {
							toastShow(Globalstrings.plsCheckImgSize);
						}
					}
				}
			})
			.catch((e) => {});
	};
	const HowFrequentIssueType = (data) => {
		var string = "";
		switch (data) {
			case 0:
				string = "Onces";
				break;
			case 1:
				string = "Few times";
				break;
			case 2:
				string = "Multiple times";
				break;
			case 3:
				string = "Always";
				break;
			default:
				saveConsole(LOG_TYPE[0], CONSOLE_MODE[6], MODULE_NUMBER[25] + "9", `No data found`);
		}

		return string;
	};
	const submit = async (data) => {
		var state = await NetInfo.fetch();

		if (!state.isInternetReachable) {
			toastShow("Check your internet connection!");
			loaderFun(false);
			return;
		}
		try {
			let UploadApplogpathUnlink =
				Platform.select({
					android: "file://" + RNFS.DocumentDirectoryPath,
					ios: RNFS.DocumentDirectoryPath,
				}) + "/uploadLogs.txt";
			RNFS.unlink(UploadApplogpathUnlink);
		} catch (e) {}

		try {
			let UploadDeviceLogpathUnlink =
				Platform.select({
					android: "file://" + RNFS.DocumentDirectoryPath,
					ios: RNFS.DocumentDirectoryPath,
				}) + "/uploadDeviceLogs.txt";
			RNFS.unlink(UploadDeviceLogpathUnlink);
		} catch (e) {}

		try {
			loaderFun(true);

			var UploadApplogpath =
				Platform.select({
					android: "file://" + RNFS.DocumentDirectoryPath,
					ios: RNFS.DocumentDirectoryPath,
				}) + "/uploadLogs.txt";

			var UploadDeviceLoglogpath =
				Platform.select({
					android: "file://" + RNFS.DocumentDirectoryPath,
					ios: RNFS.DocumentDirectoryPath,
				}) + "/uploadDeviceLogs.txt";

			try {
				const formattedLogs = logs.join("\n");
				await RNFS.writeFile(UploadApplogpath, formattedLogs, "utf8");
				console.log("gettting data changes1");
				if (deviceLogs?.length) {
					const formattedDeviceLogs = deviceLogs.join("\n");
					await RNFS.writeFile(UploadDeviceLoglogpath, formattedDeviceLogs, "utf8");
					console.log("gettting data changes");
				}
			} catch (error) {}

			// // Snapshot device log to a temp file so it won't change size during upload
			// var deviceLogSnapshotPath = null;
			// try {
			// 	const deviceLogSrc = RNFS.DocumentDirectoryPath + "/" + DEVICE_LOG_NAME + ".txt";
			// 	const exists = await RNFS.exists(deviceLogSrc);
			// 	if (exists) {
			// 		deviceLogSnapshotPath = RNFS.DocumentDirectoryPath + "/uploadDeviceLogs.txt";
			// 		await RNFS.copyFile(deviceLogSrc, deviceLogSnapshotPath);
			// 	}
			// } catch (e) {
			// 	deviceLogSnapshotPath = null;
			// }

			let path =
				Platform.select({
					android: "file://" + RNFS.DocumentDirectoryPath,
					ios: RNFS.DocumentDirectoryPath,
				}) +
				"/" +
				IssueReportDescription +
				".txt";
			RNFS.appendFile(path, "\n", "utf8");
			RNFS.appendFile(
				path,
				"Issue Observed Date :" +
					(data?.issueObservedDate == Globalstrings.enteryourdate ? "" : data?.issueObservedDate),
				"utf8",
			);
			RNFS.appendFile(path, "\n", "utf8");
			RNFS.appendFile(path, "Issue Observed device name :" + data?.DeviceName, "utf8");
			RNFS.appendFile(path, "\n", "utf8");
			RNFS.appendFile(path, "Issue Observed description :" + data?.Description, "utf8");
			RNFS.appendFile(path, "\n", "utf8");
			RNFS.appendFile(path, "Issue Observed user mailId :" + data?.EmailId, "utf8");
			RNFS.appendFile(path, "\n", "utf8");
			RNFS.appendFile(path, "How bad it was :" + HowFrequentIssueType(colorPicker), "utf8");
			RNFS.appendFile(path, "\n", "utf8");
			RNFS.appendFile(path, "Issue type :" + data?.IssueType, "utf8");
			RNFS.appendFile(path, "\n", "utf8");
			RNFS.appendFile(path, "Username: " + UserName + "", "utf8");

			try {
				RNFS.appendFile(path, "\n", "utf8");
				RNFS.appendFile(
					path,
					"MOBILE TIMEZONE: " + Intl.DateTimeFormat().resolvedOptions().timeZone,
					"utf8",
				);
				RNFS.appendFile(path, "\n", "utf8");
				RNFS.appendFile(path, "APPLICATION REVISION NO: " + DeviceInfo.getVersion(), "utf8");
			} catch (err) {
				saveConsole("CANT RETRIEVE ZONES");
			}

			const getFile = {
				uri: UploadApplogpath,
				name: UserName + ".txt",
				type: "text/plain",
			};
			const issueFile = {
				uri: path,
				name: IssueReportDescription + ".txt",
				type: "text/plain",
			};
			const uploadBegin = (response) => {
				const jobId = response.jobId;
			};
			var uploadProgress = (response) => {
				var percentage = Math.floor(
					(response.totalBytesSent / response.totalBytesExpectedToSend) * 100,
				);
				setUploadPercentage(percentage);
			};

			const files = [
				{
					name: "applog_file",
					filename: UserName + ".txt",
					filepath: RNFS.DocumentDirectoryPath + "/uploadLogs.txt",
					filetype: getFile.type,
				},
				{
					name: "description_file",
					filename: IssueReportDescription + ".txt",
					filepath: RNFS.DocumentDirectoryPath + "/" + IssueReportDescription + ".txt",
					filetype: issueFile.type,
				},
			];

			if (deviceLogs?.length) {
				files.push({
					name: "devicelog_file",
					filename: DEVICE_LOG_NAME + ".txt",
					filepath: RNFS.DocumentDirectoryPath + "/uploadDeviceLogs.txt",
					filetype: "text/plain",
				});
			}

			imageSources.forEach((imageSource, index) => {
				const profilePictureFilename =
					Platform.OS === "ios"
						? imageSource.path.replace("file://", "")
						: imageSource.path.replace(/^.*[\\\/]/, "");

				files.push({
					name: "images",
					filename: profilePictureFilename,
					filepath: imageSource.path.replace("file://", ""),
					filetype: "image/jpeg",
				});
			});

			const metadata = {
				product_Type: APP_NAME,
				UserName: UserName,
				UserEmail: data.EmailId,
			};

			try {
				const formData = new FormData();
				Object.entries(metadata).forEach(([key, value]) => {
					formData.append(key, value);
				});
				files.forEach((f) => {
					formData.append(f.name, {
						uri: Platform.OS === "android" ? "file://" + f.filepath : f.filepath,
						name: f.filename,
						type: f.filetype || "application/octet-stream",
					});
				});

				const xhr = new XMLHttpRequest();
				xhr.open("POST", APP_CONFIG.APP_LOG_URL);
				xhr.setRequestHeader("Accept", "application/json");

				xhr.upload.onprogress = (ev) => {
					if (ev.lengthComputable) {
						uploadProgress({
							totalBytesSent: ev.loaded,
							totalBytesExpectedToSend: ev.total,
						});
					}
				};

				xhr.onload = () => {
					console.error("response", xhr.status, xhr.responseText);
					RNFS.unlink(path)
						.then(() => {})
						.catch((error) => {
							RNFS.unlink(path);
							saveConsole("Error deleting file:", error);
						});
					loaderFun(false);
					if (xhr.status == 200) {
						setIsThanksReport(true);
					} else {
						saveConsole("SERVER ERROR", xhr.status + " " + xhr.responseText);
					}
				};

				xhr.onerror = () => {
					saveConsole(
						"Detailed error: ",
						"Network error while uploading to " + APP_CONFIG.APP_LOG_URL,
					);
					var state = NetInfo.fetch();
					if (!state.isInternetReachable) {
						if (Platform.OS === "android") {
							toastShow("Network connection lost. Upload cancelled!");
						} else {
							Alert.alert("Network Error", "Network connection lost. Upload cancelled!");
						}
						loaderFun(false);
						return;
					}
					loaderFun(false);
					RNFS.unlink(path);
				};

				xhr.send(formData);
			} catch (e) {
				RNFS.unlink(path);
				saveConsole(e, "error_report_page");
			}
		} catch (e) {
			saveConsole(
				LOG_TYPE[2],
				CONSOLE_MODE[6],
				MODULE_NUMBER[25] + "17",
				`Data : ${JSON.stringify(e)}`,
			);
			//  saveConsole("submit , e:", e);
		}
	};

	const loaderFun = (data) => {
		setIsLoading(data);
	};

	// if(isThanksReport){
	//   <ReportCompletedScreen/>
	// }

	const productTypeCheck = () => {
		return true;
	};

	if (isLoading === true) {
		return (
			<View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
				<ActivityIndicator size="large" color={PRIMARY} />
				<Text
					style={{
						color: "#fff",
						fontSize: rfFromPx(isTablet ? 18 : 16),
						fontFamily: Button_Text_Font,
					}}
				>
					{`Uploading ${UploadPercentage}%`}
				</Text>
			</View>
		);
	}
	const BORDER_RADUIS = 16;
	const APP_FONT_FAMILY = FONT_FAMILY_REGULAR;

	const dropDownStyle = {
		width: "100%",
		borderRadius: BORDER_RADUIS,
		backgroundColor: theme.colors.card1,
	};

	const buttonTextStyle = {
		textAlign: "left",
		fontFamily: APP_FONT_FAMILY,
		fontSize: rfFromPx(isTablet ? 18 : 15.5),
		flexDirection: "column",
		// justifyContent: "space-evenly",
		color: "#797979",
		paddingLeft: hpFromPx(11),

		// marginHorizontal:20
	};

	const styles = StyleSheet.create({
		dropdownTextStyle: {
			textAlign: "left",
			fontFamily: APP_FONT_FAMILY,
			fontSize: rfFromPx(isTablet ? 18 : 16),

			// flexDirection: "column",
			// justifyContent: "space-evenly",
			color: "black",
		},
		ButtonTextStyle: {
			textAlign: "left",
			fontFamily: APP_FONT_FAMILY,
			fontSize: rfFromPx(isTablet ? 18 : 16),
			flexDirection: "column",
			// justifyContent: "space-evenly",
			color: "#fff",
			// marginHorizontal:20
		},
		selectDropdownButtonStyle: {
			width: "100%",
			borderRadius: BORDER_RADUIS,
			backgroundColor: theme.colors.card1,
			right: "12%",
			marginHorizontal: 10,
		},
		selectDropdownTextStyle: {
			color: theme.colors.textPrimary,
			paddingHorizontal: 10,
			fontStyle: "italic",
		},
		userSettingsText: {
			color: "teal",
			fontFamily: APP_FONT_FAMILY,
			textAlign: "left",
			fontSize: rfFromPx(isTablet ? 18 : 16),
			// left: 15,
			marginBottom: 6,
		},
		ViewStyle: { marginTop: hpFromPx(20) },
		formErrorText: {
			fontFamily: APP_FONT_FAMILY,
			fontSize: rfFromPx(isTablet ? 16 : 12),
			color: "#d64045",
			textAlign: "left",

			// paddingVertical:1
			// backgroundColor: 'red',
		},
	});
	return (
		<SafeAreaView
			style={{
				flex: 1,
				backgroundColor: theme.colors.background,
			}}
		>
			<HeaderComponent navigation={navigation} title={Globalstrings.ReportAnIssue} />

			{isThanksReport ? (
				<ReportCompletedScreen />
			) : (
				<ScrollView showsVerticalScrollIndicator={false}>
					<View
						style={{
							paddingBottom: "5%",
							width: "100%",
							alignSelf: "center",
							paddingHorizontal: wpFromPx(MOBILE_SCREEN_PADDING),
							marginTop: MARGIN,
						}}
					>
						<Formik
							initialValues={{
								IssueType: IssueType,
								DeviceName: DeviceName,
								Description: description,
								EmailId: EmailAddress,
								HowFrequent: "",
								issueObservedDate: issueDate,
							}}
							validationSchema={DeviceEditValidation}
							onSubmit={submit}
						>
							{({
								handleChange,
								handleBlur,
								handleSubmit,
								setFieldValue,
								values,
								touched,
								errors,
							}) => (
								<>
									<View>
										<Text
											{...elementProps("Report_InputType_Title")}
											style={[
												styles.userSettingsText,
												{
													color: theme.colors.textPrimary,
													fontFamily: APP_FONT_FAMILY,
												},
											]}
										>
											{Globalstrings.IssueType}
											<Text style={{ color: "red" }}>*</Text>
										</Text>

										<TouchableOpacity
											{...elementProps("Report_selectissuedropdown_Button")}
											accessible={true}
											testID="select_issue_dropdown"
										>
											<SelectDropdown
												renderDropdownIcon={dropdown}
												defaultValue={IssueType}
												defaultButtonText={Globalstrings.selectissuetype}
												data={[Globalstrings.deviceissue, Globalstrings.appissue, Globalstrings.others]}
												rowTextStyle={styles.dropdownTextStyle}
												dropdownIconPosition="right"
												buttonTextStyle={buttonTextStyle}
												buttonStyle={dropDownStyle}
												onSelect={(selectedItem, itemIndex) => {
													setFieldValue("IssueType", selectedItem);
													setIssueType(selectedItem);
												}}
												renderCustomizedRowChild={(item, index) => (
													<Text
														testID={`select_issue_${item.toLowerCase()}`}
														style={[
															styles.selectDropdownTextStyle,
															{
																color: "black",
																fontFamily: APP_FONT_FAMILY,
															},
														]}
													>
														{item}
													</Text>
												)}
											/>
										</TouchableOpacity>
										{touched.IssueType && <Text style={styles.formErrorText}>{errors.IssueType}</Text>}
									</View>
									<View {...elementProps("Report_DeviceName_Sub_Title")} style={styles.ViewStyle}>
										<Text
											{...elementProps("Report_DeviceName_Title")}
											style={[
												styles.userSettingsText,
												{
													color: theme.colors.textPrimary,
													fontFamily: APP_FONT_FAMILY,
												},
											]}
										>
											{Globalstrings.DeviceNameOptional}
										</Text>
										{PRODUCT_TYPE == "5" ? (
											<TextInput
												{...elementProps("Report_Your_Issue")}
												style={{
													backgroundColor: theme.colors.card1,
													color: theme.colors.textPrimary,
													textAlignVertical: "top",
													borderRadius: 10,
													paddingHorizontal: 20,
													fontFamily: APP_FONT_FAMILY,
													fontSize: rfFromPx(isTablet ? 16 : 14),
												}}
												defaultValue={DeviceName}
												placeholder={`Eg: Panel-1  ${Globalstrings.Apartment}1 -> Floor1 -> Unit1 -> Room1`}
												placeholderTextColor={"#848282db"}
												multiline
												numberOfLines={2}
												onChangeText={(value) => {
													setFieldValue("DeviceName", value);
													setDeviceName(value);
												}}
											/>
										) : (
											<SelectDropdown
												renderDropdownIcon={dropdown}
												defaultValue={
													<TextInput
														{...elementProps("Report_Your_Issue")}
														style={{
															color: theme.colors.textPrimary,
															marginHorizontal: 20,
															textAlignVertical: "top",
															// paddingTop: 10,
															fontFamily: APP_FONT_FAMILY,
															fontSize: rfFromPx(isTablet ? 18 : 16),
														}}
														defaultValue={description}
														placeholderTextColor={"#848282db"}
														multiline={true}
														numberOfLines={6}
														maxLength={250}
														placeholder={Globalstrings.pleaseexplainyourissue}
														onChangeText={(value) => {
															setFieldValue("Description", value);
															setDescription(value);
														}}
													/>
												}
												defaultButtonText={Globalstrings.selectyourdevicename}
												data={
													pairedDeviceName_Array.length
														? pairedDeviceName_Array
														: [Globalstrings.nodevicefound]
												}
												dropdownIconPosition="right"
												buttonTextStyle={buttonTextStyle}
												buttonStyle={dropDownStyle}
												rowStyle={{
													width: "100%",
													// alignItems: "flex-start", // aligns row content (TouchableOpacity)
													paddingHorizontal: 10, // optional for left margin
												}}
												rowTextStyle={{
													textAlign: "left", // aligns text inside each row
													width: "100%", // ensures full row width
													fontFamily: APP_FONT_FAMILY,
													color: "black",
													fontStyle: "italic",
													fontSize: rfFromPx(isTablet ? 18 : 16),
												}}
												onSelect={(selectedItem, itemIndex) => {
													setFieldValue("DeviceName", selectedItem);
													setDeviceName(selectedItem);
												}}
											/>
										)}
									</View>
									<View style={[styles.ViewStyle]}>
										<Text
											{...elementProps("Report_Issue_Des_Title")}
											style={[
												styles.userSettingsText,
												{
													color: theme.colors.textPrimary,
													fontFamily: APP_FONT_FAMILY,
												},
											]}
										>
											{Globalstrings.IssueDescription}
											<Text style={{ color: "red" }}>*</Text>
										</Text>
										<View
											{...elementProps("Report_Issue_Box")}
											style={{
												backgroundColor: theme.colors.card1,
												borderRadius: BORDER_RADUIS,
											}}
										>
											<TextInput
												{...elementProps("Report_Your_Issue")}
												style={{
													color: theme.colors.textPrimary,
													marginHorizontal: 20,
													textAlignVertical: "top",
													// paddingTop: 10,
													fontFamily: APP_FONT_FAMILY,
													fontSize: rfFromPx(isTablet ? 18 : 16),
												}}
												defaultValue={description}
												placeholderTextColor={"#848282db"}
												multiline={true}
												numberOfLines={6}
												maxLength={250}
												placeholder={Globalstrings.pleaseexplainyourissue}
												onChangeText={(value) => {
													setFieldValue("Description", value);
													setDescription(value);
												}}
											/>
											<Text
												{...elementProps("Report_Issue_countNum")}
												style={{
													textAlign: "right",
													color: "#8e8e8e",
													right: 15,
													paddingBottom: 10,
													fontFamily: APP_FONT_FAMILY,
													color: theme.colors.textPrimary,
												}}
											>
												{description.length}/250
											</Text>
										</View>
										{touched.Description && (
											<Text style={styles.formErrorText}>{errors.Description}</Text>
										)}
									</View>
									<View style={[styles.ViewStyle]}>
										<Text
											{...elementProps("Report_Email_Title")}
											style={[
												styles.userSettingsText,
												{
													color: theme.colors.textPrimary,
													fontFamily: APP_FONT_FAMILY,
												},
											]}
										>
											{Globalstrings.EmailAddress}
											<Text style={{ color: "red" }}>*</Text>
										</Text>
										<View
											style={{
												backgroundColor: theme.colors.card1,
												borderRadius: BORDER_RADUIS,
											}}
										>
											<TextInput
												{...elementProps("Report_Email_Text")}
												style={{
													color: "#fff",
													height: 50,
													borderRadius: BORDER_RADUIS,
													marginHorizontal: 20,
													fontFamily: APP_FONT_FAMILY,
													color: theme.colors.textPrimary,
													fontSize: rfFromPx(isTablet ? 18 : 16),
												}}
												defaultValue={EmailAddress}
												placeholderTextColor={"#848282db"}
												placeholder={Globalstrings.email}
												onChangeText={(value) => {
													let cleanText = value.trim();

													const gmailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

													if (gmailRegex.test(cleanText)) {
														setFieldValue("EmailId", cleanText);
														setEmailAddress(cleanText);
													} else {
														setFieldValue("EmailId", "");
														setEmailAddress(cleanText);
													}
												}}
											/>
										</View>
										{touched.EmailId && <Text style={styles.formErrorText}>{errors.EmailId}</Text>}
									</View>
									<View style={[styles.ViewStyle]}>
										<Text
											{...elementProps("Report_ProblemObserve_Title")}
											style={[
												styles.userSettingsText,
												{
													fontFamily: APP_FONT_FAMILY,
													color: theme.colors.textPrimary,
												},
											]}
										>
											{Globalstrings.HowFrequentThisProblemIsObserved}
										</Text>
										<View
											style={{
												backgroundColor: theme.colors.card1,
												borderRadius: BORDER_RADUIS,
											}}
										>
											<View
												style={{
													color: "#fff",
													height: 50,
													fontFamily: APP_FONT_FAMILY,
													borderRadius: BORDER_RADUIS,
													flexDirection: "row",
													flex: 1,
													gap: 3,
													alignItems: "center",
													justifyContent: "space-evenly",
												}}
											>
												<TouchableOpacity
													{...elementProps("Report_Button2")}
													onPress={() => {
														setColorPicker(0);
													}}
												>
													<View
														{...elementProps("Report_Once_Button")}
														style={{
															backgroundColor: colorPicker == 0 ? theme.colors.primaryBrand : "transparent",
															padding: 10,
															borderRadius: BORDER_RADUIS,
														}}
													>
														<Text
															{...elementProps("Report_Once_Button_Text")}
															style={{
																color: colorPicker == 0 ? "white" : theme.colors.primaryBrand,
																fontFamily: APP_FONT_FAMILY,
																fontSize: rfFromPx(isTablet ? 14 : 13),
															}}
														>
															{Globalstrings.once}
														</Text>
													</View>
												</TouchableOpacity>
												<TouchableOpacity
													{...elementProps("Report_Button3")}
													onPress={() => {
														setColorPicker(1);
													}}
												>
													<View
														{...elementProps("Report_FewTimes_Button")}
														style={{
															backgroundColor: colorPicker == 1 ? theme.colors.primaryBrand : "transparent",

															padding: 10,
															borderRadius: BORDER_RADUIS,
														}}
													>
														<Text
															{...elementProps("Report_FewTimes_Button_Text")}
															style={{
																color: colorPicker == 1 ? "white" : theme.colors.primaryBrand,
																fontFamily: APP_FONT_FAMILY,
																fontSize: rfFromPx(isTablet ? 14 : 13),
															}}
														>
															{Globalstrings.fewtimes}
														</Text>
													</View>
												</TouchableOpacity>
												<TouchableOpacity
													{...elementProps("Report_Button4")}
													onPress={() => {
														setColorPicker(2);
													}}
												>
													<View
														{...elementProps("Report_MultTimes_Button")}
														style={{
															backgroundColor: colorPicker == 2 ? theme.colors.primaryBrand : "transparent",
															padding: 10,
															borderRadius: BORDER_RADUIS,
														}}
													>
														<Text
															{...elementProps("Report_MultTimes_Button_Text")}
															style={{
																color: colorPicker == 2 ? "white" : theme.colors.primaryBrand,
																fontFamily: APP_FONT_FAMILY,
																fontSize: rfFromPx(isTablet ? 14 : 13),
															}}
														>
															{Globalstrings.multipletimes}
														</Text>
													</View>
												</TouchableOpacity>
												<TouchableOpacity
													{...elementProps("Report_Button5")}
													onPress={() => {
														setColorPicker(3);
													}}
												>
													<View
														{...elementProps("Report_Always_Button")}
														style={{
															backgroundColor: colorPicker == 3 ? theme.colors.primaryBrand : "transparent",

															padding: 10,
															borderRadius: BORDER_RADUIS,
														}}
													>
														<Text
															{...elementProps("Report_Always_Button_Text")}
															style={{
																color: colorPicker == 3 ? "white" : theme.colors.primaryBrand,
																fontFamily: APP_FONT_FAMILY,
																fontSize: rfFromPx(isTablet ? 14 : 13),
															}}
														>
															{Globalstrings.always}
														</Text>
													</View>
												</TouchableOpacity>
											</View>
										</View>
									</View>
									<View
										{...elementProps("Report_IssueObserve_Sub_Title")}
										style={[styles.ViewStyle, {}]}
									>
										<Text
											{...elementProps("Report_IssueObserve_Date_Title")}
											style={[
												styles.userSettingsText,
												{
													color: theme.colors.textPrimary,
													fontFamily: APP_FONT_FAMILY,
												},
											]}
										>
											{Globalstrings.IssueObservedDateOptional}
										</Text>
										<View
											style={{
												backgroundColor: theme.colors.card1,
												height: 50,
												borderRadius: BORDER_RADUIS,
												flex: 1,
												justifyContent: "center",
											}}
										>
											<TouchableOpacity
												{...elementProps("Report_Button6")}
												onPress={() => setDatePickerVisibility(true)}
											>
												<Text
													{...elementProps("Report_IssueObserve_Date_Text")}
													style={{
														color:
															issueDate == Globalstrings.enteryourdate
																? "#848282db"
																: theme.colors.textPrimary,

														fontFamily: APP_FONT_FAMILY,
														borderRadius: BORDER_RADUIS,
														marginHorizontal: 20,
														fontSize: rfFromPx(isTablet ? 18 : 16),
													}}
												>
													{issueDate}
												</Text>
											</TouchableOpacity>
										</View>
										{/* {Platform.OS == 'ios' ? (
                       <> */}
										{/* {isDatePickerVisible && ( */}
										<View>
											<DateTimePickerModal
												isVisible={isDatePickerVisible}
												mode="date"
												date={new Date()}
												maximumDate={new Date()}
												// isDarkModeEnabled={false}
												accentColor={theme.colors.primaryBrand}
												textColor="#797979"
												disabledKeyboardNavigation={false}
												onConfirm={(e) => DateHandleConfirm(e, setFieldValue)}
												onCancel={DateHideDatePicker}
											/>
										</View>
										{/* )} */}
										{/* </>) : (
                         <>
                           {isDatePickerVisible && (
                           <DateTimePicker
                             value={new Date()}
                             mode={'date'}
                             is24Hour={false}
                             // display="clock"
                             onChange={(e)=>DateHandleConfirm(e.nativeEvent.timestamp, 'android')}
                           />
                         )}
                         </>
                         )} */}
									</View>
									<View style={[styles.ViewStyle, {}]}>
										<Text
											{...elementProps("Report_UploadScreenshot_Title")}
											style={[
												styles.userSettingsText,
												{
													color: theme.colors.textPrimary,
													fontFamily: APP_FONT_FAMILY,
												},
											]}
										>
											{Globalstrings.UploadScreenshotIfAnyOptional}
										</Text>
										<Text
											{...elementProps("Report_UploadScreenshot_Note")}
											style={{
												color: productTypeCheck() ? theme.colors.textPrimary : "#fff",
												fontFamily: APP_FONT_FAMILY,
												opacity: 0.5,
												fontSize: rfFromPx(isTablet ? 18 : 16),
											}}
										>
											{
												Globalstrings.NoteUsersAreLimitedToUploadingMaximumOfFiveImagesAndEachImageMustBeSize
											}
										</Text>
										<TouchableOpacity {...elementProps("Report_Button7")} onPress={() => imagePicking()}>
											<View
												style={{
													marginTop: "2%",
													backgroundColor: theme.colors.card1,
													paddingVertical: 10,
													borderRadius: BORDER_RADUIS,
													borderStyle: "dashed",
													borderColor: "teal",
													borderWidth: 1,
												}}
											>
												{imageSources.length ? (
													<View>
														<View
															style={{
																flexDirection: "row",
																flexWrap: "wrap",
																justifyContent: "space-around",
																gap: 15,
																paddingHorizontal: 20,
																paddingVertical: 5,
															}}
														>
															{/* {imageSources.map((ele) => {  */}
															{imageSources.map((ele, ind) => {
																const handleDelete = () => {
																	const updatedImages = imageSources.filter((_, index) => index !== ind);
																	setImageSources(updatedImages);
																};
																return (
																	<View key={ind}>
																		<View
																			style={{
																				position: "relative",
																				padding: 8,
																				borderRadius: BORDER_RADUIS,
																				// marginTop: 10,
																				// borderColor: "black",
																				// borderWidth: 1,
																				backgroundColor: theme.colors.primaryBrand,
																			}}
																		>
																			<Text {...elementProps(`UploadScreenShotName`)} style={{ color: "white" }}>
																				{" "}
																				{ele.path.split("/").pop()}
																			</Text>
																		</View>
																		<TouchableOpacity
																			{...elementProps(`UploadScreenShotCancelButton`)}
																			onPress={handleDelete}
																			style={{
																				position: "absolute",
																				right: -8,
																				top: "-35%",
																				alignItems: "center",
																				justifyContent: "center",
																				backgroundColor: "red",
																				borderRadius: 30 / 2,
																				height: 25,
																				width: 25,
																			}}
																		>
																			<Text
																				style={{
																					color: "white",
																					fontSize: rfFromPx(isTablet ? 14 : 12),
																					alignItems: "center",
																				}}
																			>
																				X
																			</Text>
																		</TouchableOpacity>
																	</View>
																);

																//   return (
																//    <View
																//     style={{
																//      backgroundColor: PRIMARY,
																//      padding: 10,
																//      borderRadius: 20,
																//      marginTop: 10,
																//     }}
																//    >
																//     <Text style={{ color: "white" }}> {ele.path.split("/").pop()}</Text>
																//    </View>
																//   );
																//  }
															})}
														</View>
														{imageSources.length < maximumImage && (
															<AntDesign
																name="plus"
																size={20}
																color={"white"}
																style={{
																	alignSelf: "center",
																	backgroundColor: theme.colors.primaryBrand,
																	paddingHorizontal: "20%",
																	paddingVertical: 5,
																	borderRadius: BORDER_RADUIS,
																	marginTop: "3%",
																}}
															/>
														)}
													</View>
												) : (
													<View style={{ alignSelf: "center" }}>
														<AntDesign
															{...elementProps("Report_UploadScreenshot_plus")}
															name="plus"
															size={20}
															color={theme.colors.textPrimary}
														/>
													</View>
												)}
											</View>
										</TouchableOpacity>
									</View>
									{PRODUCT_TYPE !== "5" ? (
										<View
											style={{
												alignSelf: "center",
												marginTop: "6%",
											}}
										>
											<TouchableOpacity
												onPress={handleSubmit}
												{...elementProps("Report_Submit_Button")}
												style={{
													height: 40,
													width: 120,
													backgroundColor: PRIMARY,
													justifyContent: "center",
													alignItems: "center",
													borderRadius: BORDER_RADUIS,
												}}
											>
												<Text
													{...elementProps("Report_Submit_ButtonText")}
													style={{
														color: "white",
														fontSize: rfFromPx(isTablet ? 18 : 16),
														fontFamily: APP_FONT_FAMILY,
													}}
												>
													{Globalstrings.submit}
												</Text>
											</TouchableOpacity>
										</View>
									) : (
										<View style={{ paddingTop: 30 }}>
											<ButtonComponent buttonName={"Submit"} onPress={handleSubmit} loader={false} />
										</View>
									)}
								</>
							)}
						</Formik>
					</View>
				</ScrollView>
			)}
		</SafeAreaView>
	);
};

export default Report;
