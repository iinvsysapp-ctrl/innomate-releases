import { SafeAreaView, ScrollView, Text, TouchableOpacity, View } from "react-native";
import BackIcon_Component from "../../UserControl_Management/components/back_icon";
import { useSelector } from "react-redux";
import RouterFailed_SVG from "../svg/router_failed_svg";
import { FONT_FAMILY_BOLD, FONT_FAMILY_REGULAR, PRIMARY_COLOR } from "../../config/theme";
import { hpFromPx, rfFromPx, wpFromPx } from "../../config/responsiveConvert";
import UpdateSuccess_SVG from "../svg/update_success_svg";
import RouterUpdateSummary_SVG from "../svg/router_update_summary_svg";
import Success_SVG from "../svg/success_svg";
import Failure_SVG from "../svg/Failure_svg";
import { useEffect, useRef } from "react";
import { useNavigation } from "@react-navigation/native";
import { useTheme, elementProps } from "@packages/shared";
import HeaderComponent from "../../components/header_component";

const RouterUpdateStatus_Screen = ({ route }) => {
	const navigation = useNavigation();
	const { theme } = useTheme();
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { status, data } = route?.params;
	const isNavigatingRef = useRef(false);

	const handleNavigateToMain = () => {
		isNavigatingRef.current = true;
		navigation.navigate("routerList", { refresh: true });
	};

	const backHandler = (e) => {
		if (
			(status == "router_immediate_update_status" ||
				status == "router_update_later_info" ||
				status == "router_both_immediate_later_update_status") &&
			!isNavigatingRef.current
		) {
			e.preventDefault();
			handleNavigateToMain();
		}
	};

	const manualGoBack = () => {
		if (
			status == "router_immediate_update_status" ||
			status == "router_update_later_info" ||
			status == "router_both_immediate_later_update_status"
		) {
			handleNavigateToMain();
		} else {
			navigation.goBack();
		}
	};

	useEffect(() => {
		const unsubscribe = navigation.addListener("beforeRemove", backHandler);
		return () => unsubscribe();
	}, [status, navigation]);

	const RouterUpdateFailed = () => {
		return (
			<View
				style={{
					alignItems: "center",
					justifyContent: "center",
					marginTop: hpFromPx(isTablet ? 120 : 75),
				}}
			>
				<Text
					style={{
						fontFamily: FONT_FAMILY_BOLD,
						fontSize: rfFromPx(isTablet ? 24 : 22),
						marginBottom: hpFromPx(isTablet ? 66 : 50),
						color: theme.colors.textPrimary,
					}}
				>
					Router Update Failed
				</Text>
				<RouterFailed_SVG />
				<Text
					style={{
						color: theme.colors.textSecondary,
						fontFamily: FONT_FAMILY_REGULAR,
						fontSize: rfFromPx(isTablet ? 22 : 18),
						marginTop: hpFromPx(15),
						textAlign: "center",
						marginHorizontal: "12%",
					}}
				>
					Possible Failure Reasons Power lost, Out of signal range, Connection timeout.
				</Text>
				<TouchableOpacity
					{...elementProps("RouterUpdateStatusScreen_Button1")}
					onPress={() => manualGoBack()}
					style={{
						backgroundColor: theme.colors.primaryBrand,
						width: wpFromPx(isTablet ? 150 : 137),
						height: hpFromPx(isTablet ? 55 : 50),
						borderRadius: 36,
						justifyContent: "center",
						alignItems: "center",
						marginTop: hpFromPx(50),
					}}
				>
					<Text
						style={{
							fontFamily: FONT_FAMILY_REGULAR,
							color: "#FFF",
							fontSize: rfFromPx(isTablet ? 20 : 16),
						}}
					>
						Back
					</Text>
				</TouchableOpacity>
			</View>
		);
	};

	const RouterUpdateLaterInfo = () => {
		return (
			<View
				style={{
					alignItems: "center",
					justifyContent: "center",
					marginTop: hpFromPx(isTablet ? 120 : 75),
				}}
			>
				<Text
					style={{
						fontFamily: FONT_FAMILY_BOLD,
						fontSize: rfFromPx(isTablet ? 24 : 22),
						marginBottom: hpFromPx(isTablet ? 40 : 30),
						color: theme.colors.textPrimary,
					}}
				>
					SSID/Password changed successfully
				</Text>
				<UpdateSuccess_SVG />
				<Text
					style={{
						color: theme.colors.textSecondary,
						fontFamily: FONT_FAMILY_REGULAR,
						fontSize: rfFromPx(isTablet ? 22 : 18),
						marginTop: hpFromPx(35),
						marginBottom: hpFromPx(20),
						textAlign: "center",
						marginHorizontal: "12%",
					}}
				>
					Your device will update the SSID/password shortly. Please change your router's
					SSID/password now. The device will try to reconnect within a few minutes after you make
					these changes.
				</Text>

				<View
					style={{
						backgroundColor: theme.colors.primaryLight,
						padding: isTablet ? 20 : 10,
						width: "90%",
						borderRadius: 24,
					}}
				>
					<Text
						style={{
							color: theme.colors.primaryBrand,
							fontFamily: FONT_FAMILY_REGULAR,
							fontSize: rfFromPx(isTablet ? 20 : 18),
						}}
					>
						Note: If not connected with your new SSID/password, please modify the router individually
						for all devices via: Unit → Room → Device Settings → Modify Router.
					</Text>
				</View>
				<TouchableOpacity
					{...elementProps("RouterUpdateStatusScreen_NavigateToMain_Button")}
					onPress={handleNavigateToMain}
					style={{
						backgroundColor: theme.colors.primaryBrand,
						width: wpFromPx(isTablet ? 150 : 250),
						height: hpFromPx(isTablet ? 55 : 50),
						borderRadius: 36,
						justifyContent: "center",
						alignItems: "center",
						marginTop: hpFromPx(50),
					}}
				>
					<Text
						style={{
							fontFamily: FONT_FAMILY_REGULAR,
							color: "#FFF",
							fontSize: rfFromPx(isTablet ? 20 : 18),
						}}
					>
						Ok
					</Text>
				</TouchableOpacity>
			</View>
		);
	};

	const SuccessIcon = () => {
		return <Success_SVG />;
	};

	const FailureIcon = () => {
		return <Failure_SVG />;
	};

	const RouterImmediateUpdateStatus = () => {
		return (
			<View
				style={{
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
						color: theme.colors.textPrimary,
					}}
				>
					Router Update Summary
				</Text>
				<RouterUpdateSummary_SVG />
				<Text
					style={{
						color: theme.colors.textSecondary,
						fontFamily: FONT_FAMILY_REGULAR,
						fontSize: rfFromPx(isTablet ? 24 : 18),
						marginTop: hpFromPx(15),
						textAlign: "center",
						marginHorizontal: "12%",
					}}
				>
					The update process has
				</Text>
				{data[0]?.success_count != 0 && (
					<Text
						style={{
							color: theme.colors.textSecondary,
							fontFamily: FONT_FAMILY_REGULAR,
							fontSize: rfFromPx(isTablet ? 24 : 18),
							marginTop: hpFromPx(5),
							textAlign: "center",
							marginHorizontal: "12%",
						}}
					>
						{SuccessIcon()} {data[0]?.success_count} devices is updated
					</Text>
				)}
				{data[0]?.failed_count != 0 && (
					<>
						<Text
							style={{
								color: theme.colors.textSecondary,
								fontFamily: FONT_FAMILY_REGULAR,
								fontSize: rfFromPx(isTablet ? 24 : 18),
								marginTop: hpFromPx(5),
								textAlign: "center",
								marginHorizontal: "12%",
							}}
						>
							{FailureIcon()} {data[0]?.failed_count} devices is not updated
						</Text>

						<View
							style={{
								backgroundColor: theme.colors.primaryLight,
								padding: 15,
								width: "90%",
								borderRadius: 24,
								marginTop: 20,
							}}
						>
							<Text
								style={{
									color: theme.colors.primaryBrand,
									fontFamily: FONT_FAMILY_BOLD,
									fontSize: rfFromPx(isTablet ? 24 : 18),
									textAlign: "center",
									marginBottom: 10,
								}}
							>
								Possibility of Failure Reasons
							</Text>
							<Text
								style={{
									color: theme.colors.primaryBrand,
									fontFamily: FONT_FAMILY_REGULAR,
									fontSize: rfFromPx(isTablet ? 20 : 18),
									textAlign: "center",
									padding: isTablet ? 10 : 0,
								}}
							>
								SSID/Password Incorrect Power lost, Out of signal range, Connection timeout.
							</Text>
						</View>
					</>
				)}

				<TouchableOpacity
					{...elementProps("RouterUpdateStatusScreen_routerUpdateSummary_Button")}
					onPress={() => navigation.navigate("routerUpdateSummary", { summary: data })}
				>
					<Text
						style={{
							color: theme.colors.primaryBrand,
							textDecorationLine: "underline",
							fontFamily: FONT_FAMILY_REGULAR,
							marginVertical: hpFromPx(20),
							fontSize: rfFromPx(isTablet ? 18 : 14),
						}}
					>
						View Details
					</Text>
				</TouchableOpacity>
				<TouchableOpacity
					{...elementProps("RouterUpdateStatusScreen_NavigateToMain_Button")}
					onPress={handleNavigateToMain}
					style={{
						backgroundColor: theme.colors.primaryBrand,
						width: wpFromPx(isTablet ? 150 : 137),
						height: hpFromPx(isTablet ? 55 : 50),
						borderRadius: 36,
						justifyContent: "center",
						alignItems: "center",
						marginTop: hpFromPx(50),
					}}
				>
					<Text
						style={{
							fontFamily: FONT_FAMILY_REGULAR,
							color: "#FFF",
							fontSize: rfFromPx(isTablet ? 20 : 16),
						}}
					>
						Ok
					</Text>
				</TouchableOpacity>
			</View>
		);
	};

	const RouterBothImmediateLaterUpdateStatus = () => {
		return (
			<View
				style={{
					alignItems: "center",
					justifyContent: "center",
					marginTop: hpFromPx(isTablet ? 100 : 50),
				}}
			>
				<Text
					style={{
						fontFamily: FONT_FAMILY_BOLD,
						fontSize: rfFromPx(isTablet ? 29 : 22),
						marginBottom: hpFromPx(isTablet ? 66 : 50),
						color: theme.colors.textPrimary,
					}}
				>
					Router Update Summary
				</Text>
				<RouterUpdateSummary_SVG />

				<Text
					style={{
						color: theme.colors.textSecondary,
						fontFamily: FONT_FAMILY_REGULAR,
						fontSize: rfFromPx(isTablet ? 24 : 18),
						marginTop: hpFromPx(15),
						textAlign: "center",
						marginHorizontal: "12%",
					}}
				>
					The update process has
				</Text>
				{data[0]?.success_count != 0 && (
					<Text
						style={{
							color: theme.colors.textSecondary,
							fontFamily: FONT_FAMILY_REGULAR,
							fontSize: rfFromPx(isTablet ? 24 : 18),
							marginTop: hpFromPx(5),
							textAlign: "center",
							marginHorizontal: "12%",
						}}
					>
						{SuccessIcon()} {data[0]?.success_count} devices is updated
					</Text>
				)}
				{data[0]?.failed_count != 0 && (
					<>
						<Text
							style={{
								color: theme.colors.textSecondary,
								fontFamily: FONT_FAMILY_REGULAR,
								fontSize: rfFromPx(isTablet ? 24 : 18),
								marginTop: hpFromPx(5),
								textAlign: "center",
								marginHorizontal: "12%",
							}}
						>
							{FailureIcon()} {data[0]?.failed_count} devices is not updated
						</Text>

						<View
							style={{
								padding: 15,
								width: "90%",
								borderRadius: 24,
								marginTop: 20,
							}}
						>
							<Text
								style={{
									color: theme.colors.textSecondary,
									fontFamily: FONT_FAMILY_BOLD,
									fontSize: rfFromPx(isTablet ? 24 : 18),
									textAlign: "center",
									marginBottom: 10,
								}}
							>
								Possibility of Failure Reasons
							</Text>
							<Text
								style={{
									color: theme.colors.textSecondary,
									fontFamily: FONT_FAMILY_REGULAR,
									fontSize: rfFromPx(isTablet ? 20 : 18),
									textAlign: "center",
									padding: isTablet ? 10 : 0,
								}}
							>
								SSID/Password Incorrect Power lost, Out of signal range, Connection timeout.
							</Text>
						</View>
					</>
				)}
				<View
					style={{
						backgroundColor: theme.colors.primaryLight,
						padding: isTablet ? 20 : 10,
						width: "90%",
						borderRadius: 24,
						marginTop: 10,
					}}
				>
					<Text
						style={{
							color: theme.colors.textSecondary,
							fontFamily: FONT_FAMILY_REGULAR,
							fontSize: rfFromPx(isTablet ? 20 : 18),
						}}
					>
						Note: If not connected with your new SSID/password, please modify the router individually
						for all devices via: Unit → Room → Device Settings → Modify Router.
					</Text>
				</View>

				<TouchableOpacity
					{...elementProps("RouterUpdateStatusScreen_routerUpdateSummary_Button")}
					onPress={() => navigation.navigate("routerUpdateSummary", { summary: data })}
				>
					<Text
						style={{
							color: theme.colors.primaryBrand,
							textDecorationLine: "underline",
							fontFamily: FONT_FAMILY_REGULAR,
							marginVertical: hpFromPx(20),
							fontSize: rfFromPx(isTablet ? 18 : 14),
						}}
					>
						View Details
					</Text>
				</TouchableOpacity>
				<TouchableOpacity
					{...elementProps("RouterUpdateStatusScreen_NavigateToMain_Button")}
					onPress={handleNavigateToMain}
					style={{
						backgroundColor: theme.colors.primaryBrand,
						width: wpFromPx(isTablet ? 150 : 137),
						height: hpFromPx(isTablet ? 55 : 50),
						borderRadius: 36,
						justifyContent: "center",
						alignItems: "center",
						marginTop: hpFromPx(50),
					}}
				>
					<Text
						style={{
							fontFamily: FONT_FAMILY_REGULAR,
							color: "#FFF",
							fontSize: rfFromPx(isTablet ? 20 : 16),
						}}
					>
						Ok
					</Text>
				</TouchableOpacity>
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
				onPress={() => manualGoBack()}
				{...elementProps("RouterUpdateStatusScreen_Header")}
			/>
			<ScrollView style={{ flex: 1, marginBottom: hpFromPx(20) }}>
				<View style={{ flex: 1, alignItems: "center" }}>
					{status == "router_update_failed" ? (
						<RouterUpdateFailed />
					) : status == "router_update_later_info" ? (
						<RouterUpdateLaterInfo /> // Not in Use
					) : status == "router_immediate_update_status" ? (
						<RouterImmediateUpdateStatus /> // Not in use
					) : status == "router_both_immediate_later_update_status" ? (
						<RouterBothImmediateLaterUpdateStatus />
					) : (
						<></>
					)}
				</View>
			</ScrollView>
		</SafeAreaView>
	);
};
export default RouterUpdateStatus_Screen;
