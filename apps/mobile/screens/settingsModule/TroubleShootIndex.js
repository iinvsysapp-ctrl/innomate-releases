import React, { useState } from "react";
import {
	View,
	Text,
	StyleSheet,
	Modal,
	TouchableOpacity,
	TouchableWithoutFeedback,
	ScrollView,
	SafeAreaView,
	Platform,
	Animated,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useSelector } from "react-redux";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";

import HeaderComponent from "../../components/header_component";
import { FONT_FAMILY_BOLD } from "../../config/theme";
import { useTheme } from "@packages/shared/theme";
import { useResponsive, wpFromPx } from "../../config/responsiveConvert";
import { MARGIN } from "@packages/shared/theme";
import { MOBILE_SCREEN_PADDING, TAB_SCREEN_PADDING } from "../../utils/Utils";

// ─── Troubleshoot option lists ─────────────────────────────────────────────────
const CONNECTIVITY_ITEMS = [
	{
		id: "1",
		title: "Server connectivity issue",
		desc: "Device cannot reach the cloud server",
		icon: "server-network-off",
		semantic: "red",
		badge: "Action needed",
		showBLEPopup: true,
	},
	{
		id: "2",
		title: "Device offline",
		desc: "Panel is not syncing with the app",
		icon: "cloud-off-outline",
		semantic: "blue",
		badge: null,
		showBLEPopup: false,
	},
];

const NETWORK_ITEMS = [
	{
		id: "3",
		title: "No internet connection",
		desc: "Device connected but internet unreachable",
		icon: "wifi-off",
		semantic: "amber",
		badge: "Common",
		showBLEPopup: false,
	},
	{
		id: "4",
		title: "Router or Wi-Fi issue",
		desc: "Cannot connect to router or DHCP failed",
		icon: "router-wireless",
		semantic: "green",
		badge: null,
		showBLEPopup: false,
	},
	{
		id: "5",
		title: "Weak or unstable signal",
		desc: "Frequent drops or slow Wi-Fi speed",
		icon: "wifi-strength-2",
		semantic: "amber",
		badge: null,
		showBLEPopup: false,
	},
];

// ─── Helper: semantic → theme-aware icon/badge colors ─────────────────────────
const getSemanticColors = (semantic, theme) => {
	switch (semantic) {
		case "red":
			return {
				iconBg: theme.colors.redSubtleBg,
				iconColor: theme.colors.red,
				badgeBg: theme.colors.redSubtleBg,
				badgeColor: theme.colors.red,
			};
		case "blue":
			return {
				iconBg: theme.colors.blueVeryLight,
				iconColor: theme.colors.blueIcon,
				badgeBg: theme.colors.blueVeryLight,
				badgeColor: theme.colors.blueIcon,
			};
		case "amber":
			return {
				iconBg: theme.colors.primaryLight,
				iconColor: theme.colors.primaryBrand,
				badgeBg: theme.colors.primaryLight,
				badgeColor: theme.colors.primaryBrand,
			};
		case "green":
		default:
			return {
				iconBg: theme.colors.greenLight,
				iconColor: theme.colors.green,
				badgeBg: theme.colors.greenLight,
				badgeColor: theme.colors.green,
			};
	}
};

