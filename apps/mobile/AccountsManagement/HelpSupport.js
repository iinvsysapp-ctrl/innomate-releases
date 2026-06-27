import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Linking } from "react-native";

import Ionicons from "react-native-vector-icons/Ionicons";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";
import { useSelector } from "react-redux";
import { MARGIN, useTheme } from "@innomate/theme";

import { useResponsive } from "../config/responsiveConvert";
import { FONT_FAMILY_BOLD, FONT_FAMILY_REGULAR, TEXT_FONT_SIZE } from "../config/theme";
import qs from "qs";

import UpArrowSvg from "./HelpSupportSvg/UpArrowSvg";
import DownArrowSvg from "./HelpSupportSvg/DownArrowSvg";
import BackIcon_Component from "./Components/back_icon";
import RightArrowSVG from "./HelpSupportSvg/RightArrowSvg";
import { elementProps, APP_CONFIG } from "@packages/shared";
import HeaderComponent from "../components/header_component";
import { MOBILE_SCREEN_PADDING } from "../utils/Utils";
import { BORDER_RADIUS } from "@packages/shared/theme/base/spacing";
import ButtonComponent from "../components/btn_Component";

const FAQ_DATA = [
	{
		question: "Does the Smart switch board track energy usage?",
		answer:
			"Yes. It shows real-time and history of power consumption data, helping you monitor and reduce your energy usage.",
	},
	{
		question: "Can I control the smart switch board remotely?",
		answer: "Yes, you can control the socket using the mobile app via Wi-Fi from anywhere.",
	},
	{
		question: "Does the smart switch board scheduling?",
		answer: "Yes, you can set timers and schedules through the app easily.",
	},
	{
		question: "Can I monitor power consumption?",
		answer:
			"Yes, the smart switch board provides real-time energy usage data, helping you track your power consumption.",
	},
	{
		question: "Will the settings be saved after a power outage?",
		answer:
			"Yes, the smart switch borad saves your settings and resumes normal operation once power is restored.",
	},
];

