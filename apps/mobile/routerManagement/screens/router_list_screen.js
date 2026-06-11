import { useCallback, useContext, useEffect, useLayoutEffect, useState } from "react";
import {
	FlatList,
	SafeAreaView,
	StyleSheet,
	Text,
	TouchableOpacity,
	View,
} from "react-native";
import { hpFromPx } from "../../Application_Configuration_Modules/Scheduler_Module/scheduler_component/config";
import { useSelector } from "react-redux";
import BackIcon_Component from "../../UserControl_Management/components/back_icon";
import { rfFromPx, wpFromPx } from "../../config/responsiveConvert";
import RightArrowSVG from "../../AccountsManagement/HelpSupportSvg/RightArrowSvg";
import CheckBox from "@react-native-community/checkbox";
import { FONT_FAMILY_BOLD, FONT_FAMILY_REGULAR } from "../../config/theme";
import { AuthContext } from "../../Store/context";
import Router_Icon_SVG from "../svg/router_svg";
import SkeletonLoader from "../../Application_Configuration_Modules/Component_Layer/LoaderPage/skeletonLoader";
import { useFocusEffect } from "@react-navigation/native";
import { toastShow } from "../../Application_Configuration_Modules/screenComponents/All_toast";
import {
	getDevicesByRouter,
	getRouterList,
	getUserBasedPayload,
	NetworkErrorScreen,
	useTheme,
	elementProps,
	MARGIN,
} from "@packages/shared";
import HeaderComponent from "../../components/header_component";
import { MOBILE_SCREEN_PADDING } from "../../utils/Utils";

