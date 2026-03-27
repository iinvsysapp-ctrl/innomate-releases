import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { FONT_FAMILY_BOLD, height, width } from "../config/theme";
import { useSelector } from "react-redux";
import MenuIconSVG from "../assets/Svg/MenuIconSVG";
import { hpFromPx, rfFromPx, useResponsive } from "../config/responsiveConvert";
import { elementProps } from "../helper/elementid";
import { ArrowIcon, useTheme } from "@packages/shared";

const HeaderComponent = ({
	navigation,
	menuAvailable = true,
	showMenu,
	toggleMenu,
	title = "",
	Component = null,
	onPressTrigger,
	menuIcon,
	menuIconRef, // ← new: ref attached to the menu button for measureInWindow
	onMenuPress, // ← new: called when menu icon tapped (replaces toggleMenu for modal menus)
	onBackPress, // ← new: override default goBack behaviour
}) => {
	const { theme } = useTheme();
	const isTablet = useSelector((state) => state.ui_state.isTablet);

	const MenuIconComponent = menuIcon;

	const styles = StyleSheet.create({
		header: {
			width: "90%",
			height: 50,
			justifyContent: "center",
			alignSelf: "center",
		},
		title: {
			fontSize: rfFromPx(24),
			fontWeight: "600",
			textAlign: "center",
		},
		left: {
			position: "absolute",
			left: 0,
			height: "100%",
			justifyContent: "center",
		},
		right: {
			position: "absolute",
			right: 0,
			height: "100%",
			justifyContent: "center",
			paddingHorizontal: 10,
		},
		side: {
			alignItems: "center",
			justifyContent: "center",
		},
		center: {
			flex: 1,
			alignItems: "center",
			paddingHorizontal: 30,
			justifyContent: "center",
		},
		headerTitle: {
			fontSize: title.length <= 15 ? rfFromPx(isTablet ? 40 : 25) : rfFromPx(isTablet ? 30 : 16),
			fontFamily: FONT_FAMILY_BOLD,
			textAlign: "center",
		},
	});

	return (
		<View style={styles.header}>
			{/* LEFT — back button */}
			<TouchableOpacity
				onPress={() => {
					if (onBackPress) {
						onBackPress();
					} else {
						navigation.goBack();
						onPressTrigger?.();
					}
				}}
				style={styles.left}
			>
				<ArrowIcon color={theme.colors.text} />
			</TouchableOpacity>

			{/* CENTER — title */}
			<View style={styles.center}>
				<Text
					numberOfLines={2}
					adjustsFontSizeToFit
					minimumFontScale={0.7}
					ellipsizeMode="tail"
					style={[
						styles.title,
						{
							color: theme.colors.text,
						},
					]}
				>
					{title}
				</Text>
			</View>

			{/* RIGHT — menu icon */}
			<View style={styles.right}>
				{menuAvailable && (
					<TouchableOpacity
						ref={menuIconRef} // ← attach ref so parent can measureInWindow
						onPress={() => {
							if (onMenuPress) {
								onMenuPress(); // ← modal menu path
							} else {
								toggleMenu?.(); // ← legacy inline menu path
							}
						}}
						hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
					>
						{menuIcon ? (
							<MenuIconComponent color={theme.colors.text} />
						) : (
							<MenuIconSVG color={theme.colors.text} />
						)}
					</TouchableOpacity>
				)}
				{Component ? <Component /> : null}
			</View>
		</View>
	);
};

export default HeaderComponent;
