import React, { useMemo, useState } from "react";
import {
	View,
	Text,
	StyleSheet,
	TouchableOpacity,
	Image,
	Platform,
	UIManager,
	LayoutAnimation,
	PermissionsAndroid,
	Linking,
} from "react-native";
import { launchCamera, launchImageLibrary } from "react-native-image-picker";

import { useSelector } from "react-redux";
import { useResponsive } from "../../config/responsiveConvert";
import {
	FONT_FAMILY_BOLD,
	FONT_FAMILY_REGULAR,
	PRIMARY_COLOR,
	TEXT_FONT_SIZE,
	TITLE_FONT_SIZE,
} from "../../config/theme";
import DateOfBirthIcon from "../ProfileSvg/DateOfBirthIconSvg";
import GenderIconSvg from "../ProfileSvg/GenderIconSvg";
import DateOfBirthRightIcon from "../ProfileSvg/DateOfBirthRightIconSvg";
import { APP_CONFIG, elementProps } from "@packages/shared";
import { toastShow } from "../../Application_Configuration_Modules/screenComponents/All_toast";
import EditIcon from "../ProfileSvg/EditIconSvg";
import DownArrowSvg from "../HelpSupportSvg/DownArrowSvg";
import UpArrowSvg from "../HelpSupportSvg/UpArrowSvg";
import RadioButtonOnIcon from "../ProfileSvg/RadioButtonOnIconSvg";
import RadioButtonOffIcon from "../ProfileSvg/RadioButtonOffIconSvg";
import ButtonComponent from "../../components/btn_Component";
import DateTimePickerModal from "react-native-modal-datetime-picker";
import { Image as CompressorImage } from "react-native-compressor";
import RNFS from "react-native-fs";
import { getFirstLetter } from "../Config/Config";
import ProfileUpdateOption from "./ProfileUpdateOption";
import {
	cameraPermission,
	checkPermission,
} from "../../Application_Configuration_Modules/Pairing_Communication_Module/helper/permission";
import { MOBILE_SCREEN_PADDING, TAB_SCREEN_PADDING } from "../../utils/Utils";
if (Platform.OS === "android") UIManager.setLayoutAnimationEnabledExperimental(true);

