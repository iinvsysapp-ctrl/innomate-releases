import React, { useRef, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View, Modal } from "react-native";
import { useSelector } from "react-redux";
import { FONT_FAMILY_BOLD } from "../config/theme";
import MenuIconSVG from "../assets/Svg/MenuIconSVG";
import { rfFromPx } from "../config/responsiveConvert";
import { ArrowIcon, useTheme, elementProps } from "@packages/shared";
import { certStorageURL } from "../constants";

const HeaderComponent = ({
	navigation,
	title = "",
	Component = null,
	onPressTrigger,
	menuIcon,
	onBackPress,
	menuAvailable = true,
	menuItems = [],
	showBack = true,
	error = null,
	onClickMenu = false,
}) => {
	const { theme } = useTheme();
	const isTablet = useSelector((state) => state.ui_state.isTablet);

	const MenuIconComponent = menuIcon;

	// ── Menu State ───────────────────────────────────────────
	const [menuOpen, setMenuOpen] = useState(false);
	const [menuPos, setMenuPos] = useState({ top: 0, right: 0 });
	const menuIconRef = useRef(null);

	const openMenu = () => {
		if (!menuIconRef.current) return;

		if (onClickMenu?.()) {
			return;
		}

		menuIconRef.current.measureInWindow((x, y, width, height) => {
			setMenuPos({
				top: y + height + 6,
				right: 16,
			});
			setMenuOpen(true);
		});
	};

	// ── Styles ───────────────────────────────────────────────
	const styles = StyleSheet.create({
		header: {
			width: "100%",
			height: 50,
			justifyContent: "center",
			alignSelf: "center",
			// zIndex: 10,
		},
		left: {
			position: "absolute",
			left: 0,
			height: "100%",
			justifyContent: "center",
			alignItems: "center",
			width: 50,
			zIndex: 10,
			elevation: 10,
		},
		right: {
			position: "absolute",
			right: 20,
			height: "100%",
			justifyContent: "center",
			paddingHorizontal: 10,
		},
		center: {
			flex: 1,
			alignItems: "center",
			paddingHorizontal: 30,
			justifyContent: "center",
		},
		title: {
			fontSize: title.length <= 8 ? rfFromPx(isTablet ? 32 : 18) : rfFromPx(isTablet ? 23 : 18),
			fontFamily: FONT_FAMILY_BOLD,
			textAlign: "center",
			fontSize: rfFromPx(22),
		},
	});

	return (
		<>
			<View style={[styles.header, { backgroundColor: theme.colors.background }]}>
				{/* LEFT — Back */}
				{showBack ? (
					<TouchableOpacity
						{...elementProps("HeaderComponent_Button1")}
						hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }}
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
				) : null}

				{/* CENTER — Title */}
				<View style={styles.center}>
					<Text
						numberOfLines={2}
						adjustsFontSizeToFit
						minimumFontScale={0.7}
						style={[styles.title, { color: theme.colors.textPrimary }]}
					>
						{title}
					</Text>
				</View>

				{/* RIGHT — Menu */}

				{error == null && (
					<View style={styles.right}>
						{menuAvailable && menuItems.length > 0 && (
							<TouchableOpacity
								{...elementProps("HeaderComponent_OpenMenu_Button")}
								ref={menuIconRef}
								onPress={openMenu}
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
				)}
			</View>

			{/* ── Global Menu Modal ───────────────────────────── */}
			<Modal
				visible={menuOpen}
				transparent
				animationType="fade"
				onRequestClose={() => setMenuOpen(false)}
			>
				{/* Backdrop */}
				<View style={StyleSheet.absoluteFillObject} pointerEvents="box-none">
					<TouchableOpacity
						{...elementProps("HeaderComponent_Button3")}
						style={{ flex: 1 }}
						activeOpacity={1}
						onPress={() => setMenuOpen(false)}
					/>
				</View>

				{/* Menu */}
				<View
					style={{
						position: "absolute",
						top: menuPos.top,
						right: menuPos.right,
						minWidth: 160,
						borderRadius: 14,
						borderWidth: 1,
						overflow: "hidden",
						backgroundColor: theme.colors.card1,
						borderColor: theme.colors.divider1,
						shadowColor: "#000",
						shadowOffset: { width: 0, height: 4 },
						shadowOpacity: 0.12,
						shadowRadius: 12,
						elevation: 10,
					}}
				>
					{menuItems.map((item, i) => {
						const IconComponent = item.icon;

						return (
							<TouchableOpacity
								{...elementProps("HeaderComponent_Button4")}
								key={item.label}
								onPress={() => {
									setMenuOpen(false);
									item.onPress?.();
								}}
								style={{
									flexDirection: "row", // ✅ important
									alignItems: "center",
									paddingHorizontal: 18,
									paddingVertical: 14,
								}}
							>
								{/* Icon */}
								{IconComponent && (
									<View {...elementProps("header_component_Container")} style={{ marginRight: 10 }}>
										<IconComponent width={18} height={18} color={theme.colors.text} />
									</View>
								)}

								{/* Label */}
								<Text style={{ color: theme.colors.text, fontSize: 14 }}>{item.label}</Text>
							</TouchableOpacity>
						);
					})}
				</View>
			</Modal>
		</>
	);
};

export default HeaderComponent;
