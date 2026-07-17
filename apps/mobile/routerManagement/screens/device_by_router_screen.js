import { useLayoutEffect, useState } from "react";
import { FlatList, SafeAreaView, StyleSheet, Text, View } from "react-native";
import { hpFromPx } from "../../Application_Configuration_Modules/Scheduler_Module/scheduler_component/config";
import { useSelector } from "react-redux";
import { rfFromPx, wpFromPx } from "../../config/responsiveConvert";
import { FONT_FAMILY_REGULAR } from "../../config/theme";
import CheckBox from "@react-native-community/checkbox";
import { toPascalCase } from "../../UserControl_Management/helper";
import SkeletonLoader from "../../Application_Configuration_Modules/Component_Layer/LoaderPage/skeletonLoader";
import { toastShow } from "../../Application_Configuration_Modules/screenComponents/All_toast";
import {
	getDevicesByRouter,
	getUserBasedPayload,
	useTheme,
	elementProps,
	NetworkErrorScreen,
} from "@packages/shared";
import HeaderComponent from "../../components/header_component";
import ButtonComponent from "../../components/btn_Component";
import { MOBILE_SCREEN_PADDING, TAB_SCREEN_PADDING } from "../../utils/Utils";

const DevicesByRouter_Screen = ({ navigation, route }) => {
	const { theme } = useTheme();
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { routerDetails, screen, selectedDevice, deviceDetails } = route.params;

	const [allDeviceList, setAllDeviceList] = useState([]);
	const [loader, setLoader] = useState(false);
	const [networkError, setNetworkError] = useState(null);

	const [show, setShow] = useState({ routerSelectAll: false });

	const fetchDevices = () => {
		try {
			setNetworkError(null);
			setLoader(true);
			const payloadData = [
				{
					// router_mac: routerDetails?.router_mac,
					router_ssid: routerDetails?.router_ssid,
				},
			];
			getDevicesByRouter(payloadData, getUserBasedPayload())
				.then((res) => {
					if (!res) throw new Error("Network error");
					setAllDeviceList(res[0]?.dev_list);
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
		if (screen == "routList" && selectedDevice.length == 0) {
			fetchDevices();
		} else {
			if (routerDetails?.selectAllFlag) {
				setShow((prev) => {
					return { ...prev, routerSelectAll: true };
				});
			}
			setAllDeviceList(deviceDetails);
		}
	}, []);

	const getselectedRouterDetails = async () => {
		return allDeviceList.filter((item) => item.selected);
	};

	const handleDone = async () => {
		let selected = await getselectedRouterDetails();
		if (selected.length > 0) {
			navigation.navigate("routerList", {
				screen: "deviceList",
				selectedDevice: allDeviceList,
				selectAllFlag: show.routerSelectAll,
			});
		} else {
			toastShow("Please select atleast one");
		}
	};

	const styles = StyleSheet.create({
		lastItem: {
			borderRadius: 24,
			// borderBottomLeftRadius: 10,
			// borderBottomRightRadius: 10,
		},
		firstItem: {
			borderRadius: 24,

			// borderTopStartRadius: 10,
			// borderTopEndRadius: 10,
		},
	});

	const renderRoomItem = ({ item, index }) => {
		return (
			<View
				style={[
					index === 0 && styles.firstItem,
					index === allDeviceList.length - 1 && styles.lastItem,
					{
						flexDirection: "row",
						alignItems: "center",
						paddingVertical: hpFromPx(isTablet ? 20 : 14),
						paddingHorizontal: wpFromPx(isTablet ? 30 : 23),
						backgroundColor: theme.colors.card1,
						justifyContent: "flex-start",
						gap: wpFromPx(isTablet ? 28 : 17),
						marginBottom: 5,
					},
				]}
			>
				{screen == "routList" && (
					<CheckBox
						{...elementProps("Router_Select_All_CheckBox")}
						type={"checkbox"}
						tintColors={{
							true: theme.colors.primaryBrand,
							false: theme.colors.primaryBrand,
						}}
						name={"router_select_" + index}
						disabled={false}
						value={item?.selected}
						onValueChange={(value) => {
							setAllDeviceList((prev) =>
								prev?.map((router, i) => (i === index ? { ...router, selected: value } : router)),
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
							fontSize: rfFromPx(isTablet ? 20 : 16),
							paddingBottom: hpFromPx(isTablet ? 8 : 4),
						}}
					>
						{item?.name || "Device"}
					</Text>
					<Text
						style={{
							fontFamily: FONT_FAMILY_REGULAR,
							color: "#797979",
							fontSize: rfFromPx(isTablet ? 18 : 14),
						}}
					>
						{item?.location_details?.map((b) => toPascalCase(b)).join(" > ")}
					</Text>
				</View>
			</View>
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
				{...elementProps("DeviceByRouterScreen_BackIcon")}
			/>
			{loader && <SkeletonLoader type="skeletonlist" />}

			<View
				style={{
					paddingHorizontal: isTablet ? TAB_SCREEN_PADDING : wpFromPx(MOBILE_SCREEN_PADDING),
					flex: 1,
				}}
			>
				<View
					style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}
				>
					<Text
						style={{
							fontFamily: FONT_FAMILY_REGULAR,
							fontSize: rfFromPx(isTablet ? 20 : 16),
							color: "#797979",
							marginBottom: hpFromPx(screen != "routList" ? 20 : 0),
						}}
					>
						{routerDetails?.router_ssid}
					</Text>
					{screen == "routList" && (
						<View
							style={{
								flexDirection: "row",
								alignItems: "center",
								gap: 5,
								paddingVertical: hpFromPx(6),
							}}
						>
							<CheckBox
								{...elementProps("Device_Select_All_CheckBox")}
								type={"checkbox"}
								tintColors={{
									true: theme.colors.primaryBrand,
									false: theme.colors.primaryBrand,
								}}
								name="device_select_all"
								disabled={false}
								value={show.routerSelectAll}
								onValueChange={(value) => {
									setShow((prev) => {
										return { ...prev, routerSelectAll: value };
									});
									setAllDeviceList((prev) =>
										prev?.map((router, i) => ({ ...router, selected: value })),
									);
								}}
							/>
							<Text
								style={{
									color: theme.colors.primaryBrand,
									fontSize: rfFromPx(isTablet ? 18 : 16),
									fontFamily: FONT_FAMILY_REGULAR,
									paddingVertical: hpFromPx(6),
								}}
							>
								Select All
							</Text>
						</View>
					)}
				</View>

				<FlatList
					initialNumToRender={10}
					maxToRenderPerBatch={10}
					windowSize={11}
					{...elementProps("Device_List_By_Router")}
					data={allDeviceList}
					renderItem={renderRoomItem}
					keyExtractor={(_, idx) => idx.toString()}
					showsVerticalScrollIndicator={false}
					contentContainerStyle={{
						paddingBottom: hpFromPx(250),
					}}
					// onEndReached={handleLoadMore}
					// onEndReachedThreshold={0.2}
					// ListFooterComponent={
					// 	loadingMore && (
					// 		<ActivityIndicator
					// 			{...elementProps("Scene_ListLoader")}
					// 			size="small"
					// 			color={theme.colors.primaryBrand}
					// 		/>
					// 	)
					// }
				/>
			</View>
			<View
				style={{
					flexDirection: "column",
					alignItems: "center",
					bottom: 20,
					position: "absolute",
					flex: 1,
					paddingHorizontal: wpFromPx(22),
					justifyContent: "space-around",
					width: "100%",
					zIndex: 999,
					gap: 12,
				}}
			>
				{screen == "routList" ? (
					<>
						<ButtonComponent
							{...elementProps("DeviceByRouterScreen_Button1")}
							buttonName="Cancel"
							onPress={() => navigation.goBack()}
							backgroundColor={theme.colors.card2}
							color={theme.colors.primaryBrand}
							isNotPrimary={true}
							borderWidth={1}
							borderColor={theme.colors.primaryBrand}
						/>
						<ButtonComponent
							{...elementProps("DeviceByRouterScreen_Done_Button")}
							buttonName="Done"
							onPress={handleDone}
							backgroundColor={theme.colors.primaryBrand}
							color={theme.colors.white}
						/>
					</>
				) : (
					<ButtonComponent
						{...elementProps("DeviceByRouterScreen_Button3")}
						buttonName="Done"
						onPress={() => navigation.goBack()}
						backgroundColor={theme.colors.primaryBrand}
						color={theme.colors.white}
					/>
				)}
			</View>
		</SafeAreaView>
	);
};

export default DevicesByRouter_Screen;