// ─── BLE Info Popup ────────────────────────────────────────────────────────────
const BLEInfoPopup = ({ visible, onCancel, onProceed, theme, rfFromPx, isTablet }) => {
	const slideAnim = React.useRef(new Animated.Value(500)).current;

	React.useEffect(() => {
		if (visible) {
			Animated.spring(slideAnim, {
				toValue: 0,
				useNativeDriver: true,
				tension: 65,
				friction: 11,
			}).start();
		} else {
			Animated.timing(slideAnim, {
				toValue: 500,
				duration: 220,
				useNativeDriver: true,
			}).start();
		}
	}, [visible]);

	const s = StyleSheet.create({
		overlay: {
			flex: 1,
			backgroundColor: "rgba(0,0,0,0.55)",
			justifyContent: "flex-end",
		},
		sheet: {
			backgroundColor: theme.colors.card1,
			borderTopLeftRadius: 28,
			borderTopRightRadius: 28,
			paddingBottom: Platform.OS === "ios" ? 40 : 32,
		},
		handle: {
			width: 40,
			height: 4,
			backgroundColor: theme.colors.border,
			borderRadius: 2,
			alignSelf: "center",
			marginTop: 14,
		},
		iconWrap: {
			width: 72,
			height: 72,
			borderRadius: 36,
			backgroundColor: theme.colors.primaryLight,
			alignItems: "center",
			justifyContent: "center",
			alignSelf: "center",
			marginTop: 24,
		},
		title: {
			fontSize: rfFromPx(isTablet ? 20 : 18),
			fontFamily: FONT_FAMILY_BOLD,
			color: theme.colors.text,
			textAlign: "center",
			marginTop: 14,
			marginHorizontal: 24,
		},
		body: {
			fontSize: rfFromPx(isTablet ? 15 : 13),
			color: theme.colors.textSecondary,
			textAlign: "center",
			lineHeight: 20,
			marginTop: 10,
			marginHorizontal: 28,
		},
		infoNote: {
			flexDirection: "row",
			gap: 8,
			alignItems: "flex-start",
			marginHorizontal: 20,
			marginTop: 18,
			backgroundColor: theme.colors.primaryLight,
			borderRadius: 12,
			padding: 14,
		},
		infoNoteText: {
			flex: 1,
			fontSize: rfFromPx(isTablet ? 13 : 12),
			color: theme.colors.primaryBrand,
			lineHeight: 18,
		},
		infoNoteTextBold: {
			fontFamily: FONT_FAMILY_BOLD,
			color: theme.colors.primaryBrand,
		},
		btnRow: {
			flexDirection: "row",
			gap: 10,
			marginHorizontal: 20,
			marginTop: 22,
		},
		cancelBtn: {
			flex: 1,
			paddingVertical: 14,
			borderRadius: 30,
			alignItems: "center",
			justifyContent: "center",
			borderWidth: 1,
			borderColor: theme.colors.border,
		},
		cancelText: {
			fontSize: rfFromPx(isTablet ? 15 : 14),
			fontFamily: FONT_FAMILY_BOLD,
			color: theme.colors.textSecondary,
		},
		proceedBtn: {
			flex: 2,
			paddingVertical: 14,
			borderRadius: 30,
			flexDirection: "row",
			alignItems: "center",
			justifyContent: "center",
			gap: 8,
			backgroundColor: theme.colors.primaryBrand,
		},
		proceedText: {
			fontSize: rfFromPx(isTablet ? 15 : 14),
			fontFamily: FONT_FAMILY_BOLD,
			color: "#FFFFFF",
		},
	});

	return (
		<Modal
			visible={visible}
			transparent
			animationType="none"
			statusBarTranslucent
			onRequestClose={onCancel}
		>
			<TouchableWithoutFeedback onPress={onCancel}>
				<View style={s.overlay}>
					<TouchableWithoutFeedback onPress={() => {}}>
						<Animated.View style={[s.sheet, { transform: [{ translateY: slideAnim }] }]}>
							<View style={s.handle} />

							{/* Icon */}
							<View style={s.iconWrap}>
								<MaterialCommunityIcons
									name="bluetooth"
									size={34}
									color={theme.colors.primaryBrand}
								/>
							</View>

							{/* Title */}
							<Text style={s.title}>Enable Bluetooth to continue</Text>

							{/* Body */}
							<Text style={s.body}>
								To diagnose your server connectivity issue, the app will communicate directly with your
								smart panel using Bluetooth. Make sure Bluetooth is turned ON before you proceed.
							</Text>

							{/* Info note */}
							<View style={s.infoNote}>
								<MaterialCommunityIcons
									name="information-outline"
									size={16}
									color={theme.colors.primaryBrand}
									style={{ marginTop: 1 }}
								/>
								<Text style={s.infoNoteText}>
									If Bluetooth is not enabled,{" "}
									<Text style={s.infoNoteTextBold}>it will be turned on automatically</Text> when you
									tap Proceed. Keep your phone within{" "}
									<Text style={s.infoNoteTextBold}>5 metres</Text> of the smart panel.
								</Text>
							</View>

							{/* Buttons */}
							<View style={s.btnRow}>
								<TouchableOpacity style={s.cancelBtn} activeOpacity={0.7} onPress={onCancel}>
									<Text style={s.cancelText}>Cancel</Text>
								</TouchableOpacity>

								<TouchableOpacity style={s.proceedBtn} activeOpacity={0.8} onPress={onProceed}>
									<MaterialCommunityIcons name="bluetooth" size={18} color="#FFFFFF" />
									<Text style={s.proceedText}>Proceed</Text>
								</TouchableOpacity>
							</View>
						</Animated.View>
					</TouchableWithoutFeedback>
				</View>
			</TouchableWithoutFeedback>
		</Modal>
	);
};

