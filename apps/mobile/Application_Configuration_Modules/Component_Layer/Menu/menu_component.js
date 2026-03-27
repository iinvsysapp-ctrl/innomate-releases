import React, { useEffect, useRef } from "react";
import {
	Animated,
	StyleSheet,
	Text,
	TouchableOpacity,
	View,
	Dimensions,
	Pressable,
	TouchableWithoutFeedback,
} from "react-native";
import { FONT_FAMILY_BOLD, width } from "../../common_constants";
import CloseIconSVG from "../../commonAssets/svg/CloseIconSVG";
import { useSelector } from "react-redux";
import { useResponsive } from "../../Scheduler_Module/scheduler_component/config";
import { elementProps } from "../../../helper/elementid";
import BackIcon from "../../Scheduler_Module/Components/BackIcon";

const MenuBarComponent = ({ onClose, MenuObj, onPress }) => {
	const slideAnim = useRef(new Animated.Value(width)).current;
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();

	useEffect(() => {
		Animated.timing(slideAnim, {
			toValue: width * 0.25,
			duration: 300,
			useNativeDriver: false,
		}).start();
	}, []);

	const handleClose = () => {
		Animated.timing(slideAnim, {
			toValue: width,
			duration: 300,
			useNativeDriver: false,
		}).start(onClose);
	};

	const styles = StyleSheet.create({
		overlay: {
			position: "absolute",
			top: 0,
			left: 0,
			right: 0,
			bottom: 0,
			zIndex: 99,
			backgroundColor: "rgba(0, 0, 0,0.5)",
		},
		menuContainer: {
			position: "absolute",
			top: hpFromPx(isTablet ? 39 : 45),
			bottom: 0,
			width: width * 0.75,
			zIndex: 100,
			elevation: 100,
			flexDirection: "row",
			justifyContent: "flex-end",
		},
		menuToggle: {
			width: wpFromPx(isTablet ? 127 : 83),
			height: hpFromPx(isTablet ? 70 : 50),
			alignItems: "center",
			justifyContent: "center",
			borderTopLeftRadius: 10,
			borderBottomLeftRadius: 10,
			// backgroundColor: "red",
		},
		menu: {
			alignItems: "flex-start",
			justifyContent: "center",

			// height: "60%",
			//  backgroundColor: "red",
			gap: 30,
			width: wpFromPx(isTablet ? 362 : 274),
			paddingHorizontal: wpFromPx(20),
			zIndex: 101,
		},
		menuItem: {
			fontFamily: FONT_FAMILY_BOLD,
			fontSize: rfFromPx(isTablet ? 22 : 16),
			// marginBottom: 30,
			width: wpFromPx(isTablet ? 220 : 160),
			//  backgroundColor: "yellow",
			color: "rgba(121, 121, 121, 1)",
		},
	});

	return (
		<>
			<TouchableOpacity
				activeOpacity={1}
				onPress={handleClose}
				style={styles.overlay}
				{...elementProps("MenuOverlay_Close")}
			/>
			<TouchableWithoutFeedback style={styles.menuContainer} onPress={handleClose}>
				<Animated.View
					{...elementProps("Menu_AnimatedContainer")}
					style={[styles.menuContainer, { left: slideAnim }]}
				>
					<TouchableOpacity
						{...elementProps("Menu_CloseBtn")}
						onPress={handleClose}
						style={[
							styles.menuToggle,
							{ backgroundColor: app_theme?.mode == "dark" ? "rgba(35, 38, 42, 1)" : "#fff" },
						]}
					>
						<CloseIconSVG
							{...elementProps("Close_Icon_Svg")}
							color={app_theme?.mode == "dark" ? "white" : "#000"}
						/>
					</TouchableOpacity>
					<TouchableWithoutFeedback onPress={() => {}}>
						<View
							{...elementProps("Menu_Container")}
							style={[
								styles.menu,
								{ backgroundColor: app_theme?.mode == "dark" ? "rgba(35, 38, 42, 1)" : "#fff" },
							]}
						>
							{MenuObj?.map((item, index) => {
								return (
									<TouchableOpacity
										onPress={() => onPress(index)}
										key={index}
										style={{
											flexDirection: "row",
											gap: 20,
											width: wpFromPx(isTablet ? 300 : 230),
											alignItems: "center",
										}}
										{...elementProps(`MenuItem_${item.text_name.replace(/\s+/g, "")}_${index}`)}
									>
										<View {...elementProps(`MenuItemIcon_${index}`)} style={{}}>
											{item?.icon_svg}
										</View>
										<Text
											{...elementProps(`MenuItemText_${index}`)}
											style={[styles.menuItem, { flex: 1 }]}
										>
											{item?.text_name}
										</Text>
										<View style={{ transform: [{ rotate: "180deg" }] }}>
											<BackIcon color={app_theme?.mode == "dark" ? "#797979" : "#797979"} />
										</View>
									</TouchableOpacity>
								);
							})}
						</View>
					</TouchableWithoutFeedback>
				</Animated.View>
			</TouchableWithoutFeedback>
		</>
	);
};

export default MenuBarComponent;
