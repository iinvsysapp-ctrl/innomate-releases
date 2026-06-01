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

const ACTIONS = [
	{
		id: "firmware",
		title: "Firmware Update",
		desc: "Check and install the latest firmware for your smart panel",
		icon: "chip",
		iconBg: "#E6F1FB",
		iconColor: "#185FA5",
		route: "TroubleShootFirmware",
	},
	{
		id: "report",
		title: "Report Diagnose",
		desc: "Generate and send a diagnostic report to support",
		icon: "clipboard-text-outline",
		iconBg: "#FAEEDA",
		iconColor: "#854F0B",
		route: "helpSupport",
	},
];

const TroubleShootActions = (props) => {
	const navigation = useNavigation();
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { theme } = useTheme();
	const { hpFromPx, rfFromPx } = useResponsive();

	const serial_no = props?.route?.params?.serial_no;
	const Access = props?.route?.params?.Access;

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
			marginBottom: hpFromPx(32),
		},
		headerIconWrap: {
			width: 76,
			height: 76,
			borderRadius: 38,
			backgroundColor: "#E1F5EE",
			alignItems: "center",
			justifyContent: "center",
			marginBottom: 16,
		},
		headerTitle: {
			fontSize: rfFromPx(isTablet ? 22 : 19),
			fontFamily: FONT_FAMILY_BOLD,
			color: theme.colors.text,
			textAlign: "center",
		},
		headerSubtitle: {
			fontSize: rfFromPx(isTablet ? 15 : 13),
			color: theme.colors.textSecondary,
			textAlign: "center",
			marginTop: 6,
			lineHeight: 19,
			marginHorizontal: 16,
		},
		actionCard: {
			flexDirection: "row",
			alignItems: "center",
			gap: 14,
			padding: 18,
			borderRadius: 16,
			borderWidth: 0.5,
			borderColor: theme.colors.border || "#E0E0E0",
			backgroundColor: theme.colors.card || theme.colors.surface || "#FFFFFF",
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
			marginBottom: 3,
		},
		actionDesc: {
			fontSize: rfFromPx(isTablet ? 13 : 12),
			color: theme.colors.textSecondary,
			lineHeight: 17,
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
				title="Troubleshoot"
				menuItems={[]}
				showBack={true}
			/>

			<View style={styles.inner}>
				<View style={styles.headerWrap}>
					<View style={styles.headerIconWrap}>
						<MaterialCommunityIcons name="check-decagram" size={40} color="#0F6E56" />
					</View>
					<Text style={styles.headerTitle}>Diagnostics Complete</Text>
					<Text style={styles.headerSubtitle}>
						Your smart panel is connected. Choose an action to continue.
					</Text>
				</View>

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
