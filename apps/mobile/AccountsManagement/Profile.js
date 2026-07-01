import React, { useCallback, useEffect, useState } from "react";
import {
	View,
	Text,
	StyleSheet,
	TouchableOpacity,
	ScrollView,
	Image,
	Modal,
	BackHandler,
} from "react-native";

import {
	widthPercentageToDP as wp,
	heightPercentageToDP as hp,
} from "react-native-responsive-screen";
import { useDispatch, useSelector } from "react-redux";
import { useResponsive } from "../config/responsiveConvert";
import { FONT_FAMILY_BOLD, FONT_FAMILY_REGULAR, TEXT_FONT_SIZE } from "../config/theme";
import RightArrowSvg from "./RightArrowSvg";
import UserNameIcon from "./ProfileSvg/UserNameIconSvg";
import DateOfBirthIcon from "./ProfileSvg/DateOfBirthIconSvg";
import GenderIconSvg from "./ProfileSvg/GenderIconSvg";
import ChangePasswordIconSvg from "./ProfileSvg/ChangePasswordIconSvg";
import DeleteAccountIcon from "./ProfileSvg/DeleteAccountIconSvg";
import EditIcon from "./ProfileSvg/EditIconSvg";
import Alert from "./Components/Alert";
import ChangePasswordModal from "./Components/ChangePasswordModel";
import EditableProfile from "./Components/EditProfile";
import { SUB_URL } from "../constants";
import {
	APP_CONFIG,
	clearProfileInfo,
	API_CONFIG,
	apiService,
	removeUserToken,
	setProfileInfo,
	elementProps,
	capitalizeFirstLetter,
	DialogService,
	useUserSetting,
} from "@packages/shared";
import {
	toastShow,
	toastShowONOFF,
} from "../Application_Configuration_Modules/screenComponents/All_toast";
import Globalstrings from "../Application_Configuration_Modules/Localisation/Localisation";
import FastImage from "react-native-fast-image";

import BackIcon_Component from "./Components/back_icon";
import { getFirstLetter } from "./Config/Config";

import Entypo from "react-native-vector-icons/Entypo";
import Ionicons from "react-native-vector-icons/Ionicons";

import { useTheme } from "@innomate/theme";
import HeaderComponent from "../components/header_component";
import { MOBILE_SCREEN_PADDING } from "../utils/Utils";