const EditableProfile = ({ onClose, profileUpdateFunc, theme }) => {
	const profileInfo = useSelector((state) => state.user_state.profileInfo);
	console.error("Profile info from state:", profileInfo);

	const [profileImage, setProfileImage] = useState(
		profileInfo?.profile_img
			? APP_CONFIG.BASEURL + `users/download-image?file_name=` + profileInfo?.profile_img
			: null,
	);
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();
	const [dob, setDob] = useState(profileInfo?.dob || "");
	const [showDatePicker, setShowDatePicker] = useState(false);
	const [genderExpanded, setGenderExpanded] = useState(false);
	const [gender, setGender] = useState(profileInfo?.gender || "Gender");
	const [isModalVisible, setModalVisible] = useState(false);
	const SIZE = wpFromPx(isTablet ? 181 : 135);

	const requestCameraPermission = async () => {
		if (Platform.OS === "android") {
			const alreadyGranted = await PermissionsAndroid.check(
				PermissionsAndroid.PERMISSIONS.CAMERA,
			);
			if (alreadyGranted) return true;

			const result = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.CAMERA, {
				title: "Camera Permission",
				message: "App needs access to your camera",
				buttonNegative: "Cancel",
				buttonPositive: "OK",
			});

			if (result === PermissionsAndroid.RESULTS.GRANTED) {
				return true;
			} else if (result === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) {
				// Guide user to settings
				toastShow("Camera permission permanently denied. Please enable it in settings.");
				Linking.openSettings(); // ← redirects user to app settings
			} else {
				toastShow("Camera permission is required.");
			}

			return false;
		}

		return true; // iOS: handled via Info.plist
	};
	const openImagePicker = async (source = "gallery") => {
		const options = {
			mediaType: "photo",
			includeBase64: false,
		};
		let result;
		if (source === "camera") {
			let camera_permission = await cameraPermission();
			if (camera_permission) {
				result = await launchCamera(options);
			}
		} else {
			let gallery_permission = await checkPermission();
			if (gallery_permission) {
				result = await launchImageLibrary(options);
			}
		}
		setModalVisible(false);

		const maxSize = 2 * 1024 * 1024; // 2MB

		if (result?.assets?.[0]) {
			const { uri } = result.assets[0];

			try {
				const compressedUri = await CompressorImage.compress(uri, {
					maxSize: 2, // MB
					quality: 0.8,
				});

				const fileStat = await RNFS.stat(compressedUri);
				const fileSize = fileStat.size;

				if (fileSize <= maxSize) {
					setProfileImage(compressedUri);
				} else {
					toastShow("Image is still larger than 2 MB after compression.");
				}
			} catch (error) {
				toastShow("Something went wrong while compressing the image.", "error");
			}
		}
	};
	const showImageSourceOptions = () => {
		setModalVisible(true);
	};

	const onDateChange = async (selectedDate) => {
		setShowDatePicker(false);
		if (selectedDate) {
			//  const formatted = selectedDate.toISOString().split("T")[0];
			const formatted = await epoch_To_Date_Conversion(selectedDate);
			setDob(formatted);
		}
	};

	const toggleGenderAccordion = () => {
		LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
		setGenderExpanded(!genderExpanded);
	};
	const isModified = useMemo(() => {
		const isDobChanged = dob && dob !== profileInfo?.dob;
		const isGenderChanged = gender && gender !== profileInfo?.gender && gender !== "Gender";
		const isImageChanged =
			//  profileImage &&
			profileImage !==
			(profileInfo?.profile_img
				? APP_CONFIG.BASEURL + `users/download-image?file_name=` + profileInfo?.profile_img
				: null);
		return isDobChanged || isGenderChanged || isImageChanged;
	}, [dob, gender, profileImage]);
	const genders = ["Male", "Female", "Other"];

	const submitFunc = async () => {
		const payload = {};

		if (dob && dob != profileInfo?.dob) {
			payload.dob = dob;
		}

		if (gender && gender != profileInfo?.gender && gender != "Gender") {
			payload.gender = gender;
		}

		if (
			//  profileImage &&
			profileImage !=
			(profileInfo?.profile_img
				? APP_CONFIG.BASEURL + `users/download-image?file_name=` + profileInfo?.profile_img
				: null)
		) {
			payload.profileImage = profileImage;
		}

		// Only call update if there's something to send
		if (Object.keys(payload).length > 0) {
			profileUpdateFunc(payload);
		} else {
			toastShow("You haven't made any changes to update.");
		}
	};
	const epoch_To_Date_Conversion = async (data) => {
		const timestamp = "2023-08-07T00:00:00.000Z";

		// Create a new Date object from the timestamp
		const dateEpoch = new Date(data);

		// Format it to the desired format YYYY-DD-MM
		const formattedDate = `${dateEpoch.getFullYear()}-${String(
			dateEpoch.getMonth() + 1,
		).padStart(2, "0")}-${String(dateEpoch.getDate()).padStart(2, "0")}`;
		return formattedDate;
	};

	const styles = StyleSheet.create({
		container: {
			flex: 1,
			width: "100%",
			alignSelf: "center",
			justifyContent: "space-between",
			paddingHorizontal: isTablet ? TAB_SCREEN_PADDING : wpFromPx(MOBILE_SCREEN_PADDING),
		},
		headerContainer: {
			flexDirection: "row",
			justifyContent: "space-between",
			alignItems: "center",
			paddingVertical: hpFromPx(40),
		},
		headerText: {
			fontFamily: FONT_FAMILY_BOLD,
			fontSize: rfFromPx(TITLE_FONT_SIZE),
			lineHeight: 28, // 100% of fontSize (28px)
			letterSpacing: 0, // 0% letter spacing
			textAlign: "center",
		},
		title: {
			fontSize: rfFromPx(TEXT_FONT_SIZE),
			textAlign: "center",
			marginVertical: hpFromPx(12),
			fontFamily: FONT_FAMILY_BOLD,
		},
		imageWrapper: {
			alignSelf: "center",
			marginBottom: hpFromPx(16),
		},
		image: {
			height: SIZE,
			width: SIZE,
			borderRadius: 100,
		},
		imagePlaceholder: {
			height: SIZE,
			width: SIZE,
			borderRadius: 100,
			alignItems: "center",
			justifyContent: "center",
		},
		editIcon: {
			position: "absolute",
			bottom: 0,
			right: 0,
			backgroundColor: "#555",
			borderRadius: 100,
			padding: wpFromPx(isTablet ? 11 : 9),
		},
		formCard: {
			borderRadius: 10,
			marginTop: hpFromPx(25),
			gap: hpFromPx(2),
		},
		input: {
			borderTopEndRadius: 10,
			borderTopStartRadius: 10,
			borderColor: "#ddd",
			borderRadius: 10,
			flexDirection: "row",
			justifyContent: "space-between",
			alignItems: "center",
			backgroundColor: "white",
			paddingVertical: hpFromPx(isTablet ? 24 : 19),
			paddingHorizontal: wpFromPx(24),
		},
		radioItem: {
			flexDirection: "row",
			alignItems: "center",
			paddingVertical: hpFromPx(isTablet ? 24 : 19),
			paddingHorizontal: wpFromPx(24),
			backgroundColor: "white",
			borderRadius: 10,
			borderBottomWidth: hpFromPx(isTablet ? 1.5 : 1),
			borderBottomColor: "#F2F2F2",
		},
		radioLabel: {
			marginLeft: hpFromPx(20),
			fontSize: rfFromPx(isTablet ? 18 : 14),
		},

		leftIcon: {
			marginRight: wpFromPx(10),
		},
		rightIcon: {
			marginLeft: "auto",
		},
		inputText: {
			color: "#000",
			marginLeft: wpFromPx(20),
			fontSize: rfFromPx(isTablet ? 18 : 14),
			fontFamily: FONT_FAMILY_REGULAR,
		},
	});

	return (
		<View
			{...elementProps("EditableProfile_Container")}
			style={[
				styles.container,
				{
					backgroundColor: theme.colors.background,
				},
			]}
		>
			<View>
				<TouchableOpacity
					{...elementProps("EditableProfile_ImageButton")}
					onPress={showImageSourceOptions}
					style={styles.imageWrapper}
				>
					{profileImage != null ? (
						<View
							style={{
								height: hpFromPx(isTablet ? 181 : 135),
								width: wpFromPx(isTablet ? 181 : 135),
							}}
						>
							<Image
								source={{ uri: profileImage }}
								resizeMethod="resize"
								resizeMode="cover"
								style={[styles.image, { backgroundColor: theme.colors.primaryBrand }]}
							/>
						</View>
					) : (
						// <FastImage

						<View
							style={[
								styles.imagePlaceholder,
								{
									backgroundColor: theme.colors.primaryBrand,
								},
							]}
						>
							<Text
								style={{
									fontFamily: FONT_FAMILY_BOLD,
									color: theme.colors.textButton,
									fontSize: rfFromPx(isTablet ? 60 : 40),
								}}
							>
								{getFirstLetter(profileInfo?.username || "User Name")}
							</Text>
						</View>
					)}
					<View
						style={[
							styles.editIcon,
							{
								backgroundColor: theme.colors.card1,
							},
						]}
					>
						<EditIcon />
					</View>
				</TouchableOpacity>
				<View style={styles.formCard}>
					{/* DOB Field */}

					<TouchableOpacity
						{...elementProps("EditableProfile_DobButton")}
						onPress={() => setShowDatePicker(true)}
						style={[
							styles.input,
							{
								backgroundColor: theme.colors.card1,
							},
						]}
					>
						<View style={styles.leftIcon}>
							<DateOfBirthIcon />
						</View>

						<Text
							style={[
								styles.inputText,
								{
									color: theme.colors.textPrimary,
								},
							]}
						>
							{dob || "DOB"}
						</Text>
						<View style={styles.rightIcon}>
							<DateOfBirthRightIcon />
						</View>
					</TouchableOpacity>
					{showDatePicker && (
						<View>
							<DateTimePickerModal
								isVisible={showDatePicker}
								mode="date"
								// date={dob}
								date={dob ? new Date(dob) : new Date()}
								// maximumDate={new Date()}
								maximumDate={new Date(new Date().setFullYear(new Date().getFullYear() - 13))}
								// isDarkModeEnabled={false}
								disabledKeyboardNavigation={false}
								onConfirm={(e) => {
									onDateChange(e);
								}}
								accentColor={PRIMARY_COLOR}
								textColor="#797979"
								onCancel={() => {
									setShowDatePicker(false);
								}}
							/>
						</View>
					)}

					{/* Gender Field */}
					<View
						style={{
							//  backgroundColor: "white",
							borderRadius: 10,
							borderBottomStartRadius: 10,
							borderBottomEndRadius: 10,
							backgroundColor: theme.colors.card1,
						}}
					>
						<TouchableOpacity
							{...elementProps("EditableProfile_GenderButton")}
							onPress={toggleGenderAccordion}
							style={[
								styles.input,
								{
									borderBottomStartRadius: 10,
									borderBottomEndRadius: 10,
									backgroundColor: theme.colors.card1,
								},
							]}
						>
							<View style={styles.leftIcon}>
								<GenderIconSvg />
							</View>
							<Text
								style={[
									styles.inputText,
									{
										color: theme.colors.textPrimary,
									},
								]}
							>
								{gender || "Gender"}
							</Text>

							<View style={styles.rightIcon}>
								{genderExpanded ? <UpArrowSvg /> : <DownArrowSvg />}
							</View>
						</TouchableOpacity>

						{genderExpanded &&
							genders.map((item) => (
								<TouchableOpacity
									{...elementProps("EditProfile_Button3")}
									key={item}
									style={[
										styles.radioItem,
										{
											backgroundColor: theme.colors.card1,
										},
									]}
									onPress={() => {
										setGender(item);
										setGenderExpanded(false);
									}}
								>
									<View>{gender === item ? <RadioButtonOnIcon /> : <RadioButtonOffIcon />}</View>

									<Text
										style={[
											styles.radioLabel,
											{
												color: theme.colors.textPrimary,
											},
										]}
									>
										{item}
									</Text>
								</TouchableOpacity>
							))}
					</View>
				</View>
			</View>

			{/* Save Button */}
			<View
				style={{
					paddingBottom: hpFromPx(30),
				}}
			>
				<ButtonComponent
					buttonName={"Save"}
					onPress={submitFunc}
					loader={false}
					disabled={!isModified}
				/>
			</View>
			<ProfileUpdateOption
				isModalVisible={isModalVisible}
				profileImage={profileImage}
				onClose={() => {
					setModalVisible(false);
				}}
				onRemove={() => {
					setProfileImage(null);
					setModalVisible(false);
				}}
				onCamera={openImagePicker}
			/>
		</View>
	);
};

export default EditableProfile;