const HelpSupport = ({ navigation }) => {
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { theme } = useTheme();
	const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();
	const [expandedIndex, setExpandedIndex] = useState(null);

	const toggleExpand = (index) => {
		setExpandedIndex(index === expandedIndex ? null : index);
	};

	const userGuide = () => {
		// Opens the user-manual PDF in the device browser / PDF viewer.
		// (In-app WebView+PDF.js viewer is paused — see git stash "userguide-webview-pdfjs".)
		const manualUrl = `${(APP_CONFIG.MANUAL_URL || "").trim()}5_user_manual.pdf`;
		Linking.openURL(manualUrl);
	};

	const query = qs.stringify({
		subject: "Queries",
		body: "",
	});

	let SUPPORT_MAIL_ID = "mailto:support@iinvsys.com";
	const querySubmit = async () => {
		if (query.length) {
			SUPPORT_MAIL_ID += `?${query}`;
		}
		Linking.openURL(SUPPORT_MAIL_ID);
	};
	const openWarrantyPage = () => {
		Linking.openURL("https://iinvsys.com/productregistration");
	};

	const styles = StyleSheet.create({
		container: {
			// padding: 16,
			width: "100%",
			alignSelf: "center",
			//   backgroundColor: "#fff",
			marginTop: MARGIN,
		},
		header: {
			fontSize: rfFromPx(TEXT_FONT_SIZE),
			fontFamily: FONT_FAMILY_BOLD,

			// marginBottom: hpFromPx(16),
			textAlign: "center",
			color: "#333",
		},
		section: {
			alignSelf: "center",
			width: "100%",
			marginBottom: hpFromPx(18),
			paddingHorizontal: wpFromPx(MOBILE_SCREEN_PADDING),
		},
		subHeader: {
			fontSize: rfFromPx(isTablet ? 22 : 16),
			fontFamily: FONT_FAMILY_BOLD,
			marginBottom: hpFromPx(isTablet ? 34 : 16),
			//   color: "#333",
		},
		accordionHeader: {
			flexDirection: "row",
			justifyContent: "space-between",
			paddingVertical: hpFromPx(15),

			borderColor: "#ccc",
		},
		accordionTitle: {
			fontSize: rfFromPx(isTablet ? 18 : 14),
			fontFamily: FONT_FAMILY_REGULAR,

			color: "#333",
			flex: 1,
		},
		accordionContent: {
			fontSize: rfFromPx(isTablet ? 16 : 14),
			color: "#555",
			marginVertical: hpFromPx(8),
			// paddingLeft: wpFromPx(8),
			fontFamily: FONT_FAMILY_REGULAR,
			fontWeight: "400",
		},
		emailLinkRow: {
			flexDirection: "row",
			alignItems: "center",
			gap: 8,
			paddingVertical: 12,
			paddingHorizontal: MOBILE_SCREEN_PADDING,
			borderWidth: 1,
			borderColor: theme.colors.primaryBrand,
			borderRadius: BORDER_RADIUS.sm,
			backgroundColor: "transparent",
		},
		emailLinkLabel: {
			fontSize: 14,
			color: theme.colors.textSecondary,
			flex: 1,
		},
		emailLinkAddress: {
			fontSize: 13,
			color: theme.colors.primaryBrand,
			textDecorationLine: "underline",
		},
		card: {
			borderWidth: 1,

			borderRadius: BORDER_RADIUS.sm,
			padding: hpFromPx(15),
			width: "100%",
			alignSelf: "center",
			flexDirection: "row",
			alignItems: "center",
			justifyContent: "space-between",
			// marginBottom: hpFromPx(8),
		},
		cardText: {
			color: "#6c4f2f",
			marginLeft: wpFromPx(8),
			fontFamily: FONT_FAMILY_REGULAR,
			fontSize: rfFromPx(isTablet ? 18 : 14),
			flex: 1,
		},
		rightTextDark: {
			color: "#6c4f2f",
			fontFamily: FONT_FAMILY_REGULAR,
			fontSize: rfFromPx(isTablet ? 18 : 14),
		},
		para: {
			fontSize: rfFromPx(isTablet ? 18 : 14),
			color: "#797979",
			textAlign: "center",
			marginBottom: hpFromPx(isTablet ? 44 : 21),
			width: "100%",
			alignSelf: "center",
			fontFamily: FONT_FAMILY_REGULAR,
			paddingHorizontal: MOBILE_SCREEN_PADDING,
		},
	});

	return (
		<View
			{...elementProps("HelpSupport_SafeAreaView")}
			style={{
				flex: 1,
				backgroundColor: theme.colors.background,
			}}
		>
			<HeaderComponent
				navigation={navigation}
				title={"Help & Support"}
				onBackPress={() => navigation.pop()}
			/>
			<ScrollView
				{...elementProps("HelpSupport_ScrollView")}
				showsVerticalScrollIndicator={false}
				style={[
					styles.container,
					{
						backgroundColor: theme.colors.background,
					},
				]}
			>
				<View {...elementProps("HelpSupport_FAQSection")} style={styles.section}>
					<Text
						{...elementProps("HelpSupport_FAQHeader")}
						style={[
							styles.subHeader,
							{
								color: theme.colors.text,
							},
						]}
					>
						FAQ
					</Text>

					{FAQ_DATA.map((item, index) => (
						<View key={index} {...elementProps(`HelpSupport_FAQItemWrapper_${index}`)}>
							<TouchableOpacity
								{...elementProps(`HelpSupport_FAQItem_${index}`)}
								style={styles.accordionHeader}
								onPress={() => toggleExpand(index)}
							>
								<Text
									{...elementProps(`HelpSupport_FAQQuestion_${index}`)}
									style={[
										styles.accordionTitle,
										{
											color: theme.colors.text,
										},
									]}
								>
									{item.question}
								</Text>
								{expandedIndex === index ? <UpArrowSvg /> : <DownArrowSvg />}
							</TouchableOpacity>
							{expandedIndex === index && item.answer !== "" && (
								<Text
									{...elementProps(`HelpSupport_FAQAnswer_${index}`)}
									style={[
										styles.accordionContent,
										{
											color: "#797979",
										},
									]}
								>
									{item.answer}
								</Text>
							)}
						</View>
					))}
					<TouchableOpacity
						{...elementProps("HelpSupport_Button")}
						style={styles.accordionHeader}
						onPress={() => userGuide()}
					>
						<Text
							style={[
								styles.accordionTitle,
								{
									color: theme.colors.textPrimary,
								},
							]}
						>
							More help? View full guide.
						</Text>
						<RightArrowSVG />
					</TouchableOpacity>
				</View>

				<View {...elementProps("HelpSupport_ContactSection")} style={styles.section}>
					<Text
						{...elementProps("HelpSupport_ContactHeader")}
						style={[
							styles.subHeader,
							{
								color: theme.colors.textPrimary,
							},
						]}
					>
						Contact Support
					</Text>

					<TouchableOpacity
						{...elementProps("HelpSupport_EmailLink")}
						style={styles.emailLinkRow}
						onPress={querySubmit}
						activeOpacity={0.6}
					>
						<Ionicons name="mail-outline" size={20} color={theme.colors.primaryBrand} />

						<Text {...elementProps("HelpSupport_EmailText")} style={styles.emailLinkLabel}>
							Email us
						</Text>
						<Text {...elementProps("HelpSupport_EmailAddress")} style={styles.emailLinkAddress}>
							support@iinvsys.com
						</Text>
					</TouchableOpacity>
				</View>

				<View {...elementProps("HelpSupport_WarrantySection")} style={styles.section}>
					<Text
						{...elementProps("HelpSupport_WarrantyHeader")}
						style={[
							styles.subHeader,
							{
								color: theme.colors.textPrimary,
							},
						]}
					>
						Warranty Information
					</Text>

					<TouchableOpacity
						{...elementProps("HelpSupport_WarrantyButton")}
						style={[styles.card, { borderColor: theme.colors.primaryBrand }]}
						onPress={openWarrantyPage}
					>
						<MaterialIcons
							name="description"
							size={isTablet ? 30 : 20}
							color={theme.colors.primaryBrand}
						/>
						<Text
							{...elementProps("HelpSupport_WarrantyText")}
							style={[
								styles.cardText,
								{
									color: theme.colors.textSecondary,
								},
							]}
						>
							File Warranty claim
						</Text>
						<RightArrowSVG {...elementProps("HelpSupport_WarrantyArrow")} />
					</TouchableOpacity>
				</View>
				<View
					{...elementProps("HelpSupport_FixedFooter")}
					style={{
						paddingVertical: hpFromPx(isTablet ? 24 : 10),
						alignItems: "center",
						backgroundColor: theme.colors.background,
					}}
				>
					<Text
						{...elementProps("HelpSupport_InfoParagraph")}
						style={[
							styles.para,
							{
								color: theme.colors.textSecondary,
								marginBottom: hpFromPx(isTablet ? 26 : 22),
							},
						]}
					>
						We are constantly improving our application and we value your precious feedbacks. If you
						are facing any issue while using our application, please write to us.
					</Text>

					{/* <TouchableOpacity
						{...elementProps("HelpSupport_MoreInfoButton")}
						style={[styles.infoButton, { backgroundColor: theme.colors.primaryBrand }]}
						onPress={() => {
							navigation.navigate("reportScreen");
							//  Linking.openURL("https://iinvsys.com/support");
						}}
					>
						<Text
							{...elementProps("HelpSupport_MoreInfoText")}
							style={[
								styles.infoButtonText,
								{
									color: "#FFFFFF",
									fontFamily: FONT_FAMILY_REGULAR,
								},
							]}
						>
							Help with more info
						</Text>
					</TouchableOpacity> */}
					<ButtonComponent
						{...elementProps("HelpSupport_MoreInfoButton")}
						buttonName={"Help with more info"}
						onPress={() => {
							navigation.navigate("reportScreen");
						}}
					/>
				</View>
			</ScrollView>
		</View>
	);
};

export default HelpSupport;