const ProfileScreen = ({ navigation }) => {
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();
	const { handleLogoutConfirm } = useUserSetting();
	const [showAlert, setShowAlert] = useState(false);
	const [isModalVisible, setModalVisible] = useState(false);
	const [profileEdit, setProfileEdit] = useState(false);
	const profileInfo = useSelector((state) => state.user_state.profileInfo);
	const [showFullImage, setShowFullImage] = useState(false);
	const reducerDispatch = useDispatch();
	const { theme } = useTheme();

	const handleDisconnect = async () => {
		var payload = {
			url: SUB_URL.ACCOUNT_DELETE,
			//    data: {
			//     old_password: data?.currentPassword,
			//     new_password: data?.confirmPassword,
			//    },
			method: "delete",
		};
		try {
			const response = await apiService(payload);

			if (response?.status >= 200 && response?.status <= 299) {
				//    reducerDispatch(profileInfoAction(response.data.user));
				if (response?.status == 210) {
					DialogService.show({
						model: 3,
						title: Globalstrings.AccountDelete,
						desc:
							response?.data == "Please remove hierarchy before deletion "
								? Globalstrings.BeforeDeleteYourAccount
								: "Please remove all associated hierarchy before deleting your account.",
						but2Text: Globalstrings.ok,
						but2Func: async () => {},
					});
				} else {
					handleLogoutConfirm();
				}
			}
		} catch (error) {
			saveConsole("Error in handleDisconnect", error);
		} finally {
			setShowAlert(false);
		}
	};

	const passwordChangeFunc = async (data) => {
		var payload = {
			url: SUB_URL.CHANGE_PASSWORD,
			data: {
				old_password: data?.currentPassword,
				new_password: data?.confirmPassword,
			},
			method: "patch",
		};

		const response = await apiService(payload);

		if (response?.status >= 200 && response?.status <= 299) {
			toastShowONOFF(response?.data?.message, () => {
				setModalVisible(false);
			});
			return true;
			// reducerDispatch(profileInfoAction(response.data.user));
		}

		return false;
	};

	//  const profileUpdateFunc = async (key) => {

	//   const formData = new FormData();
	//   formData.append("dob", key.dob);
	//   formData.append("gender", key.gender);
	//   formData.append("profile_img", {
	//    uri: key.profileImage,
	//    type: "image/jpeg", // or "image/png", depending on the file
	//    name: "profile.jpg",
	//   });
	//   const payload = {
	//    headers: API_CONFIG.MULTIPART_FORM,
	//    url: SUB_URL.USER_INFO_UPDATE,
	//    data: formData,
	//    method: "put",
	//   };
	//   await userInfoUpdateApi(payload, key);
	//  };

	const profileUpdateFunc = async (key) => {
		const formData = new FormData();

		if (key?.dob) {
			formData.append("dob", key.dob);
		}

		if (key?.gender) {
			formData.append("gender", key.gender);
		}

		if (key?.profileImage) {
			formData.append("profile_img", {
				uri: key.profileImage,
				type: "image/jpeg", // or adjust dynamically
				name: "profile.jpg",
			});
		}
		if (key?.profileImage == null) {
			formData.append("profile_img", key?.profileImage);
		}

		const payload = {
			headers: API_CONFIG.MULTIPART_FORM,
			url: SUB_URL.USER_INFO_UPDATE,
			data: formData,
			method: "put",
		};

		// only send if there's data to update
		if (formData._parts.length > 0) {
			await userInfoUpdateApi(payload, key);
		} else {
			toastShow("No valid fields to update.", "info");
		}
	};

	const userInfoUpdateApi = async (data, value) => {
		const response = await apiService(data);

		if (response?.status >= 200 && response?.status <= 299) {
			reducerDispatch(setProfileInfo(response.data.data));
			setProfileEdit(false);
			toastShow(response?.data?.message);
		}
	};
	const backAction = () => {
		var profileState;
		var ProfilePicState;
		setProfileEdit((preState) => {
			profileState = preState;
		});
		setShowFullImage((preState) => {
			ProfilePicState = preState;
		});

		if (ProfilePicState) {
			setShowFullImage(false);
		} else if (profileState) {
			setProfileEdit(false);
		} else {
			navigation.pop();
		}

		return true;
	};

	useEffect(() => {
		const backHandler = BackHandler.addEventListener("hardwareBackPress", backAction);
		return () => {
			backHandler.remove();
		};
	}, []);

	useEffect(() => {
		navigation.setOptions({
			gestureEnabled: !profileEdit && !showFullImage,
		});
	}, [profileEdit, showFullImage, navigation]);

	const avatarSize = wpFromPx(isTablet ? 135 : 135);

	const styles = StyleSheet.create({
		container: {
			flex: 1,
			width: "100%",
			alignSelf: "center",
			padding: MOBILE_SCREEN_PADDING,
			// backgroundColor: "red",
			// paddingHorizontal: wpFromPx(20),
		},
		headerContainer: {
			flexDirection: "row",
			justifyContent: "space-between",
			alignItems: "center",
			paddingVertical: hpFromPx(40),
		},
		headerText: {
			fontFamily: FONT_FAMILY_BOLD,
			fontSize: rfFromPx(TEXT_FONT_SIZE),
			lineHeight: 28, // 100% of fontSize (28px)
			letterSpacing: 0, // 0% letter spacing
			textAlign: "center",
		},
		profileContainer: {
			alignItems: "center",
			//   marginVertical: hpFromPx(1),
		},

		profileAvatar: {
			height: avatarSize,
			width: avatarSize,
			// backgroundColor: "rgba(121, 121, 121, 1)",
			// borderRadius: 10,
			// justifyContent: "center",
			// alignItems: "center",
			borderRadius: avatarSize / 2,
			overflow: "hidden",
		},
		avatarWrapper: {
			position: "relative",
		},

		avatar: {
			width: wp("25%"),
			height: wp("25%"),
			borderRadius: 10,
			backgroundColor: "#ccc",
		},
		editAvatar: {
			position: "absolute",
			bottom: 0,
			right: 0,
			backgroundColor: "#555",
			padding: wp("1.5%"),
			borderRadius: 20,
		},
		editText: {
			flexDirection: "row",
			alignItems: "center",
			justifyContent: "flex-end",
			//   rowGap: wpFromPx(10),
			// gap: 10,
			// paddingBottom: hpFromPx(10),
			//   width: "30%",
			//   backgroundColor: "red",
		},
		editLabel: {
			color: "#797979",
			fontSize: rfFromPx(isTablet ? 18 : 14),
			fontFamily: FONT_FAMILY_REGULAR,
			paddingLeft: wpFromPx(6),
			// fontWeight: "500",
		},

		containerCard: {
			gap: hpFromPx(2),
			// overflow: "hidden",
		},
		item: {
			flexDirection: "row",
			alignItems: "center",
			paddingVertical: hpFromPx(isTablet ? 24 : 19),
			paddingHorizontal: wpFromPx(24),
			justifyContent: "space-between",
			// borderRadius: 3,
			// backgroundColor: "#fff",
		},
		left: {
			flexDirection: "row",
			alignItems: "center",
		},
		label: {
			marginLeft: wpFromPx(26),
			fontSize: rfFromPx(isTablet ? 18 : 14),
			//   fontSize: 16,
			// color: "rgba(50, 50, 50, 1)",
			// fontWeight: "500",
			fontFamily: FONT_FAMILY_REGULAR,
		},

		lastItem: {
			borderBottomLeftRadius: 10,
			borderBottomRightRadius: 10,
		},
		firstItem: {
			borderTopStartRadius: 10,
			borderTopEndRadius: 10,
		},
		modalContainer: {
			flex: 1,
			width: "100%",
			backgroundColor: "#000",
			justifyContent: "center",
			alignItems: "center",
		},
		fullscreenImage: {
			width: "80%",
			height: "80%",
		},
		menuScrollContent: {
			paddingBottom: hpFromPx(2),
		},
	});

	return (
		<View
			{...elementProps("Profile_Screen_Container")}
			style={{
				flex: 1,
				backgroundColor: theme.colors.background,
			}}
		>
			{/* <BackIcon_Component
				title={"Profile"}
				onPressFunc={() => {
					if (showFullImage) {
						setShowFullImage(false);
					} else if (profileEdit) {
						setProfileEdit(false);
					} else {
						navigation.pop();
					}
				}}
				theme={theme}
				{...elementProps("Profile_BackButton")}
			/> */}
			<HeaderComponent
				onBackPress={() => {
					if (showFullImage) {
						setShowFullImage(false);
					} else if (profileEdit) {
						setProfileEdit(false);
					} else {
						navigation.pop();
					}
				}}
				title={"Profile"}
				theme={theme}
				{...elementProps("Profile_Header")}
			/>
			{profileEdit ? (
				<EditableProfile
					profileUpdateFunc={profileUpdateFunc}
					profileInfo={profileInfo}
					onClose={() => {
						setProfileEdit(false);
					}}
					theme={theme}
					{...elementProps("Profile_EditModal")}
				/>
			) : (
				<>
					{showFullImage ? (
						// <Modal visible={showFullImage} transparent={true}>
						<View
							{...elementProps("Profile_FullscreenImage_Container")}
							style={[styles.modalContainer, { backgroundColor: theme.colors.background }]}
						>
							<View
								style={{
									height: "100%",
									width: "100%",
									justifyContent: "center",
									alignItems: "center",
									//  height: hpFromPx(115),
									//  width: wpFromPx(115),
								}}
								{...elementProps("Profile_FullscreenImage_Wrapper")}
							>
								<Image
									source={{
										uri:
											APP_CONFIG.BASEURL + `users/download-image?file_name=` + profileInfo?.profile_img,
									}}
									resizeMode="contain"
									resizeMethod="resize"
									style={styles.fullscreenImage}
									{...elementProps("Profile_FullImage_Display")}
								/>
							</View>
						</View>
					) : (
						// </Modal>
						<>
							<View style={[styles.container]} {...elementProps("Profile_MainContainer")}>
								<ScrollView
									showsVerticalScrollIndicator={false}
									contentContainerStyle={styles.menuScrollContent}
									{...elementProps("ProfileScreen_ScrollView")}
								>
									<View style={styles.profileContainer} {...elementProps("Profile_AvatarContainer")}>
										<View style={styles.avatarWrapper} {...elementProps("Profile_AvatarWrapper")}>
											{/* <View style={styles.avatar} /> */}

											{profileInfo?.profile_img != null ? (
												<View
													style={[styles.profileAvatar]}
													{...elementProps("Profile_AvatarImageWrapper")}
												>
													<TouchableOpacity
														style={{
															width: "100%",
															height: "100%",
															borderRadius: avatarSize / 2,
														}}
														onPress={() => setShowFullImage(true)}
														{...elementProps("Profile_AvatarImageTouchable")}
													>
														<Image
															//   key={idx}
															source={{
																uri:
																	APP_CONFIG.BASEURL +
																	`users/download-image?file_name=` +
																	profileInfo?.profile_img,
															}}
															resizeMethod="resize"
															//  resizeMode="stretch"
															resizeMode="cover"
															style={{
																width: "100%",
																height: "100%",
																borderRadius: avatarSize / 2,
															}}
															{...elementProps("Profile_AvatarImage")}
														/>
													</TouchableOpacity>
												</View>
											) : (
												<View
													{...elementProps("Profile_AvatarPlaceholderWrapper")}
													style={[
														styles.profileAvatar,
														{
															alignItems: "center",
															justifyContent: "center",
															// borderRadius: 100,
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
														{...elementProps("Profile_AvatarPlaceholderText")}
													>
														{getFirstLetter(profileInfo?.username || "User Name")}
													</Text>
												</View>
											)}
										</View>
										<View
											style={{
												paddingVertical: hpFromPx(isTablet ? 20 : 4),
												width: "100%",
											}}
											{...elementProps("Profile_EditButtonWrapper")}
										>
											<TouchableOpacity
												style={styles.editText}
												onPress={() => {
													setProfileEdit(true);
												}}
												{...elementProps("Profile_EditButton")}
											>
												<EditIcon
													{...elementProps("Profile_EditIcon")}
													color={theme.colors.textSecondary}
												/>
												<Text
													style={[styles.editLabel, { color: theme.colors.textSecondary }]}
													{...elementProps("Profile_EditButtonText")}
												>
													Edit
												</Text>
											</TouchableOpacity>
										</View>
									</View>

									<View style={styles.containerCard} {...elementProps("Profile_CardsContainer")}>
										<View
											style={{
												backgroundColor: theme.colors.card1, // Use theme color for background
												borderRadius: 10,
												padding: hpFromPx(isTablet ? 20 : 14),
												// padding: wpFromPx(20),
												// marginBottom: hpFromPx(2),
											}}
										>
											<Text
												style={{
													color: theme.colors.textPrimary,
													fontSize: rfFromPx(isTablet ? 20 : 16),
													fontWeight: "500",
												}}
												{...elementProps("Profile_PersonalInformationHeader")}
											>
												Personal Information
											</Text>

											<View
												style={[styles.item, styles.firstItem]}
												{...elementProps("Profile_UserNameCard")}
											>
												<View style={styles.left} {...elementProps("Profile_UserNameCard_Left")}>
													{/* {item.icon} */}
													<UserNameIcon {...elementProps("Profile_UsernameIcon")} />
													<Text
														style={[
															styles.label,
															{
																color: theme.colors.textPrimary,
																// textTransform: "capitalize",
															},
														]}
														{...elementProps("Profile_UserNameText")}
													>
														{capitalizeFirstLetter(profileInfo?.username) || "User"}
													</Text>
												</View>
											</View>
											<View
												style={[
													styles.item,
													{
														borderBottomWidth: 1,
														borderBottomColor: theme.colors.divider1,
														borderTopWidth: 1,
														borderTopColor: theme.colors.divider1,
													},
												]}
												{...elementProps("Profile_DOBCard")}
											>
												<View
													style={[
														styles.left,
														{
															justifyContent: "space-between",
															//  flexDirection: "row",
															//  backgroundColor: "red",
															width: "100%",
														},
													]}
													{...elementProps("Profile_DOBCard_Left")}
												>
													{/* {item.icon} */}
													<View
														style={{
															flexDirection: "row",
															alignItems: "center",
														}}
														{...elementProps("Profile_DOBLabelWrapper")}
													>
														<DateOfBirthIcon {...elementProps("Profile_DOBIcon")} />
														<Text
															{...elementProps("Profile_DOBLabel")}
															style={[
																styles.label,
																{
																	color: theme.colors.textPrimary,
																},
															]}
														>
															{"DOB"}
														</Text>
													</View>

													<Text
														{...elementProps("Profile_DOBValue")}
														style={[
															styles.label,
															{
																color: theme.colors.textPrimary,
															},
														]}
													>
														{profileInfo?.dob || ""}
													</Text>
												</View>
											</View>
											<View
												style={[
													styles.item,
													// {
													// 	backgroundColor: app_theme.profileBoxColor,
													// },
												]}
												{...elementProps("Profile_GenderCard")}
											>
												<View
													style={[
														styles.left,
														{
															justifyContent: "space-between",
															//  flexDirection: "row",
															//  backgroundColor: "red",
															width: "100%",
														},
													]}
													{...elementProps("Profile_GenderCard_Left")}
												>
													{/* {item.icon} */}
													<View
														style={{
															flexDirection: "row",
															alignItems: "center",
														}}
														{...elementProps("Profile_GenderLabelWrapper")}
													>
														<GenderIconSvg {...elementProps("Profile_GenderIcon")} />
														<Text
															{...elementProps("Profile_GenderLabel")}
															style={[
																styles.label,
																{
																	color: theme.colors.textPrimary,
																},
															]}
														>
															{"Gender"}
														</Text>
													</View>
													<Text
														{...elementProps("Profile_GenderValue")}
														style={[
															styles.label,
															{
																color: theme.colors.textPrimary,
															},
														]}
													>
														{profileInfo?.gender || ""}
													</Text>
												</View>
											</View>
										</View>
										<View
											style={{
												backgroundColor: theme.colors.card1, // Use theme color for background
												borderRadius: 10,
												padding: hpFromPx(isTablet ? 20 : 14),
												marginTop: hpFromPx(12),
												// padding: wpFromPx(20),
												// marginBottom: hpFromPx(2),
											}}
										>
											<Text
												{...elementProps("Profile_SecurityAndSettingsHeader")}
												style={{
													color: theme.colors.textPrimary,
													fontSize: rfFromPx(isTablet ? 20 : 16),
													fontWeight: "500",
												}}
											>
												Security & Settings
											</Text>

											<TouchableOpacity
												style={[
													styles.item,
													// {
													// 	// paddingVertical: hpFromPx(20),
													// 	backgroundColor: app_theme.profileBoxColor,
													// },
												]}
												onPress={() => {
													navigation.navigate("activesession");
												}}
												{...elementProps("Profile_ChangePasswordButtonWrapper")}
											>
												<View style={styles.left} {...elementProps("Profile_ChangePasswordLeft")}>
													{/* {item.icon} */}
													<Entypo
														name="mobile"
														size={rfFromPx(isTablet ? 22 : 20)}
														color={theme.colors.textPrimary}
														{...elementProps("Profile_ChangePasswordIcon")}
													/>
													<Text
														{...elementProps("Profile_ChangePasswordText")}
														style={[
															styles.label,
															{
																color: theme.colors.textPrimary,
															},
														]}
													>
														{"Active Sessions"}
													</Text>
												</View>
												<RightArrowSvg {...elementProps("Profile_RightArrowIcon_ChangePassword")} />
											</TouchableOpacity>
											<TouchableOpacity
												style={[
													styles.item,

													{
														borderBottomWidth: 1,
														borderBottomColor: theme.colors.divider1,
														borderTopWidth: 1,
														borderTopColor: theme.colors.divider1,
													},
												]}
												onPress={() => {
													navigation.navigate("ContactInformation");
												}}
												{...elementProps("Profile_ChangePasswordButtonWrapper")}
											>
												<View style={styles.left} {...elementProps("Profile_ChangePasswordLeft")}>
													{/* {item.icon} */}
													<Ionicons
														name="call-outline"
														color={theme.colors.textPrimary}
														size={rfFromPx(isTablet ? 22 : 20)}
														{...elementProps("Profile_ChangePasswordIcon")}
													/>
													<Text
														{...elementProps("Profile_ChangePasswordText")}
														style={[
															styles.label,
															{
																color: theme.colors.textPrimary,
															},
														]}
													>
														{"Contact Information"}
													</Text>
												</View>
												<RightArrowSvg {...elementProps("Profile_RightArrowIcon_ChangePassword")} />
											</TouchableOpacity>
											<TouchableOpacity
												style={[
													styles.item,
													// {
													// 	// paddingVertical: hpFromPx(20),
													// 	backgroundColor: app_theme.profileBoxColor,
													// },
												]}
												onPress={() => {
													setModalVisible(true);
												}}
												{...elementProps("Profile_ChangePasswordButtonWrapper")}
											>
												<View style={styles.left} {...elementProps("Profile_ChangePasswordLeft")}>
													{/* {item.icon} */}
													<ChangePasswordIconSvg {...elementProps("Profile_ChangePasswordIcon")} />
													<Text
														{...elementProps("Profile_ChangePasswordText")}
														style={[
															styles.label,
															{
																color: theme.colors.textPrimary,
															},
														]}
													>
														{"Change password"}
													</Text>
												</View>
												<RightArrowSvg {...elementProps("Profile_RightArrowIcon_ChangePassword")} />
											</TouchableOpacity>
										</View>
										<TouchableOpacity
											style={[
												styles.item,
												// styles.lastItem,
												{
													backgroundColor: theme.colors.card1,
													marginTop: hpFromPx(12),
													borderRadius: 10,
												},
											]}
											onPress={() => {
												setShowAlert(true);
											}}
											{...elementProps("Profile_DeleteAccountButtonWrapper")}
										>
											<View
												style={[styles.left, { paddingHorizontal: wpFromPx(12) }]}
												{...elementProps("Profile_DeleteAccountLeft")}
											>
												{/* {item.icon} */}
												<DeleteAccountIcon
													{...elementProps("Profile_DeleteAccountIcon")}
													color={theme.colors.red}
												/>
												<Text
													{...elementProps("Profile_DeleteAccountText")}
													style={[
														styles.label,
														{
															color: theme.colors.red,
														},
													]}
												>
													{"Delete account"}
												</Text>
											</View>
											{/* <RightArrowSvg /> */}
										</TouchableOpacity>
										{/* ))} */}
									</View>
									<Alert
										visible={showAlert}
										onClose={() => setShowAlert(false)}
										title={"Confirm Account Deletion"}
										message={"Are you sure you want to delete your account?"}
										description={
											"This action is permanent and cannot be undone. All your data, saved content, and preferences will be permanently removed."
										}
										primaryButtonTitle={"Confirm Delete"}
										// primaryButtonIcon={require("../../assets/icons/dark/disconnect.png")}
										primaryButtonIcon={null}
										onPrimaryPress={handleDisconnect}
										secondaryButtonTitle={"Cancel"}
										buttonType="active"
										{...elementProps("Profile_DeleteAccountAlert")}
									/>
									<ChangePasswordModal
										isVisible={isModalVisible}
										submitButtonFuc={passwordChangeFunc}
										onClose={() => {
											setModalVisible(false);
										}}
										{...elementProps("Profile_ChangePasswordModal")}
									/>
								</ScrollView>
							</View>
						</>
					)}
				</>
			)}
		</View>
	);
};

export default ProfileScreen;
