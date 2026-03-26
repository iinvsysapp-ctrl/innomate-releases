import { useContext, useLayoutEffect, useState } from "react";
import {
	FlatList,
	SafeAreaView,
	StyleSheet,
	Text,
	TouchableOpacity,
	View,
} from "react-native";
import { getDevicesByRouter } from "../utlis/helper";
import { hpFromPx } from "../../Application_Configuration_Modules/Scheduler_Module/scheduler_component/config";
import { elementProps } from "../../helper/elementid";
import { useSelector } from "react-redux";
import BackIcon_Component from "../../UserControl_Management/components/back_icon";
import { AuthContext } from "../../Store/context";
import { rfFromPx, wpFromPx } from "../../config/responsiveConvert";
import { FONT_FAMILY_REGULAR, PRIMARY_COLOR } from "../../config/theme";
import CheckBox from "@react-native-community/checkbox";
import { toPascalCase } from "../../UserControl_Management/helper";
import SkeletonLoader from "../../Application_Configuration_Modules/Component_Layer/LoaderPage/skeletonLoader";
import { toastShow } from "../../Application_Configuration_Modules/screenComponents/All_toast";

const DevicesByRouter_Screen = ({ navigation, route }) => {
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const shareScreenInfo = useSelector((state) => state.user_state.shareScreen);
	const { routerDetails, screen, selectedDevice, deviceDetails } = route.params;
	const { loginState } = useContext(AuthContext);
	const { userDetails } = loginState;

	const [allDeviceList, setAllDeviceList] = useState([]);
	const [loader, setLoader] = useState(false);

	const [show, setShow] = useState({ routerSelectAll: false });

	const getPayload = () => {
		let payload = {};
		if (shareScreenInfo?.isSharedScreen) {
			payload = {
				shared: true,
				assignedFrom: shareScreenInfo.user_id,
				user_id: userDetails?.user_id,
			};
		} else {
			payload = { shared: false, user_id: userDetails?.user_id };
		}
		return payload;
	};

	useLayoutEffect(() => {
		if (screen == "routList" && selectedDevice.length == 0) {
			setLoader(true);
			const payloadData = [
				{
					// router_mac: routerDetails?.router_mac,
					router_ssid: routerDetails?.router_ssid,
				},
			];
			getDevicesByRouter(payloadData, getPayload())
				.then((res) => {
					setAllDeviceList(res[0]?.dev_list);
					setLoader(false);
				})
				.catch((err) => {
					setLoader(false);
				});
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
			borderBottomLeftRadius: 10,
			borderBottomRightRadius: 10,
		},
		firstItem: {
			borderTopStartRadius: 10,
			borderTopEndRadius: 10,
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
						backgroundColor: app_theme.profileBoxColor,
						justifyContent: "flex-start",
						gap: wpFromPx(isTablet ? 28 : 17),
						marginBottom: 2,
					},
				]}
			>
				{screen == "routList" && (
					<CheckBox
						{...elementProps("Router_Select_All_CheckBox")}
						type={"checkbox"}
						tintColors={{
							true: PRIMARY_COLOR,
							false: PRIMARY_COLOR,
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
							color: app_theme.text,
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
				backgroundColor: app_theme.background,
			}}
		>
			<BackIcon_Component
				title={"Router Configuration"}
				navigation={navigation}
				{...elementProps("DeviceByRouterScreen_BackIcon")}
			/>
			{loader && <SkeletonLoader type="skeletonlist" />}
			<View style={{ paddingHorizontal: wpFromPx(22), flex: 1 }}>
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
									true: PRIMARY_COLOR,
									false: PRIMARY_COLOR,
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
									color: PRIMARY_COLOR,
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
					// 			color={PRIMARY_COLOR}
					// 		/>
					// 	)
					// }
				/>
			</View>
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
				{screen == "routList" ? (
					<>
						<TouchableOpacity
							onPress={() => navigation.goBack()}
							style={{
								backgroundColor:
									app_theme?.mode == "dark" ? "rgba(35, 38, 42, 1)" : "rgba(255, 255, 255, 1)",
								width: wpFromPx(isTablet ? 150 : 137),
								height: hpFromPx(isTablet ? 55 : 50),
								borderRadius: 10,
								borderWidth: 1,
								borderColor: PRIMARY_COLOR,
								justifyContent: "center",
								alignItems: "center",
							}}
						>
							<Text
								style={{
									fontFamily: FONT_FAMILY_REGULAR,
									color: PRIMARY_COLOR,
									fontSize: rfFromPx(isTablet ? 20 : 16),
								}}
							>
								Cancel
							</Text>
						</TouchableOpacity>
						<TouchableOpacity
							onPress={handleDone}
							style={{
								backgroundColor: PRIMARY_COLOR,
								width: wpFromPx(isTablet ? 150 : 137),
								height: hpFromPx(isTablet ? 55 : 50),
								borderRadius: 10,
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
								Done
							</Text>
						</TouchableOpacity>
					</>
				) : (
					<TouchableOpacity
						onPress={() => navigation.goBack()}
						style={{
							backgroundColor: PRIMARY_COLOR,
							width: wpFromPx(isTablet ? 150 : 137),
							height: hpFromPx(isTablet ? 55 : 50),
							borderRadius: 10,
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
							Done
						</Text>
					</TouchableOpacity>
				)}
			</View>
		</SafeAreaView>
	);
};

export default DevicesByRouter_Screen;
