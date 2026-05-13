import { BackHandler, StyleSheet, SafeAreaView, Text, View } from "react-native";
import React from "react";
import Icon from "react-native-vector-icons/FontAwesome";
import Globalstrings from "../../Localisation/Localisation";
import { Button_Text_Font, FONT_FAMILY_REGULAR, PRIMARY } from "../../../config/theme";
import { useEffect } from "react";
import { useSelector } from "react-redux";
import { PRODUCT_TYPE } from "../../../constants";
import { elementProps } from "@packages/shared";
const ReportCompletedScreen = ({ navigation }) => {
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	// const goBack = () => {
	//   navigation.navigate("Home");
	//   return 1;
	// };
	// useEffect(() => {
	//   const backHandler = BackHandler.addEventListener(
	//     "hardwareBackPress",
	//     goBack
	//   );
	//   return () => {
	//     backHandler.remove();
	//   };
	// }, []);
	return (
		<>
			{/* <SafeAreaView style={{ flex: 1, marginHorizontal: 3 }}>
        <BackIcon
          title={Globalstrings.ReportIssue}
          onPress={() => {
            navigation.navigate("Home");
          }}
        /> */}
			<View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
				<Icon name={"thumbs-up"} size={50} color={PRIMARY} />
				<Text
					style={{
						color: PRODUCT_TYPE == "5" ? app_theme.text : "white",
						fontFamily: PRODUCT_TYPE == "5" ? FONT_FAMILY_REGULAR : Button_Text_Font,
						fontSize: 20,
						paddingTop: "5%",
					}}
				>
					{Globalstrings.ThankYouForReportingTheIssue}
				</Text>
				<Text
					style={{
						color: PRODUCT_TYPE == "5" ? app_theme.text : "white",
						fontFamily: PRODUCT_TYPE == "5" ? FONT_FAMILY_REGULAR : Button_Text_Font,
						fontSize: 12,
						paddingTop: "5%",
						textAlign: "center",
					}}
				>
					{Globalstrings.WereReceivedYourMessageAndAreWorking}
				</Text>
				<Text
					style={{
						color: PRODUCT_TYPE == "5" ? app_theme.text : "white",
						fontFamily: PRODUCT_TYPE == "5" ? FONT_FAMILY_REGULAR : Button_Text_Font,
						fontSize: 12,
						textAlign: "center",
					}}
				>
					{Globalstrings.resolvingItYourPatienceIsAppreciated}
				</Text>
			</View>
			{/* </SafeAreaView> */}
		</>
	);
};

export default ReportCompletedScreen;

const styles = StyleSheet.create({});
