import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useSelector } from "react-redux";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { useTheme } from "@packages/shared/theme";
import { useResponsive, wpFromPx } from "../../config/responsiveConvert";
import { FONT_FAMILY_BOLD } from "../../config/theme";
import HeaderComponent from "../../components/header_component";
import { MOBILE_SCREEN_PADDING, TAB_SCREEN_PADDING } from "../../utils/Utils";
import { MARGIN } from "@packages/shared/theme";

const TroubleShootActions = (props) => {
	const navigation = useNavigation();
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { theme } = useTheme();
	const { hpFromPx, rfFromPx } = useResponsive();

	const serial_no = props?.route?.params?.serial_no;
	const Access = props?.route?.params?.Access;

	const ACTIONS = [
		{
			id: "firmware",
			title: "Firmware Update",
			desc: "Check and install the latest firmware for your smart panel",
			icon: "cloud-upload-outline",
			iconBg: theme.colors.blueVeryLight,
			iconColor: theme.colors.blueIcon,
			route: "TroubleShootFirmware",
		},
		{
			id: "report",
			title: "Report Diagnose",
			desc: "Generate and send a diagnostic report to support",
			icon: "file-document-outline",
			iconBg: theme.colors.primaryLight,
			iconColor: theme.colors.primaryBrand,
			route: "helpSupport",
		},
	];

	const styles = StyleSheet.create({
		container: { flex: 1, backgroundColor: theme.colors.background },
		inner: {
			flex: 1,
			paddingHorizontal: isTablet
				? wpFromPx(TAB_SCREEN_PADDING)
				: wpFromPx(MOBILE_SCREEN_PADDING),
		},
		headerWrap: {
			alignItems: "center",
			marginTop: hpFromPx(MARGIN),
			marginBottom: hpFromPx(36),
		},
		// Outer glow ring
		headerGlowRing: {
			width: 96,
			height: 96,
			borderRadius: 48,
			backgroundColor: theme.colors.greenLight,
			alignItems: "center",
			justifyContent: "center",
			marginBottom: 20,
		},
		// Inner filled circle
		headerIconInner: {
			width: 72,
			height: 72,
			borderRadius: 36,
			backgroundColor: theme.colors.green,
			alignItems: "center",
			justifyContent: "center",
		},
		headerTitle: {
			fontSize: rfFromPx(isTablet ? 24 : 20),
			fontFamily: FONT_FAMILY_BOLD,
			color: theme.colors.text,
			textAlign: "center",
		},
		headerSubtitle: {
			fontSize: rfFromPx(isTablet ? 15 : 13),
			color: theme.colors.textSecondary,
			textAlign: "center",
			marginTop: 8,
			lineHeight: 20,
			marginHorizontal: 16,
		},
		actionCard: {
			flexDirection: "row",
			alignItems: "center",
			gap: 14,
			padding: 18,
			borderRadius: 18,
			borderWidth: 0.5,
			borderColor: theme.colors.border,
			backgroundColor: theme.colors.card1,
			marginBottom: hpFromPx(14),
		},
		actionIconWrap: {
			width: 52,
			height: 52,
			borderRadius: 14,
			alignItems: "center",
			justifyContent: "center",
		},
		actionBody: { flex: 1 },
		actionTitle: {
			fontSize: rfFromPx(isTablet ? 17 : 15),
			fontFamily: FONT_FAMILY_BOLD,
			color: theme.colors.text,
			marginBottom: 4,
		},
		actionDesc: {
			fontSize: rfFromPx(isTablet ? 13 : 12),
			color: theme.colors.textSecondary,
			lineHeight: 18,
		},
	});

	const handlePress = (action) => {
		if (action.id === "firmware") {
			navigation.navigate(action.route, { serial_no, Access });
		} else {
			navigation.navigate(action.route);
		}
	};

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
				{/* Success header */}
				<View style={styles.headerWrap}>
					<View style={styles.headerGlowRing}>
						<View style={styles.headerIconInner}>
							<MaterialCommunityIcons name="check" size={38} color="#FFFFFF" />
						</View>
					</View>
					<Text style={styles.headerTitle}>Diagnostics Complete</Text>
					<Text style={styles.headerSubtitle}>
						Your smart panel is connected.{"\n"}Choose an action to continue.
					</Text>
				</View>

				{/* Action cards */}
				{ACTIONS.map((action) => (
					<TouchableOpacity
						key={action.id}
						style={styles.actionCard}
						activeOpacity={0.7}
						onPress={() => handlePress(action)}
					>
						<View style={[styles.actionIconWrap, { backgroundColor: action.iconBg }]}>
							<MaterialCommunityIcons name={action.icon} size={26} color={action.iconColor} />
						</View>
						<View style={styles.actionBody}>
							<Text style={styles.actionTitle}>{action.title}</Text>
							<Text style={styles.actionDesc}>{action.desc}</Text>
						</View>
						<MaterialCommunityIcons
							name="chevron-right"
							size={22}
							color={theme.colors.textSecondary}
						/>
					</TouchableOpacity>
				))}
			</View>
		</SafeAreaView>
	);
};

export default TroubleShootActions;
