// import { StyleSheet, Text, View, TouchableOpacity, Image } from "react-native";
// import React from "react";
// import { FONT_FAMILY_BOLD } from "../../common_constants";
// import { useSelector } from "react-redux";
// import ButtonComponent from "../../../components/btn_Component";
// import AlertSvg from "../../commonAssets/svg/AlertSvg";
// import No_load_Image from "../../commonAssets/images/no_load_image.png";
// import { useResponsive } from "../../Scheduler_Module/scheduler_component/config";
// import { elementProps } from "@packages/shared";

// const No_Load_Component = ({ title, onClose }) => {
// 	const app_theme = useSelector((state) => state.ui_state.app_theme);
// 	const isTablet = useSelector((state) => state.ui_state.isTablet);
// 	const { rfFromPx, hpFromPx } = useResponsive();
// 	const styles = StyleSheet.create({
// 		title: {
// 			fontFamily: FONT_FAMILY_BOLD,
// 			fontSize: rfFromPx(isTablet ? 22 : 16),
// 			textAlign: "center",
// 			marginLeft: 10,
// 			color: "rgba(50, 50, 50, 1)",
// 		},
// 		subtitle: {
// 			fontSize: rfFromPx(isTablet ? 18 : 12),
// 			color: "#797979",
// 			textAlign: "center",
// 			paddingBottom: hpFromPx(36),
// 		},
// 		image: {
// 			width: "100%",
// 			height: 100,
// 			//    backgroundColor: "red",
// 		},
// 	});
// 	return (
// 		<View
//           {...elementProps("No_Load_Component_Container")} style={{ paddingHorizontal: 20 }}>
// 			<View
// 				style={{
// 					//  backgroundColor: "red",
// 					flexDirection: "row",
// 					alignItems: "center",
// 					justifyContent: "center",
// 					paddingTop: hpFromPx(isTablet ? 37 : 30),
// 					paddingBottom: hpFromPx(isTablet ? 26 : 21),
// 				}}
// 			>
// 				<AlertSvg />
// 				<Text style={[styles.title, { color: app_theme.text }]}>Alert</Text>
// 			</View>

// 			<Text style={styles.subtitle}>{title}</Text>
// 			<Image source={No_load_Image} resizeMode="contain" style={styles.image} />

// 			<View
// 				style={{
// 					marginTop: hpFromPx(isTablet ? 40 : 25),
// 					marginBottom: hpFromPx(isTablet ? 54 : 44),
// 				}}
// 			>
// 				<ButtonComponent buttonName={"Done"} onPress={() => onClose()} loader={false} />
// 			</View>
// 		</View>
// 	);
// };

// export default No_Load_Component;