// ─── Main Screen ───────────────────────────────────────────────────────────────
const TroubleShootIndex = (props) => {
	const navigation = useNavigation();
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { theme } = useTheme();
	const { hpFromPx, rfFromPx } = useResponsive();

	const serial_no = props?.route?.params?.serial_no;
	const Access = props?.route?.params?.Access;

	const [blePopupVisible, setBlePopupVisible] = useState(false);

	const handleProceed = () => {
		setBlePopupVisible(false);
		navigation.navigate("TroubleShootProgress", { serial_no, Access });
	};

	const handleItemPress = (item) => {
		if (item.showBLEPopup) {
			setBlePopupVisible(true);
		}
	};

	const styles = StyleSheet.create({
		container: {
			flex: 1,
			backgroundColor: theme.colors.background,
		},
		inner: {
			flex: 1,
			width: "100%",
			alignSelf: "center",
			paddingHorizontal: isTablet
				? wpFromPx(TAB_SCREEN_PADDING)
				: wpFromPx(MOBILE_SCREEN_PADDING),
		},
		content: { paddingBottom: 30 },
		infoBanner: {
			flexDirection: "row",
			alignItems: "flex-start",
			gap: 10,
			backgroundColor: theme.colors.primaryLight,
			borderRadius: 14,
			padding: 14,
			marginTop: hpFromPx(MARGIN),
			marginBottom: hpFromPx(24),
		},
		infoBannerText: {
			flex: 1,
			fontSize: rfFromPx(isTablet ? 14 : 13),
			color: theme.colors.textSecondary,
			lineHeight: 20,
		},
		sectionLabel: {
			fontSize: rfFromPx(isTablet ? 13 : 11),
			fontFamily: FONT_FAMILY_BOLD,
			color: theme.colors.textSecondary,
			letterSpacing: 0.8,
			marginBottom: hpFromPx(10),
		},
		cardGroup: {
			backgroundColor: theme.colors.card1,
			borderRadius: 16,
			borderWidth: 0.5,
			borderColor: theme.colors.border,
			overflow: "hidden",
			marginBottom: hpFromPx(24),
		},
		item: {
			flexDirection: "row",
			alignItems: "center",
			gap: 13,
			padding: 14,
			backgroundColor: "transparent",
		},
		itemBorder: {
			borderBottomWidth: 0.5,
			borderBottomColor: theme.colors.border,
		},
		itemIcon: {
			width: 44,
			height: 44,
			borderRadius: 12,
			alignItems: "center",
			justifyContent: "center",
		},
		itemBody: { flex: 1 },
		itemTitle: {
			fontSize: rfFromPx(isTablet ? 16 : 14),
			fontFamily: FONT_FAMILY_BOLD,
			color: theme.colors.text,
			marginBottom: 3,
		},
		itemDesc: {
			fontSize: rfFromPx(isTablet ? 13 : 12),
			color: theme.colors.textSecondary,
			lineHeight: 17,
		},
		itemRight: {
			flexDirection: "row",
			alignItems: "center",
			gap: 6,
		},
		badge: {
			borderRadius: 20,
			paddingVertical: 3,
			paddingHorizontal: 10,
		},
		badgeText: {
			fontSize: rfFromPx(isTablet ? 11 : 10),
			fontFamily: FONT_FAMILY_BOLD,
		},
	});

	const renderGroup = (items) =>
		items.map((item, index) => {
			const sc = getSemanticColors(item.semantic, theme);
			return (
				<TouchableOpacity
					key={item.id}
					activeOpacity={0.7}
					onPress={() => handleItemPress(item)}
					style={[styles.item, index < items.length - 1 && styles.itemBorder]}
				>
					<View style={[styles.itemIcon, { backgroundColor: sc.iconBg }]}>
						<MaterialCommunityIcons name={item.icon} size={22} color={sc.iconColor} />
					</View>
					<View style={styles.itemBody}>
						<Text style={styles.itemTitle}>{item.title}</Text>
						<Text style={styles.itemDesc}>{item.desc}</Text>
					</View>
					<View style={styles.itemRight}>
						{item.badge && (
							<View style={[styles.badge, { backgroundColor: sc.badgeBg }]}>
								<Text style={[styles.badgeText, { color: sc.badgeColor }]}>{item.badge}</Text>
							</View>
						)}
						<MaterialCommunityIcons
							name="chevron-right"
							size={20}
							color={theme.colors.textSecondary}
						/>
					</View>
				</TouchableOpacity>
			);
		});

	return (
		<SafeAreaView style={styles.container}>
			<HeaderComponent
				onPressTrigger={() => {}}
				navigation={navigation}
				showMenu={false}
				toggleMenu={() => {}}
				title="Troubleshooting"
				menuItems={[]}
				showBack={true}
			/>

			<View style={styles.inner}>
				<ScrollView
					keyboardShouldPersistTaps="handled"
					contentInsetAdjustmentBehavior="never"
					style={{ flex: 1 }}
					contentContainerStyle={styles.content}
				>
					{/* Info banner */}
					<View style={styles.infoBanner}>
						<MaterialCommunityIcons
							name="information-outline"
							size={18}
							color={theme.colors.primaryBrand}
							style={{ marginTop: 1 }}
						/>
						<Text style={styles.infoBannerText}>
							Select an issue below. The app will guide you step by step to restore your smart panel.
						</Text>
					</View>

					<Text style={styles.sectionLabel}>CONNECTIVITY</Text>
					<View style={styles.cardGroup}>{renderGroup(CONNECTIVITY_ITEMS)}</View>

					<Text style={styles.sectionLabel}>NETWORK</Text>
					<View style={styles.cardGroup}>{renderGroup(NETWORK_ITEMS)}</View>
				</ScrollView>
			</View>

			<BLEInfoPopup
				visible={blePopupVisible}
				onCancel={() => setBlePopupVisible(false)}
				onProceed={handleProceed}
				theme={theme}
				rfFromPx={rfFromPx}
				isTablet={isTablet}
			/>
		</SafeAreaView>
	);
};

export default TroubleShootIndex;
