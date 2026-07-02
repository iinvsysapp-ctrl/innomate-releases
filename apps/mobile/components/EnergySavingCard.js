// import { StyleSheet, Text, View } from "react-native";
// import React, { useEffect, useState } from "react";
// import EnergySavingIcon from "../assets/Svg/EnergySavingIcon";
// import { useSelector } from "react-redux";
// import { AuthContext } from "../Store/context";
// import { SUB_URL } from "../constants";
// import { APP_CONFIG, elementProps, apiService } from "@packages/shared";
// import { rfFromPx, useResponsive } from "../config/responsiveConvert";
// import {
// 	FONT_FAMILY_BOLD,
// 	FONT_FAMILY_REGULAR,
// 	PRIMARY_COLOR,
// } from "../Application_Configuration_Modules/common_constants";
// const EnergySavingCard = () => {
// 	const THEME = useSelector((state) => state.ui_state.app_theme);
// 	const { loginState } = React.useContext(AuthContext);

// 	const { userDetails } = loginState;
// 	const user_id = userDetails?.user_id;
// 	const epochSeconds = Math.floor(Date.now() / 1000);
// 	const [analyticsData, setAnalyticsData] = useState({});
// 	const isTablet = useSelector((state) => state.ui_state.isTablet);
// 	const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();

// 	const apicall = async () => {
// 		const data = {
// 			epoch: epochSeconds,
// 			user_id: user_id,
// 		};

// 		const payload = {
// 			url: SUB_URL.ANALYTICS_GET_THIS_MONTH,
// 			data: data,
// 			method: "post",
// 			baseUrl: APP_CONFIG.BASEURL1,
// 		};

// 		const response = await apiService(payload);
// 		if (response?.status >= 200 && response?.status <= 299) {
// 			setAnalyticsData(response?.data?.energy);
// 		}
// 	};
// 	useEffect(() => {
// 		if (user_id) {
// 			apicall();
// 		}
// 	}, [user_id]);

// 	const styles = StyleSheet.create({
// 		container: {
// 			width: wpFromPx(isTablet ? 350 : 172),
// 			height: hpFromPx(isTablet ? 167 : 133),
// 			borderRadius: 10,
// 			borderColor: PRIMARY_COLOR,
// 			borderWidth: 0.5,
// 			// paddingHorizontal: "2%",
// 			// paddingVertical: "2%",
// 			flexDirection: "column",
// 			justifyContent: "center",
// 			alignItems: "center",
// 			// backgroundColor: "yellow",
// 		},
// 		title: {
// 			fontSize: rfFromPx(isTablet ? 22 : 16),
// 			// height: "20%",
// 			fontFamily: FONT_FAMILY_BOLD,
// 			flexShrink: 1,
// 			numberOfLines: 1,
// 			paddingTop: hpFromPx(isTablet ? 9 : 4),
// 			// backgroundColor: "yellow",
// 		},
// 		percentValue: {
// 			fontFamily: FONT_FAMILY_BOLD,
// 			fontSize: rfFromPx(isTablet ? 40 : 28),
// 			color: "#49C240",
// 			includeFontPadding: false,
// 		},

// 		timeBox: {
// 			width: "100%",
// 			justifyContent: "flex-end",
// 			alignItems: "flex-end",
// 			paddingRight: wpFromPx(isTablet ? 23 : 12),
// 			// paddingTop: hpFromPx(5),
// 		},

// 		time: {
// 			fontSize: rfFromPx(12),
// 			fontFamily: FONT_FAMILY_REGULAR,
// 			textAlign: "right",
// 		},
// 	});

// 	return (
// 		<View
// 			{...elementProps("EnergySavingCardContainer")}
// 			style={[styles.container, { backgroundColor: THEME.profileBoxColor }]}
// 		>
// 			<EnergySavingIcon {...elementProps("EnergySavingIcon")} />

// 			<Text
// 				{...elementProps("EnergyConsumedText")}
// 				style={[styles.title, { color: THEME.themeAutoIconSelectedColor }]}
// 				numberOfLines={1}
// 				adjustsFontSizeToFit
// 				minimumFontScale={0.8}
// 			>
// 				Energy Consumed
// 			</Text>
// 			<Text
// 				{...elementProps("ZeroUnitText")}
// 				style={styles.percentValue}
// 				numberOfLines={1}
// 				adjustsFontSizeToFit={true}
// 			>
// 				{analyticsData?.value || 0}
// 				{analyticsData?.magnitude || ""} {analyticsData?.value > 1 ? "Units" : "Unit"}
// 			</Text>
// 			<View {...elementProps("TimeBoxContainer")} style={styles.timeBox}>
// 				<Text
// 					{...elementProps("-ThisMonthText")}
// 					style={[styles.time, { color: THEME.themeAutoIconUnSelectedColor }]}
// 				>
// 					-This Month
// 				</Text>
// 			</View>
// 		</View>
// 	);
// };

// export default EnergySavingCard;
