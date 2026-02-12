import {
	SafeAreaView,
	ScrollView,
	StyleSheet,
	Text,
	TouchableOpacity,
	View,
} from "react-native";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import BackIcon from "../assets/Svg/BackIcon";
import SharedListComponent from "../components/SharedListComponent";
import { useNavigation } from "@react-navigation/native";
import { apiService } from "../Application_Configuration_Modules/api/api_service";
import { analyticsCardUpdate, screenSharedAction } from "../Redux_Architecture/actions";
import LoaderComponent from "../Application_Configuration_Modules/Component_Layer/LoaderPage/loader_component";
import { FONT_FAMILY_BOLD } from "../Application_Configuration_Modules/common_constants";
import BackIcon_Component from "../UserControl_Management/components/back_icon";
import { useResponsive } from "../config/responsiveConvert";
import NoUser_SVG from "../UserControl_Management/svg/no_user";
import { elementProps } from "../helper/elementid";
import SkeletonLoader from "../Application_Configuration_Modules/Component_Layer/LoaderPage/skeletonLoader";
import AsyncStorage from "@react-native-async-storage/async-storage";

const SharedScreen = () => {
	const THEME = useSelector((state) => state.App_Theme.app_theme);
	const { app_theme } = useSelector((state) => state.App_Theme);
	const { isTablet } = useSelector((state) => state.SystemInfo);
	const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();
	const { profileInfo } = useSelector((state) => state.Profile_Info);
	const shareScreenInfo = useSelector((state) => state.Share_Screen.shareScreen);

	const navigation = useNavigation();
	const dispatch = useDispatch();
	const [loader, setLoading] = useState(false);

	const [userData, setUserData] = useState({
		user_name: profileInfo.username,
		image: profileInfo.profile_img,
		user_id: profileInfo._id,
		type: [],
	});

	const [sharedList, setSharedList] = useState([]);
	useEffect(() => {
		const fetchData = async () => {
			setLoading(true);
			try {
				const [sharedResponse, hierarchyResponse] = await Promise.all([
					apiService({
						method: "get",
						url: "control/shrd-to-me",
						data: "",
					}),
					apiService({
						method: "get",
						url: "users/get-top-hierarchy",
						data: "",
					}),
				]);

				if (sharedResponse?.data?.status === "success") {
					setSharedList(sharedResponse?.data?.data);
				}
				if (hierarchyResponse?.status === 200) {
					const topHierarchy = hierarchyResponse?.data?.topHierarchy || [];

					setUserData((prev) => ({
						...prev,
						type: {
							type: topHierarchy[0]?.type || "",
							count: topHierarchy?.length || 0,
						},
					}));
				}
			} catch (error) {
			} finally {
				setLoading(false);
			}
		};

		fetchData();
	}, []);

	const styles = StyleSheet.create({
		container: {
			flex: 1,
		},

		shareComp: {
			//   width: "100%",
			//   height: 80,
			//   backgroundColor: "red",
		},
		emptyContainer: {
			alignItems: "center",
			justifyContent: "center",
			flex: 1,
		},

		emptyText: {
			marginTop: hpFromPx(16),
			fontSize: rfFromPx(isTablet ? 18 : 16),
			color: "#323232",
			fontFamily: FONT_FAMILY_BOLD,
			opacity: 0.7,
		},
	});

	return (
		<SafeAreaView
			{...elementProps("SharedScreen_SafeAreaView")}
			style={[styles.container, { backgroundColor: THEME.background }]}
		>
			{/* {loader ? (
      // Loader below the title
      <SkeletonLoader type="skeletonlist" />
    ) : (
      <> */}
			<BackIcon_Component
				{...elementProps("SharedScreen_BackButton")}
				navigation={navigation}
				title={"Shared With Me"}
			/>
			{loader ? (
				// Loader below the title
				<SkeletonLoader type="skeletonlist" />
			) : (
				<>
					<ScrollView
						{...elementProps("SharedScreen_ScrollView")}
						contentContainerStyle={{ flexGrow: 1, width: "90%", alignSelf: "center" }}
						style={{ flex: 1 }}
					>
						{sharedList.length === 0 || !sharedList ? (
							<View {...elementProps("SharedScreen_EmptyContainer")} style={styles.emptyContainer}>
								<NoUser_SVG {...elementProps("SharedScreen_NoUserIcon")} />
								<Text
									{...elementProps("SharedScreen_EmptyText")}
									style={[styles.emptyText, { color: app_theme.text }]}
								>
									No Users Found
								</Text>
							</View>
						) : (
							<View {...elementProps("SharedScreen_ListWrapper")} style={{ flex: 1 }}>
								{/* <View style={{ paddingVertical: "7%" }}> */}
								<TouchableOpacity
									{...elementProps(`SharedScreen_MainUser`)}
									style={styles.shareComp}
									onPress={async () => {
										dispatch(screenSharedAction({ ...userData, isSharedScreen: false }));
										AsyncStorage.setItem(
											"SCREEN_SHARED",
											JSON.stringify({ ...userData, isSharedScreen: false }),
										);
										navigation.navigate("Home");
									}}
								>
									<SharedListComponent
										{...elementProps("SharedScreen_MainUserComponent")}
										name={userData.user_name}
										type={userData.type ? [userData.type] : []}
										image={userData.image}
										user_id={userData.user_id}
										isSelected={
											Object.entries(shareScreenInfo).length === 0 ||
											shareScreenInfo?.user_id == userData.user_id
										}
										style={{ borderRadius: 10 }}
									/>
								</TouchableOpacity>
								{/* </View> */}
								<Text
									{...elementProps("SharedScreen_ListTitle")}
									style={{
										fontSize: rfFromPx(isTablet ? 22 : 16),
										fontFamily: FONT_FAMILY_BOLD,
										paddingTop: hpFromPx(isTablet ? 32 : 20),
										paddingBottom: hpFromPx(isTablet ? 18 : 10),
										color: THEME.text,
									}}
								>
									Shared List
								</Text>
								{sharedList.map((data, index) => (
									<TouchableOpacity
										key={index}
										style={styles.shareComp}
										onPress={async () => {
											dispatch(screenSharedAction({ ...data, isSharedScreen: true }));
											dispatch(
												analyticsCardUpdate({
													cardData: "energy",
													prevCardState: "",
													energyTargetTime: 0,
													durationTargetTime: 0,
													device_id: null,
													switchId: null,
												}),
											);
											AsyncStorage.setItem(
												"SCREEN_SHARED",
												JSON.stringify({ ...data, isSharedScreen: true }),
											);
											navigation.navigate("Home");
										}}
										{...elementProps(`SharedScreen_User_${index}`)}
									>
										<SharedListComponent
											{...elementProps(`SharedScreen_UserComponent_${index}`)}
											name={data?.username}
											type={data?.shared_types}
											image={data?.profile_img}
											user_id={data?.user_id}
											isSelected={shareScreenInfo?.user_id == data?.user_id}
											style={{
												borderTopRightRadius: index === 0 ? 10 : 0,
												borderTopLeftRadius: index === 0 ? 10 : 0,
												borderBottomLeftRadius: index === sharedList.length - 1 ? 10 : 0,
												borderBottomRightRadius: index === sharedList.length - 1 ? 10 : 0,
											}}
										/>
									</TouchableOpacity>
								))}
							</View>
						)}
					</ScrollView>
				</>
			)}
		</SafeAreaView>
	);
};

export default SharedScreen;
