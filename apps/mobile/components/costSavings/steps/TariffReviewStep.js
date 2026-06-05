// components/dashBoard/CostSavings/steps/TariffReviewStep.jsx

import React, { useCallback, useEffect, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from "react-native";
import { getEnergyCost, LocationIcon } from "@packages/shared";
import Svg, { Path } from "react-native-svg";

const EditPencilIcon = ({ color = "#C9A35F", size = 11 }) => (
	<Svg width={size} height={size} viewBox="0 0 24 24" fill="none"
		stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
		<Path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
		<Path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
	</Svg>
);
import { hpFromPx, rfFromPx, wpFromPx } from "../../../config/responsiveConvert";

const CURRENCY_SYMBOL = { INR: "₹", USD: "$", EUR: "€", AED: "د.إ" };
const sym = (c) => CURRENCY_SYMBOL[c] ?? c;

const formatDate = (val) => {
	if (!val) return "—";
	const d = new Date(val);
	if (isNaN(d)) return "—";
	return d.toLocaleDateString(undefined, { month: "short", year: "numeric" });
};

// ─── Tariff card ──────────────────────────────────────────────────────────────

const MONTH_NAMES_SHORT = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

const TariffCard = ({ item, expanded, onToggle, onEdit, theme }) => {
	const { currency, slabs = [], location_name, location_path, month: tariffMonth, year: tariffYear, createdAt, updatedAt } = item;

	// Billing month from month/year — not updatedAt (which causes all tariffs to show the same month)
	const dateStr = (tariffMonth && tariffYear)
		? `${MONTH_NAMES_SHORT[(tariffMonth - 1) % 12]} ${tariffYear}`
		: formatDate(updatedAt ?? createdAt);

	// location_path may be an array ["Vhh"] or a string — join with " › "
	const locationDisplay = Array.isArray(location_path)
		? location_path.join(" › ")
		: (location_path ?? location_name ?? null);

	return (
		<View
			style={[
				styles.card,
				{
					backgroundColor: theme.colors.cardPassive,
					borderColor: theme.colors.divider1,
				},
			]}
		>
			{/* Header row */}
			<View style={styles.cardHeader}>
				<View style={[styles.iconBox, { backgroundColor: "rgba(201,146,42,0.12)" }]}>
					<Text style={{ fontSize: rfFromPx(14), color: theme.colors.primaryBrand }}>⚡</Text>
				</View>

				<View style={{ flex: 1 }}>
					<View style={styles.locationRow}>
						<LocationIcon color={theme.colors.primaryBrand} size={11} />
						<Text style={[styles.locationName, { color: theme.colors.textPrimary }]} numberOfLines={1}>
							{locationDisplay ?? "All locations"}
						</Text>
					</View>
					<View style={styles.metaRow}>
						<View style={[styles.currencyPill, { backgroundColor: "rgba(201,146,42,0.1)" }]}>
							<Text style={[styles.currencyText, { color: theme.colors.primaryBrand }]}>
								{sym(currency)} {currency}
							</Text>
						</View>
						<Text style={[styles.metaText, { color: theme.colors.textSecondary }]}>{dateStr}</Text>
						<Text style={[styles.metaText, { color: theme.colors.textSecondary }]}>
							{slabs.length} slab{slabs.length !== 1 ? "s" : ""}
						</Text>
					</View>
				</View>

				{/* Edit button */}
				<TouchableOpacity
					onPress={() => onEdit?.(item)}
					hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
					style={[
						styles.expandBtn,
						{
							borderColor: `${theme.colors.primaryBrand}55`,
							backgroundColor: `${theme.colors.primaryBrand}12`,
						},
					]}
				>
					<EditPencilIcon size={11} color={theme.colors.primaryBrand} />
				</TouchableOpacity>

				{/* Expand button */}
				<TouchableOpacity
					onPress={onToggle}
					hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
					style={[
						styles.expandBtn,
						{
							borderColor: theme.colors.divider1,
							backgroundColor: theme.colors.card1,
						},
					]}
				>
					<Text style={{ color: theme.colors.textSecondary, fontSize: rfFromPx(12) }}>
						{expanded ? "▲" : "▼"}
					</Text>
				</TouchableOpacity>
			</View>

			{/* Expanded slab table */}
			{expanded && (
				<View style={[styles.slabTable, { borderTopColor: theme.colors.divider1 }]}>
					<View style={styles.slabHeader}>
						<Text style={[styles.slabHeaderText, { color: theme.colors.textSecondary }]}>FROM</Text>
						<Text style={[styles.slabHeaderText, { color: theme.colors.textSecondary }]}>TO</Text>
						<Text style={[styles.slabHeaderText, { color: theme.colors.textSecondary }]}>RATE</Text>
					</View>
					{slabs.map((s, idx) => (
						<View key={idx} style={[styles.slabRow, { borderTopColor: theme.colors.divider1 }]}>
							<Text style={[styles.slabCell, { color: theme.colors.textPrimary }]}>
								{s.from_kwh ?? 0}
							</Text>
							<Text style={[styles.slabCell, { color: theme.colors.textPrimary }]}>
								{s.to_kwh === null ? "∞" : s.to_kwh}
							</Text>
							<Text
								style={[
									styles.slabCell,
									{
										color: theme.colors.primaryBrand,
										fontWeight: "700",
									},
								]}
							>
								{sym(currency)} {Number(s.cost_per_kwh).toFixed(2)}
							</Text>
						</View>
					))}
				</View>
			)}
		</View>
	);
};

// ─── Main ─────────────────────────────────────────────────────────────────────

export default function TariffReviewStep({ theme, userId, refreshKey, onEditTariff }) {
	const [tariffs, setTariffs] = useState([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);
	const [expandedId, setExpandedId] = useState(null);

	const fetchTariffs = useCallback(async () => {
		if (!userId) return;
		setLoading(true);
		setError(null);
		try {
			const response = await getEnergyCost(userId);
			if (response?.success === true) {
				const raw = response?.data ?? [];
				setTariffs(Array.isArray(raw) ? raw : raw ? [raw] : []);
			} else {
				setError(response?.data?.message ?? "Failed to load tariffs.");
			}
		} catch {
			setError("Could not load tariffs. Tap refresh to try again.");
		} finally {
			setLoading(false);
		}
	}, [userId]);

	useEffect(() => {
		fetchTariffs();
	}, [fetchTariffs, refreshKey]);

	return (
		<View>
			{/* Section header */}
			<View style={styles.sectionHeader}>
				<Text style={[styles.sectionLabel, { color: theme.colors.textSecondary }]}>
					SAVED TARIFFS
				</Text>
				<TouchableOpacity
					onPress={fetchTariffs}
					disabled={loading}
					style={[
						styles.refreshBtn,
						{
							borderColor: theme.colors.divider1,
							backgroundColor: theme.colors.cardPassive,
							opacity: loading ? 0.5 : 1,
						},
					]}
				>
					{loading ? (
						<ActivityIndicator size="small" color={theme.colors.textSecondary} />
					) : (
						<Text style={{ color: theme.colors.textSecondary, fontSize: rfFromPx(11) }}>↻</Text>
					)}
				</TouchableOpacity>
			</View>

			{/* Loading skeletons */}
			{loading && (
				<View style={{ gap: hpFromPx(8) }}>
					{[1, 2].map((i) => (
						<View key={i} style={[styles.skeleton, { backgroundColor: theme.colors.cardPassive }]} />
					))}
				</View>
			)}

			{/* Error */}
			{!loading && error && (
				<View style={styles.errorBox}>
					<Text style={styles.errorText}>{error}</Text>
				</View>
			)}

			{/* Empty */}
			{!loading && !error && tariffs.length === 0 && (
				<View style={[styles.emptyBox, { backgroundColor: theme.colors.cardPassive }]}>
					<View style={[styles.emptyIcon, { backgroundColor: "rgba(201,146,42,0.1)" }]}>
						<Text style={{ fontSize: rfFromPx(18), color: theme.colors.primaryBrand }}>⚡</Text>
					</View>
					<Text style={[styles.emptyTitle, { color: theme.colors.textPrimary }]}>
						No tariffs yet
					</Text>
					<Text style={[styles.emptySub, { color: theme.colors.textSecondary }]}>
						Add your first electricity tariff to start tracking energy costs.
					</Text>
				</View>
			)}

			{/* Cards */}
			{!loading && !error && tariffs.length > 0 && (
				<View style={{ gap: hpFromPx(8), marginBottom: hpFromPx(12) }}>
					{tariffs.map((item) => (
						<TariffCard
							key={item._id}
							item={item}
							expanded={expandedId === item._id}
							onToggle={() => setExpandedId(expandedId === item._id ? null : item._id)}
							onEdit={onEditTariff}
							theme={theme}
						/>
					))}
				</View>
			)}

			{/* Divider + hint */}
			<View style={styles.divider}>
				<View style={[styles.dividerLine, { backgroundColor: theme.colors.divider1 }]} />
				<Text style={[styles.dividerText, { color: theme.colors.textSecondary }]}>ADD NEW</Text>
				<View style={[styles.dividerLine, { backgroundColor: theme.colors.divider1 }]} />
			</View>
			<Text style={[styles.hint, { color: theme.colors.textSecondary }]}>
				Tap{" "}
				<Text style={{ fontWeight: "700", color: theme.colors.textPrimary }}>Set up tariff</Text>{" "}
				below to add a new electricity tariff for a location.
			</Text>
		</View>
	);
}

const styles = StyleSheet.create({
	sectionHeader: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		marginBottom: hpFromPx(10),
	},
	sectionLabel: {
		fontSize: rfFromPx(11),
		fontWeight: "700",
		letterSpacing: 0.8,
	},
	refreshBtn: {
		width: wpFromPx(28),
		height: wpFromPx(28),
		borderRadius: wpFromPx(7),
		borderWidth: 1,
		alignItems: "center",
		justifyContent: "center",
	},

	skeleton: {
		height: hpFromPx(72),
		borderRadius: wpFromPx(12),
		opacity: 0.6,
	},

	errorBox: {
		padding: wpFromPx(12),
		backgroundColor: "rgba(217,45,32,0.06)",
		borderColor: "rgba(217,45,32,0.2)",
		borderWidth: 1,
		borderRadius: wpFromPx(10),
		marginBottom: hpFromPx(12),
	},
	errorText: {
		fontSize: rfFromPx(12),
		color: "#D92D20",
	},

	emptyBox: {
		alignItems: "center",
		padding: wpFromPx(20),
		borderRadius: wpFromPx(14),
		marginBottom: hpFromPx(12),
		gap: hpFromPx(8),
	},
	emptyIcon: {
		width: wpFromPx(40),
		height: wpFromPx(40),
		borderRadius: wpFromPx(12),
		alignItems: "center",
		justifyContent: "center",
	},
	emptyTitle: {
		fontSize: rfFromPx(13),
		fontWeight: "600",
	},
	emptySub: {
		fontSize: rfFromPx(11),
		textAlign: "center",
		lineHeight: rfFromPx(16),
	},

	card: {
		borderWidth: 1,
		borderRadius: wpFromPx(12),
		overflow: "hidden",
	},
	cardHeader: {
		flexDirection: "row",
		alignItems: "center",
		padding: wpFromPx(12),
		gap: wpFromPx(10),
	},
	iconBox: {
		width: wpFromPx(32),
		height: wpFromPx(32),
		borderRadius: wpFromPx(9),
		alignItems: "center",
		justifyContent: "center",
	},
	locationRow: {
		flexDirection: "row",
		alignItems: "center",
		gap: wpFromPx(4),
		marginBottom: hpFromPx(1),
	},
	locationName: {
		fontSize: rfFromPx(12),
		fontWeight: "700",
		flex: 1,
	},
	metaRow: {
		flexDirection: "row",
		alignItems: "center",
		gap: wpFromPx(8),
		marginTop: hpFromPx(3),
		flexWrap: "wrap",
	},
	currencyPill: {
		paddingHorizontal: wpFromPx(7),
		paddingVertical: hpFromPx(1),
		borderRadius: wpFromPx(999),
	},
	currencyText: {
		fontSize: rfFromPx(10),
		fontWeight: "700",
	},
	metaText: {
		fontSize: rfFromPx(10),
	},
	expandBtn: {
		width: wpFromPx(28),
		height: wpFromPx(28),
		borderRadius: wpFromPx(7),
		borderWidth: 1,
		alignItems: "center",
		justifyContent: "center",
	},

	slabTable: {
		paddingHorizontal: wpFromPx(12),
		paddingBottom: hpFromPx(10),
		borderTopWidth: 1,
	},
	slabHeader: {
		flexDirection: "row",
		paddingTop: hpFromPx(8),
		paddingBottom: hpFromPx(4),
	},
	slabHeaderText: {
		flex: 1,
		fontSize: rfFromPx(9),
		fontWeight: "700",
		letterSpacing: 0.5,
	},
	slabRow: {
		flexDirection: "row",
		paddingVertical: hpFromPx(6),
		borderTopWidth: 1,
	},
	slabCell: {
		flex: 1,
		fontSize: rfFromPx(11.5),
	},

	divider: {
		flexDirection: "row",
		alignItems: "center",
		gap: wpFromPx(8),
		marginBottom: hpFromPx(4),
	},
	dividerLine: {
		flex: 1,
		height: 1,
	},
	dividerText: {
		fontSize: rfFromPx(10),
		fontWeight: "600",
		letterSpacing: 0.6,
	},
	hint: {
		fontSize: rfFromPx(11),
		lineHeight: rfFromPx(16),
		marginTop: hpFromPx(8),
	},
});
