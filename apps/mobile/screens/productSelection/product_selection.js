import {
	SafeAreaView,
	ScrollView,
	StyleSheet,
	Text,
	TouchableOpacity,
	View,
} from "react-native";
import { useSelector } from "react-redux";
import HeaderComponent from "../../components/header_component";
import { useNavigation } from "@react-navigation/native";
import { hpFromPx, wpFromPx } from "../../config/responsiveConvert";
import SmartPanelSVG from "../../assets/Svg/smart_panel_svg";
import SzephyrSVG from "../../assets/Svg/szephyr_svg";
import SmazerSVG from "../../assets/Svg/smazer_svg";
import SmampMaxSVG from "../../assets/Svg/smamp_max_svg";
import LocalStrings from "../../config/localization";
import { useState } from "react";
import ButtonComponent from "../../components/btn_Component";
import { elementProps } from "@packages/shared";
const Product_Selection = () => {
	const navigation = useNavigation();
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const [selectedProduct, setSelectedProduct] = useState(0);

	const styles = StyleSheet.create({
		container: { flex: 1 },
		containerMidAndBottom: {
			// backgroundColor: "red",
			justifyContent: "space-around",
			alignItems: "center",
		},
		infoText: {
			textAlign: "center",
			width: "80%",
			color: "rgba(121, 121, 121, 1)",
			// backgroundColor: "red",
		},
		cardView: {
			display: "flex",
			alignSelf: "center",
			// gap: 5,
			justifyContent: "center",
			alignItems: "center",
			borderRadius: 10,
			backgroundColor: "white",
			height: hpFromPx(isTablet ? 110 : 200),
			width: wpFromPx(isTablet ? 150 : 180),
		},
		cardChildView: {
			justifyContent: "center",
			alignItems: "center",
			// backgroundColor: "red",
			height: hpFromPx(isTablet ? 110 : 120),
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
			marginTop: 20,
			height: hpFromPx(isTablet ? 110 : 680),
			// backgroundColor: "red",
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
	];

	return (
		<SafeAreaView
			style={[
				styles.container,
				{
					backgroundColor: app_theme?.mode == "dark" ? "rgba(8, 16, 12, 1)" : "#F2F2F2",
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
				<Text style={styles.infoText}>{LocalStrings.ChooseYourDevice}</Text>
				<ScrollView
					style={styles.scrollView}
					showsVerticalScrollIndicator={false}
					contentContainerStyle={styles.contentContainer}
				>
					{cardData.map((item, index) => {
						return (
							<TouchableOpacity
								{...elementProps("ProductSelection_Button")}
								onPress={() => setSelectedProduct(index)}
								style={[
									styles.cardView,
									selectedProduct == index && { borderColor: "rgba(203, 175, 135, 1)", borderWidth: 2 },
								]}
								key={index}
							>
								<View style={styles.cardChildView}>{item.svg}</View>
								<Text>{item.svgName}</Text>
							</TouchableOpacity>
						);
					})}
				</ScrollView>
				<View style={{ marginTop: 10 }}>
					<ButtonComponent
						{...elementProps("NextButton")}
						buttonName={"Next"}
						onPress={() => {
							console.log("next");
						}}
						loader={false}
					/>
				</View>
			</View>
		</SafeAreaView>
	);
};

export default Product_Selection;
