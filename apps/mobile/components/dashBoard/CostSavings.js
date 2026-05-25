// components/dashBoard/CostSavings.jsx

import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { hpFromPx, rfFromPx, wpFromPx } from "../../config/responsiveConvert";
import { ArrowIcon, SettingsIcon, useTheme, elementProps } from "@packages/shared";
import { useNavigation } from "@react-navigation/native";

// ─── Coin stack icon (SVG via react-native-svg) ──────────────────────────────
// If you don't already have react-native-svg installed, replace this with an
// emoji or icon font fallback — but RN strongly recommends react-native-svg.
import Svg, { Ellipse, SvgText as SvgTextEl } from "react-native-svg";
import BottomPopup from "../BottomPopup";
import CostConfigSheet from "../costSavings/CostConfigSheet";

const CoinIcon = ({ size = 40 }) => (
	<Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
		<Ellipse cx="16" cy="24" rx="10" ry="4" fill="rgba(201,163,95,0.18)" />
		<Ellipse cx="16" cy="20" rx="10" ry="4" fill="rgba(201,163,95,0.28)" />
		<Ellipse cx="16" cy="16" rx="10" ry="4" fill="rgba(201,163,95,0.4)" />
		<Ellipse cx="16" cy="12" rx="10" ry="4" fill="rgba(201,163,95,0.55)" />
		<Ellipse cx="16" cy="8" rx="10" ry="4" fill="rgba(201,163,95,0.75)" />
		<Ellipse cx="16" cy="8" rx="10" ry="4" stroke="rgba(201,163,95,0.9)" strokeWidth="1" />
	</Svg>
);

// ─── Savings row (single month) ───────────────────────────────────────────────

const SavingsRow = ({ item, theme }) => {
	const isUp = item.trendUp;
	const tintColor = isUp ? theme.colors.green ?? "#16A34A" : theme.colors.red ?? "#DC2626";
	const bgColor = isUp
		? theme.colors.greenLight ?? "#DCFCE7"
		: theme.colors.redSubtleBg ?? "#FEE2E2";
	const badgeBg = isUp
		? theme.colors.greenHierarchy1 ?? "#BBF7D0"
		: theme.colors.redFade ?? "#FECACA";

	return (
		<View style={[styles.row, { backgroundColor: bgColor }]}>
			<View style={styles.rowTop}>
				<Text style={[styles.monthLabel, { color: tintColor }]}>{item.month}</Text>
				<View style={styles.trendWrap}>
					<View style={styles.trendRow}>
						<Text style={[styles.trendIcon, { color: tintColor }]}>{isUp ? "↗" : "↘"}</Text>
						<View style={[styles.trendBadge, { backgroundColor: badgeBg }]}>
							<Text style={[styles.trendText, { color: tintColor }]}>{item.trend}</Text>
						</View>
					</View>
					{!!item.vs && (
						<Text style={[styles.vsText, { color: theme.colors.textSecondary }]}>{item.vs}</Text>
					)}
				</View>
			</View>

			<View style={styles.amountRow}>
				<Text style={[styles.amount, { color: tintColor }]}>{item.amount}</Text>
				{!!item.label && (
					<Text style={[styles.statusLabel, { color: tintColor }]}>{item.label}</Text>
				)}
			</View>
		</View>
	);
};

// ─── Empty state: no tariff configured ───────────────────────────────────────

const NoConfigState = ({ theme, isDark, onConfigure }) => (
	<View style={styles.emptyWrap}>
		<CoinIcon size={48} />

		<View style={{ alignItems: "center", maxWidth: wpFromPx(240) }}>
			<Text style={[styles.emptyTitle, { color: isDark ? "rgba(255,255,255,0.85)" : "#92620a" }]}>
				No Cost Configuration
			</Text>
			<Text
				style={[
					styles.emptySub,
					{ color: isDark ? "rgba(255,255,255,0.55)" : "rgba(146,98,10,0.72)" },
				]}
			>
				Set up energy cost slabs to start tracking your monthly savings automatically.
			</Text>
		</View>

		<TouchableOpacity
			{...elementProps("CostSavings_Configure_Button")}
			onPress={onConfigure}
			activeOpacity={0.85}
			style={[
				styles.configBtn,
				{
					borderColor: "rgba(201,163,95,0.7)",
					backgroundColor: isDark ? "rgba(201,163,95,0.16)" : "rgba(201,163,95,0.18)",
				},
			]}
		>
			<SettingsIcon color={isDark ? "rgba(255,220,130,0.95)" : "#7a500a"} height={14} />
			<Text
				style={[styles.configBtnText, { color: isDark ? "rgba(255,220,130,0.95)" : "#7a500a" }]}
			>
				Configure Now
			</Text>
		</TouchableOpacity>
	</View>
);

// ─── Header ───────────────────────────────────────────────────────────────────

