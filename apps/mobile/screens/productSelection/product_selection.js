import { SafeAreaView, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSelector } from "react-redux";
import HeaderComponent from "../../components/header_component";
import { useNavigation } from "@react-navigation/native";
import { hpFromPx, wpFromPx } from "../../config/responsiveConvert";
import SmartPanelSVG from "../../assets/Svg/smart_panel_svg";
import SzephyrSVG from "../../assets/Svg/szephyr_svg";
import SmazerSVG from "../../assets/Svg/smazer_svg";
import SmampMaxSVG from "../../assets/Svg/smamp_max_svg";

const Product_Selection = () => {
	const navigation = useNavigation();
	const { app_theme } = useSelector((state) => state.App_Theme);
	const { isTablet } = useSelector((state) => state.SystemInfo);

	const styles = StyleSheet.create({
		container: { flex: 1 },
		containerMidAndBottom: {
			// backgroundColor: "red",
			justifyContent: "space-around",
			alignItems: "center",
		},
		cardView: {
			display: "flex",
			alignSelf: "center",
			gap: 5,
			justifyContent: "center",
			alignItems: "center",
			borderRadius: 10,
			backgroundColor: "white",
			height: hpFromPx(isTablet ? 110 : 200),
			width: wpFromPx(isTablet ? 150 : 180),
		},
		cardChildView: {
			// backgroundColor: "red",
			height: hpFromPx(isTablet ? 110 : 150),
			width: wpFromPx(isTablet ? 150 : 130),
		},
		contentContainer: {
			flexGrow: 1,
			// alignItems: "center",
			gap: 10,
			justifyContent: "center",
			// backgroundColor: "yellow",
			flexDirection: "row",
			flexWrap: "wrap",
			paddingTop: 20,
			// marginBottom: 50, // Add padding at bottom to ensure content is not cut off
		},
		scrollView: {
			height: hpFromPx(isTablet ? 110 : 680),
		},
	});

	const cardData = [
		{
			svg: <SmartPanelSVG />,
			svgName: "Innomate",
		},
		{
			svg: <SzephyrSVG />,
			svgName: "SZephyr",
		},
		{
			svg: <SmazerSVG />,
			svgName: "Smazer",
		},
		{
			svg: <SmampMaxSVG />,
			svgName: "SmAmp Max",
		},
		{
			svg: <SmampMaxSVG />,
			svgName: "Motor Controller",
		},
		{
			svg: <SmampMaxSVG />,
			svgName: "Motor Controller",
		},
		{
			svg: <SmampMaxSVG />,
			svgName: "Motor Controller",
		},
		{
			svg: <SmampMaxSVG />,
			svgName: "Motor Controller",
		},
		{
			svg: <SmampMaxSVG />,
			svgName: "Motor Controller",
		},
		{
			svg: <SmampMaxSVG />,
			svgName: "Motor Controller",
		},
	];

	return (
		<SafeAreaView
			style={[
				styles.container,
				{
					backgroundColor: app_theme.mode == "dark" ? "rgba(8, 16, 12, 1)" : "#F2F2F2",
				},
			]}
		>
			<HeaderComponent
				navigation={navigation}
				showMenu={true}
				// toggleMenu={() => console.log("check")}
				title={"Select Device Type"}
			/>
			<View style={styles.containerMidAndBottom}>
				<Text>Choose your device based on the installation requirements.</Text>
				<ScrollView
					style={styles.scrollView}
					showsVerticalScrollIndicator={false}
					contentContainerStyle={styles.contentContainer}
				>
					{cardData.map((item, index) => {
						return (
							<View style={styles.cardView} key={index}>
								<View style={styles.cardChildView}>{item.svg}</View>
								<Text>{item.svgName}</Text>
							</View>
						);
					})}
				</ScrollView>
				<Text>Choose your device based on the installation requirements.</Text>
			</View>
		</SafeAreaView>
	);
};

export default Product_Selection;
