import {
	SafeAreaView,
	ScrollView,
	StyleSheet,
	Text,
	TouchableOpacity,
	View,
} from "react-native";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import SharedListComponent from "../components/SharedListComponent";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { FONT_FAMILY_BOLD } from "../Application_Configuration_Modules/common_constants";
import BackIcon_Component from "../UserControl_Management/components/back_icon";
import { useResponsive, wp, wpFromPx } from "../config/responsiveConvert";
import NoUser_SVG from "../UserControl_Management/svg/no_user";
import SkeletonLoader from "../Application_Configuration_Modules/Component_Layer/LoaderPage/skeletonLoader";
import {
	apiService,
	ENERGY,
	setAnalyticsCard,
	toastShow,
	elementProps,
	setShareScreen,
	useTheme,
	NetworkErrorScreen,
	useNetworkFetch,
	USER_SHARE_API,
	getHierarchyDetails,
	getSharedToMe,
	MARGIN,
} from "@packages/shared";
import AsyncStorage from "@react-native-async-storage/async-storage";
import HeaderComponent from "../components/header_component";
import { MOBILE_SCREEN_PADDING } from "../utils/Utils";
import { BORDER_RADIUS } from "@packages/shared/theme/base/spacing";
const SharedScreen = ({ route }) => {
	const { sharedData, isSharedScreen } = route.params || {};
	console.error("SharedScreen route params:", route.params);
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { hpFromPx, rfFromPx } = useResponsive();
	const profileInfo = useSelector((state) => state.user_state.profileInfo);
	const shareScreenInfo = useSelector((state) => state.user_state.shareScreen);
	const { theme } = useTheme();

	const navigation = useNavigation();
	const dispatch = useDispatch();

	const [userData, setUserData] = useState({
		user_name: profileInfo.username,
		image: profileInfo.profile_img,
		user_id: profileInfo._id,
		type: [],
	});

	const [sharedList, setSharedList] = useState([]);
	const isInitialMount = useRef(true);

	const fetchData = useCallback(async () => {
		const [sharedResponse, hierarchyResponse] = await Promise.all([
			getSharedToMe(),
			getHierarchyDetails(),
		]);

		// Check if responses are valid (handle both array and response object formats)
		const sharedData = Array.isArray(sharedResponse) ? sharedResponse : sharedResponse?.data;
		if (!sharedData) {
			throw new Error("Failed to fetch shared data");
		}

		if (
			!hierarchyResponse ||
			!(hierarchyResponse?.status >= 200 && hierarchyResponse?.status < 499)
		) {
			throw new Error("Failed to fetch hierarchy details");
		}

		const nextSharedList = sharedData;
		setSharedList(nextSharedList);

		let nextUserData = userData;
		if (hierarchyResponse?.status === 200) {
			const topHierarchy = hierarchyResponse?.data?.data || [];
			nextUserData = { ...userData, type: topHierarchy };
			setUserData(nextUserData);
		}

		const shouldValidateShared = Boolean(
			isSharedScreen || shareScreenInfo?.isSharedScreen || sharedData,
		);

		if (shouldValidateShared) {
			const requestedUserId = shareScreenInfo?.user_id || shareScreenInfo?.sharedBy?.user_id;
			const requestedUserName = sharedData || shareScreenInfo?.sharedBy?.username;
			const matchedShared = nextSharedList.find((item) => {
				if (requestedUserId) {
					return String(item?.sharedBy?.user_id) === String(requestedUserId);
				}
				if (requestedUserName) {
					return String(item?.sharedBy?.username) === String(requestedUserName);
				}
				return false;
			});

			if (matchedShared) {
				const payload = {
					...matchedShared,
					user_id: matchedShared?.sharedBy?.user_id,
					isSharedScreen: true,
				};
				dispatch(setShareScreen(payload));
				await AsyncStorage.setItem("SCREEN_SHARED", JSON.stringify(payload));
			} else {
				toastShow("Your location sharing is removed by owner.");
				const ownerPayload = { ...nextUserData, isSharedScreen: false };
				dispatch(setShareScreen(ownerPayload));
				await AsyncStorage.setItem("SCREEN_SHARED", JSON.stringify(ownerPayload));
			}
		}
	}, [dispatch, isSharedScreen, shareScreenInfo, sharedData, userData]);

	const { loading, error, retry } = useNetworkFetch(fetchData, [], { runOnMount: false });

	useEffect(() => {
		if (isInitialMount.current) {
			isInitialMount.current = false;
			// Fetch on initial mount
			retry();
		}
	}, [retry]);

	useFocusEffect(
		useCallback(() => {
			// Skip if it's initial mount, already handled by useEffect above
			if (!isInitialMount.current) {
				retry();
			}
		}, [retry]),
	);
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
			style={[styles.container, { backgroundColor: theme.colors.background }]}
		>
			{/* {loader ? (
      // Loader below the title
      <SkeletonLoader type="skeletonlist" />
    ) : (
      <> */}
			<HeaderComponent
				{...elementProps("SharedScreen_BackButton")}
				navigation={navigation}
				title={"Shared With Me"}
			/>
			<NetworkErrorScreen
				loading={false}
				error={error}
				onRetry={retry}
				theme={theme}
				style={{ flex: 1 }}
			>
				{loading ? (
					// Loader below the title
					<SkeletonLoader type="skeletonlist" />
				) : (
					<ScrollView
						{...elementProps("SharedScreen_ScrollView")}
						contentContainerStyle={{
							flexGrow: 1,
							width: "100%",
							alignSelf: "center",
							paddingHorizontal: MOBILE_SCREEN_PADDING,
							marginTop: MARGIN,
						}}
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
							<View
								{...elementProps("SharedScreen_ListWrapper")}
								style={{ flex: 1, marginBottom: 20 }}
							>
								{/* <View style={{ paddingVertical: "7%" }}> */}
								<TouchableOpacity
									{...elementProps(`SharedScreen_MainUser`)}
									style={styles.shareComp}
									onPress={async () => {
										dispatch(setShareScreen({ ...userData, isSharedScreen: false }));
										AsyncStorage.setItem(
											"SCREEN_SHARED",
											JSON.stringify({ ...userData, isSharedScreen: false }),
										);
										navigation.navigate("initalScreen");
									}}
								>
									<SharedListComponent
										{...elementProps("SharedScreen_MainUserComponent")}
										name={userData.user_name}
										type={userData.type ? userData.type : []}
										image={userData.image}
										user_id={userData.user_id}
										isSelected={
											Object.entries(shareScreenInfo).length === 0 ||
											shareScreenInfo?.user_id == userData.user_id
										}
										style={{ borderRadius: BORDER_RADIUS.sm }}
										userData={userData}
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
										color: app_theme.text,
									}}
								>
									Shared List
								</Text>
								{sharedList.map((data, index) => (
									<TouchableOpacity
										key={index}
										style={styles.shareComp}
										onPress={async () => {
											dispatch(
												setShareScreen({
													...data,
													user_id: data?.sharedBy?.user_id,
													isSharedScreen: true,
												}),
											);
											dispatch(
												setAnalyticsCard({
													cardData: ENERGY,
													prevCardState: "",
													energyTargetTime: 0,
													durationTargetTime: 0,
													device_id: null,
													switchId: null,
												}),
											);
											await AsyncStorage.setItem(
												"SCREEN_SHARED",
												JSON.stringify({
													...data,
													user_id: data?.sharedBy?.user_id,
													isSharedScreen: true,
												}),
											);

											navigation.navigate("initalScreen");
										}}
										{...elementProps(`SharedScreen_User_${index}`)}
									>
										<SharedListComponent
											{...elementProps(`SharedScreen_UserComponent_${index}`)}
											name={data?.sharedBy?.username}
											type={data?.topHierarchy ? [{ type: data.topHierarchy.type, count: 1 }] : []}
											image={data?.sharedBy?.profile_img}
											user_id={data?.sharedBy?.user_id}
											isSelected={shareScreenInfo?.user_id == data?.sharedBy?.user_id}
											style={{
												borderTopRightRadius: index === 0 ? 10 : 0,
												borderTopLeftRadius: index === 0 ? 10 : 0,
												borderBottomLeftRadius: index === sharedList.length - 1 ? 10 : 0,
												borderBottomRightRadius: index === sharedList.length - 1 ? 10 : 0,
											}}
											userData={data}
										/>
									</TouchableOpacity>
								))}
							</View>
						)}
					</ScrollView>
				)}
			</NetworkErrorScreen>
		</SafeAreaView>
	);
};

export default SharedScreen;