const SectionHeader = ({ theme, showViewMore, onViewMore }) => (
	<View style={styles.header}>
		<View style={{ flex: 1 }}>
			<Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>Cost Savings</Text>
			<Text style={[styles.sectionSub, { color: theme.colors.textSecondary }]}>
				Monthly overview
			</Text>
		</View>
		{showViewMore && (
			<TouchableOpacity
				{...elementProps("CostSavings_ViewMore_Button")}
				style={styles.viewMoreBtn}
				activeOpacity={0.7}
				onPress={onViewMore}
			>
				<Text style={[styles.viewMoreText, { color: theme.colors.primaryBrand }]}>View More</Text>
				<ArrowIcon height={10} color={theme.colors.primaryBrand} direction="right" />
			</TouchableOpacity>
		)}
	</View>
);

// ─── Main ─────────────────────────────────────────────────────────────────────

export default function CostSavings({ data, onConfigure }) {
	const { theme } = useTheme();
	const navigation = useNavigation();
	const isDark = theme.mode === "dark";

	const isLoading = data === undefined;
	const noConfig = data === null;

	return (
		<>
			<View
				{...elementProps("CostSavings_Container")}
				style={[
					styles.section,
					{
						backgroundColor: theme.colors.card1,
						borderColor: isDark ? "rgba(201,163,95,0.22)" : "rgba(201,163,95,0.38)",
					},
				]}
			>
				<SectionHeader
					theme={theme}
					showViewMore={!isLoading && !noConfig}
					onViewMore={() => navigation.navigate("CostSavings")}
				/>

				{isLoading ? null : noConfig ? (
					<NoConfigState theme={theme} isDark={isDark} onConfigure={onConfigure} />
				) : (
					<View style={styles.rows}>
						{(Array.isArray(data) ? data : []).map((item, i) => (
							<SavingsRow key={i} item={item} theme={theme} />
						))}
					</View>
				)}
			</View>
		</>
	);
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
	section: {
		marginBottom: hpFromPx(16),
		borderRadius: wpFromPx(20),
		padding: wpFromPx(16),
		borderWidth: 1,
	},

	header: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "flex-start",
		marginBottom: hpFromPx(14),
	},
	sectionTitle: {
		fontSize: rfFromPx(20),
		fontWeight: "700",
		letterSpacing: -0.3,
	},
	sectionSub: {
		fontSize: rfFromPx(11),
		marginTop: hpFromPx(2),
	},
	viewMoreBtn: {
		flexDirection: "row",
		alignItems: "center",
		gap: wpFromPx(4),
		paddingTop: hpFromPx(2),
	},
	viewMoreText: {
		fontSize: rfFromPx(12),
		fontWeight: "600",
	},

	// Savings rows
	rows: {
		gap: hpFromPx(10),
	},
	row: {
		borderRadius: wpFromPx(14),
		padding: wpFromPx(14),
	},
	rowTop: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "flex-start",
		marginBottom: hpFromPx(8),
	},
	monthLabel: {
		fontSize: rfFromPx(11),
		fontWeight: "800",
		letterSpacing: 0.8,
		textTransform: "uppercase",
	},
	trendWrap: {
		alignItems: "flex-end",
		gap: hpFromPx(2),
	},
	trendRow: {
		flexDirection: "row",
		alignItems: "center",
		gap: wpFromPx(4),
	},
	trendIcon: {
		fontSize: rfFromPx(16),
		fontWeight: "700",
	},
	trendBadge: {
		paddingHorizontal: wpFromPx(8),
		paddingVertical: hpFromPx(2),
		borderRadius: wpFromPx(6),
	},
	trendText: {
		fontSize: rfFromPx(11),
		fontWeight: "700",
	},
	vsText: {
		fontSize: rfFromPx(10),
	},
	amountRow: {
		flexDirection: "row",
		alignItems: "baseline",
		gap: wpFromPx(8),
	},
	amount: {
		fontSize: rfFromPx(26),
		fontWeight: "800",
		letterSpacing: -0.5,
	},
	statusLabel: {
		fontSize: rfFromPx(13),
		fontWeight: "600",
	},

	// Empty state
	emptyWrap: {
		alignItems: "center",
		gap: hpFromPx(12),
		paddingVertical: hpFromPx(22),
		paddingHorizontal: wpFromPx(20),
	},
	emptyTitle: {
		fontSize: rfFromPx(14),
		fontWeight: "700",
		letterSpacing: -0.2,
		marginBottom: hpFromPx(4),
		textAlign: "center",
	},
	emptySub: {
		fontSize: rfFromPx(11.5),
		lineHeight: rfFromPx(17),
		textAlign: "center",
	},
	configBtn: {
		flexDirection: "row",
		alignItems: "center",
		gap: wpFromPx(6),
		paddingHorizontal: wpFromPx(20),
		paddingVertical: hpFromPx(9),
		borderRadius: wpFromPx(999),
		borderWidth: 1.5,
		marginTop: hpFromPx(2),
	},
	configBtnText: {
		fontSize: rfFromPx(12),
		fontWeight: "700",
		letterSpacing: 0.2,
	},
});