const RouterList_Screen = ({ navigation, route }) => {
	const { theme } = useTheme();
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const screen = route?.params?.screen || "";
	const selectedDevice = route?.params?.selectedDevice || [];
	const selectAllFlag = route?.params?.selectAllFlag || false;
	const [selectedRouter, setSelectedRouter] = useState({});
	const [routerList, setRouterList] = useState([]);
	const [loader, setLoader] = useState(false);
	const [networkError, setNetworkError] = useState(null);
	const [show, setShow] = useState({
		isMultiSelect: false,
		routerSelectAll: false,
	});

	const getRouterData = async () => {
		try {
			setLoader(true);
			setNetworkError(null);
			await getRouterList(getUserBasedPayload())
				.then((res) => {
					if (!res) throw new Error("Network error");
					setRouterList(res || []);
					setLoader(false);
				})
				.catch((err) => {
					setNetworkError(err instanceof Error ? err : new Error("Network error"));
					setLoader(false);
				});
		} catch (e) {
			setNetworkError(e instanceof Error ? e : new Error("Network error"));
			setLoader(false);
		}
	};

	useLayoutEffect(() => {
		setLoader(true);
		getRouterData();
	}, []);

	useFocusEffect(
		useCallback(() => {
			const params = route.params;
			if (params?.refresh) {
				setShow((prev) => {
					return { ...prev, isMultiSelect: false, routerSelectAll: false };
				});
				getRouterData();
			}
		}, [route.params]),
	);

	useEffect(() => {
		if (routerList.length > 0 && screen === "deviceList") {
			const updatedRouterList = routerList.map((router) =>
				router.router_ssid === selectedRouter.router_ssid
					? { ...router, dev_list: selectedDevice, selectAllFlag: selectAllFlag }
					: router,
			);

			setRouterList(updatedRouterList);
		}
	}, [selectedDevice]);

	const handleRouterClick = (data) => {
		setSelectedRouter(data);
		navigation.navigate("deviceByRouter", {
			routerDetails: data,
			deviceDetails: data?.dev_list,
			screen: "routList",
			selectedDevice: data?.dev_list || [],
		});
	};

	const handleMultiSelect = (state) => {
		setShow((prev) => {
			return { ...prev, isMultiSelect: state };
		});
	};

	const getselectedRouterDetails = async () => {
		const list = routerList ? [...routerList] : [];

		const filteredRouters = list
			.filter((item) => item.selected) // keep only selected
			.map(({ device_count, selected, ...rest }) => rest); // remove fields

		return filteredRouters;
	};

	const getSelectedDevList = () => {
		return routerList
			.map((router) => ({
				...router,
				dev_list: router.dev_list?.filter((dev) => dev.selected) || [],
			}))
			.filter((router) => router.dev_list.length > 0); // only routers that have selected devices
	};

	const handleNext = async () => {
		if (screen == "deviceList") {
			const data = getSelectedDevList();
			if (data.length > 0) {
				navigation.navigate("selectedRouterList", {
					selectedRouterList: data,
				});
			} else {
				toastShow("Please select atleast one");
				return;
			}
		} else {
			let payloadData = await getselectedRouterDetails();
			if (payloadData.length == 0) {
				toastShow("Please select atleast one");
				return;
			}
			const response = await getDevicesByRouter(payloadData, getUserBasedPayload());
			if (response?.length == 0) return;
			navigation.navigate("selectedRouterList", {
				selectedRouterList: response,
			});
		}
	};

	const getselected = (data) => {
		return data?.length > 0 ? data?.filter((item) => item.selected) : [];
	};

	const renderRoomItem = ({ item, index }) => {
		let selected = getselected(item?.dev_list);

		return (
			<TouchableOpacity
				{...elementProps("RouterListScreen_Button1")}
				onPress={() => handleRouterClick(item)}
				disabled={show.isMultiSelect}
				style={[
					index === 0 && styles.firstItem,
					index === routerList.length - 1 && styles.lastItem,
					{
						flexDirection: "row",
						alignItems: "center",
						paddingVertical: hpFromPx(isTablet ? 16 : 14),
						paddingHorizontal: wpFromPx(isTablet ? 30 : 23),
						backgroundColor: theme.colors.card1,
						justifyContent: show.isMultiSelect ? "flex-start" : "space-between",
						gap: wpFromPx(isTablet ? 28 : 17),
						marginBottom: 5,
					},
				]}
			>
				{show.isMultiSelect && (
					<CheckBox
						{...elementProps("Router_Select_All_CheckBox")}
						type={"checkbox"}
						tintColors={{
							true: theme.colors.primaryBrand,
							false: theme.colors.primaryBrand,
						}}
						name={"router_select_" + index}
						disabled={false}
						value={item.selected}
						onValueChange={(value) => {
							setRouterList((prev) =>
								prev.map((router, i) => (i === index ? { ...router, selected: value } : router)),
							);
							setShow((prev) => {
								return { ...prev, routerSelectAll: false };
							});
						}}
					/>
				)}
				<View>
					<Text
						style={{
							fontFamily: FONT_FAMILY_REGULAR,
							color: theme.colors.textPrimary,
							fontSize: rfFromPx(isTablet ? 18 : 16),
							paddingBottom: hpFromPx(isTablet ? 8 : 4),
						}}
					>
						{item.router_ssid}
					</Text>
					{selected?.length > 0 ? (
						<Text
							style={{
								color: "#49C240",
								fontFamily: FONT_FAMILY_REGULAR,

								fontSize: rfFromPx(isTablet ? 16 : 14),
							}}
						>
							{selected?.length == item.device_count
								? item.device_count
								: `${selected?.length}/${item.device_count}`}
							{" Devices Selected"}
						</Text>
					) : (
						<Text
							style={{
								fontFamily: FONT_FAMILY_REGULAR,
								color: "#797979",
								fontSize: rfFromPx(isTablet ? 16 : 14),
							}}
						>
							{item.device_count}
							{" Devices"}
						</Text>
					)}
				</View>
				{!show.isMultiSelect && (
					<View>
						<RightArrowSVG />
					</View>
				)}
			</TouchableOpacity>
		);
	};

	return (
		<SafeAreaView
			style={{
				flex: 1,
				backgroundColor: theme.colors.background,
			}}
		>
			<HeaderComponent
				title={"Router Configuration"}
				navigation={navigation}
				{...elementProps("RouterScreen_BackIcon")}
			/>
			{loader && <SkeletonLoader type="skeletonlist" />}

			{networkError ? (
				<NetworkErrorScreen
					loading={false}
					error={networkError}
					onRetry={getRouterData}
					theme={theme}
					style={{ flex: 1 }}
				/>
			) : routerList.length > 0 ? (
				<>
					<View style={{ paddingHorizontal: wpFromPx(MOBILE_SCREEN_PADDING), marginTop: MARGIN }}>
						<Text
							style={{
								fontFamily: FONT_FAMILY_REGULAR,
								fontSize: rfFromPx(isTablet ? 20 : 16),
								color: theme.colors.textSecondary,
								marginBottom: hpFromPx(screen == "deviceList" ? 20 : 0),
							}}
						>
							Device Router List
						</Text>
						{!show.isMultiSelect && screen != "deviceList" ? (
							<TouchableOpacity
								{...elementProps("RouterListScreen_Button2")}
								onPress={() => {
									handleMultiSelect(true),
										setShow((prev) => {
											return { ...prev, routerSelectAll: false };
										});
									setRouterList((prev) => prev.map((router, i) => ({ ...router, selected: false })));
								}}
								style={{ alignItems: "flex-end" }}
							>
								<Text
									style={{
										fontFamily: FONT_FAMILY_REGULAR,
										color: theme.colors.primaryBrand,
										paddingVertical: hpFromPx(6),
										fontSize: rfFromPx(isTablet ? 18 : 16),
										textDecorationLine: "underline",
									}}
								>
									Multi Select
								</Text>
							</TouchableOpacity>
						) : (
							screen != "deviceList" && (
								<TouchableOpacity
									{...elementProps("RouterListScreen_Button3")}
									onPress={() => handleMultiSelect(true)}
									style={{
										flexDirection: "row",
										alignItems: "center",
										justifyContent: "flex-end",
										gap: 5,
										paddingVertical: hpFromPx(6),
									}}
								>
									<CheckBox
										{...elementProps("Router_Select_All_CheckBox")}
										type={"checkbox"}
										tintColors={{
											true: theme.colors.primaryBrand,
											false: theme.colors.primaryBrand,
										}}
										name="router_select_all"
										disabled={false}
										value={show.routerSelectAll}
										onValueChange={(value) => {
											setShow((prev) => {
												return { ...prev, routerSelectAll: value };
											});
											setRouterList((prev) => prev.map((router, i) => ({ ...router, selected: value })));
										}}
									/>
									<Text
										style={{
											color: theme.colors.primaryBrand,
											fontSize: rfFromPx(isTablet ? 18 : 16),
											fontFamily: FONT_FAMILY_REGULAR,
										}}
									>
										Select All
									</Text>
								</TouchableOpacity>
							)
						)}
						<FlatList
							{...elementProps("Router_List")}
							data={routerList}
							renderItem={renderRoomItem}
							keyExtractor={(_, idx) => idx.toString()}
							showsVerticalScrollIndicator={false}
							contentContainerStyle={{
								paddingBottom: hpFromPx(250),
							}}
						/>
					</View>

					{(show.isMultiSelect || screen == "deviceList") && (
						<View
							style={{
								flexDirection: "row",
								alignItems: "center",
								bottom: 50,
								position: "absolute",
								flex: 1,
								paddingHorizontal: wpFromPx(22),
								justifyContent: "space-around",
								width: "100%",
								zIndex: 999,
							}}
						>
							{screen != "deviceList" && (
								<TouchableOpacity
									{...elementProps("RouterListScreen_Button4")}
									style={{
										backgroundColor: theme.colors.card2,
										width: wpFromPx(isTablet ? 150 : 137),
										height: hpFromPx(isTablet ? 55 : 50),
										borderRadius: 36,
										borderWidth: 1,
										borderColor: theme.colors.primaryBrand,
										justifyContent: "center",
										alignItems: "center",
									}}
									onPress={() => {
										handleMultiSelect(false);
									}}
								>
									<Text
										style={{
											fontFamily: FONT_FAMILY_REGULAR,
											color: theme.colors.primaryBrand,
											fontSize: rfFromPx(isTablet ? 20 : 16),
										}}
									>
										Cancel
									</Text>
								</TouchableOpacity>
							)}
							<TouchableOpacity
								{...elementProps("RouterListScreen_Next_Button")}
								onPress={handleNext}
								style={{
									backgroundColor: theme.colors.primaryBrand,
									width: wpFromPx(isTablet ? 150 : 137),
									height: hpFromPx(isTablet ? 55 : 50),
									borderRadius: 36,
									justifyContent: "center",
									alignItems: "center",
								}}
							>
								<Text
									style={{
										fontFamily: FONT_FAMILY_REGULAR,
										color: "#FFF",
										fontSize: rfFromPx(isTablet ? 20 : 16),
									}}
								>
									Next
								</Text>
							</TouchableOpacity>
						</View>
					)}
				</>
			) : (
				<View
					style={{
						// flex: 1,
						alignItems: "center",
						justifyContent: "center",
						marginTop: hpFromPx(isTablet ? 120 : 75),
					}}
				>
					<Text
						style={{
							fontFamily: FONT_FAMILY_BOLD,
							fontSize: rfFromPx(isTablet ? 29 : 22),
							marginBottom: hpFromPx(isTablet ? 66 : 50),
							color: theme.colors.textSecondary,
						}}
					>
						No Devices Found
					</Text>
					<Router_Icon_SVG />
					<Text
						style={{
							color: theme.colors.textSecondary,

							fontFamily: FONT_FAMILY_REGULAR,
							fontSize: rfFromPx(isTablet ? 24 : 18),
							marginTop: hpFromPx(15),
						}}
					>
						There are no devices connected yet.
					</Text>
				</View>
			)}
		</SafeAreaView>
	);
};

const styles = StyleSheet.create({
	lastItem: {
		borderBottomLeftRadius: 24,
		borderBottomRightRadius: 24,
	},
	firstItem: {
		borderTopStartRadius: 24,
		borderTopEndRadius: 24,
	},
});

export default RouterList_Screen;
