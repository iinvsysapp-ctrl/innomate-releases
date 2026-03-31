import { KebabMenuIcon, useTheme } from "@packages/shared";
import { useNavigation } from "@react-navigation/native";
import { StyleSheet, Text, View } from "react-native";
import { useDispatch } from "react-redux";
import { useState } from "react";
import ReLocateSVG from "../../assets/Svg/ReLocateSVG";
import Firmware_Svg from "../../assets/Svg/Firmware_Svg";
import { elementProps } from "../../helper/elementid";
import HeaderComponent from "../../components/header_component";
import MenuBarComponent from "../../Application_Configuration_Modules/Component_Layer/Menu/menu_component";
import SettingIconSVG from "../../assets/Svg/SettingsIconSVG";
import EditIconSVG from "../../assets/Svg/edit_svg";

const MenuObj = [
	{
		label: "edit",
		icon: EditIconSVG,
	},
];

const Scene_Home = () => {
	const [showMenu, setShowMenu] = useState(false);

	const navigation = useNavigation();
	const dispatch = useDispatch();
	const { theme } = useTheme();
	const styles = StyleSheet.create({
		container: {
			flex: 1,
			height: "100%",
			width: "100%",
		},
	});
	const handleNavigateMenu = (index) => {
		setShowMenu(false);
		if (index === 0) {
			navigation.navigate("ManageDevice");
		} else if (index === 1) {
			navigation.navigate("FirmwareUpdate");
		}
	};

	return (
		<View style={styles.container}>
			{showMenu && (
				<MenuBarComponent
					{...elementProps("SwitchesScreenMenuBar")}
					onPress={(index) => handleNavigateMenu(index)}
					onClose={() => setShowMenu(false)}
					MenuObj={MenuObj}
				/>
			)}
			<HeaderComponent
				navigation={navigation}
				title={"Scene"}
				menuIcon={KebabMenuIcon}
				menuItems={MenuObj}
			/>
		</View>
	);
};
export default Scene_Home;
