import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { FONT_FAMILY_REGULAR, height, PRIMARY_COLOR, width } from "../config/theme";
import ApartmentSvg from "../assets/Svg/ApartmentSvg";
import { useSelector } from "react-redux";
import { useResponsive, wpFromPx } from "../config/responsiveConvert";
import { elementProps } from "../helper/elementid";
import Icon from "react-native-vector-icons/Feather";
import ButtonComponent from "./btn_Component";
import { useNavigation } from "@react-navigation/native";

const NoFloorDataComponent = ({ handleNavigate, NoHierarchyLevel = false }) => {
	const navigation = useNavigation();
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { rfFromPx, hpFromPx } = useResponsive();
	const THEME = useSelector((state) => state.ui_state.app_theme);
	const Add_Icon = <Icon name="plus" size={wpFromPx(24)} color={"white"} />;

	const styles = StyleSheet.create({
		mainView: {
			flex: 1,
			alignItems: "center",
			justifyContent: "center",
		},
		textview: {
			gap: hpFromPx(isTablet ? 16 : 12),
		},
		textstyle: {
			alignSelf: "center",
			fontSize: rfFromPx(isTablet ? 16 : 14),
			fontFamily: FONT_FAMILY_REGULAR,
		},
		noDataContainer: {
			height: hpFromPx(70),
			marginTop: hpFromPx(30),
			justifyContent: "start",
			alignItems: "center",
			width: "100%",
		},
		noDataView: {
			width: "80%",
			paddingHorizontal: "5%",
			height: "100%",
			backgroundColor: THEME.alertButtonColor,
			borderRadius: hpFromPx(16),
			flexDirection: "row",
			alignItems: "center",
			justifyContent: "center",
		},
	});
	const handleNavigatetocreateHierarchy = () => {
		navigation.navigate("creatHierarchy", { auth: true });
	};

	return (
		<View style={styles.mainView}>
			<ApartmentSvg color={"rgba(203, 175, 135, 0.4)"} height={height / 6} width={width / 4} />
			<View style={styles.textview}>
				<Text
					style={[
						styles.textstyle,
						{ color: THEME == "dark" ? "rgb(235, 235, 235)" : "rgba(50, 50, 50, 1)" },
					]}
				>
					Nothing here yet
				</Text>
				<Text style={[styles.textstyle, { color: "rgba(121, 121, 121, 1)" }]}>
					Start by adding your first premise.
				</Text>
			</View>
			<View style={styles.noDataContainer}>
				{NoHierarchyLevel ? (
					<ButtonComponent
						{...elementProps("AddPremises")}
						buttonName={"Start a New SmartEco"}
						onPress={() => handleNavigatetocreateHierarchy()}
						loader={false}
						icon={Add_Icon}
					/>
				) : (
					<ButtonComponent
						{...elementProps("AddPremises")}
						buttonName={"Add Premises"}
						onPress={() => handleNavigate()}
						loader={false}
						icon={Add_Icon}
					/>
				)}
			</View>
		</View>
	);
};

export default NoFloorDataComponent;
