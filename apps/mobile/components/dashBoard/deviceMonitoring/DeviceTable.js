// components/dashBoard/DeviceMonitoring/DeviceTable.jsx

import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { useTheme } from "@packages/shared";
import { hpFromPx, rfFromPx, wpFromPx } from "../../../config/responsiveConvert";

// ─── Helpers ──────────────────────────────────────────────────────────────────

const formatRuntime = (rt) => {
	if (!rt) return "Inactive";
	if (typeof rt === "string") return rt;
	const { hr = 0, min = 0, sec = 0 } = rt;
	if (hr === 0 && min === 0 && sec === 0) return "Inactive";
	if (hr === 0) return `${min}m ${sec}s`;
	return `${hr}h ${min}m`;
};

const formatEnergy = (en) => {
	if (en == null) return "—";
	if (typeof en === "number") return `${en}`;
	const { value, unit, magnitude } = en;
	if (value == null) return "—";
	return `${value}${magnitude || ""} ${unit || ""}`.trim();
};

const formatLocation = (loc) => {
	if (!loc) return "—";
	if (typeof loc === "string") return loc;
	if (Array.isArray(loc)) return loc.join(" › ");
	if (typeof loc === "object") {
		const parts = [loc.apt, loc.floor, loc.home].filter(Boolean);
		return parts.length ? parts.join(" › ") : "—";
	}
	return "—";
};

const getStatusColor = (status, theme) => {
	const s = String(status ?? "").toUpperCase();
	if (s === "ON" || s === "1") return theme.colors.green ?? "#16A34A";
	if (s === "OFF" || s === "0") return theme.colors.textSecondary;
	return theme.colors.textSecondary;
};

const getStatusBg = (status) => {
	const s = String(status ?? "").toUpperCase();
	if (s === "ON" || s === "1") return "rgba(34,197,94,0.12)";
	return "rgba(156,163,175,0.15)";
};

// ─── Single device card ───────────────────────────────────────────────────────

const DeviceCard = ({ device, theme }) => {
	const statusColor = getStatusColor(device.status, theme);
	const statusBg = getStatusBg(device.status);
	const statusLabel = String(device.status ?? "OFF").toUpperCase();

	return (
		<View
			style={[
				styles.card,
				{
					backgroundColor: theme.colors.card2,
					borderColor: theme.colors.divider1,
				},
			]}
		>
			{/* Top row: name + status */}
			<View style={styles.cardTop}>
				<View style={{ flex: 1 }}>
					<Text style={[styles.deviceName, { color: theme.colors.textPrimary }]} numberOfLines={1}>
						{device.applianceName ?? device.name ?? device.model ?? "Device"}
					</Text>
					{!!device.id && (
						<Text style={[styles.deviceId, { color: theme.colors.textSecondary }]} numberOfLines={1}>
							{device.id}
						</Text>
					)}
				</View>

				<View style={[styles.statusPill, { backgroundColor: statusBg }]}>
					<View style={[styles.statusDot, { backgroundColor: statusColor }]} />
					<Text style={[styles.statusText, { color: statusColor }]}>{statusLabel}</Text>
				</View>
			</View>

			{/* Location */}
			{!!device.location && (
				<Text style={[styles.location, { color: theme.colors.textSecondary }]} numberOfLines={1}>
					{formatLocation(device.location)}
				</Text>
			)}

			{/* Metrics row */}
			<View style={[styles.metricsRow, { borderTopColor: theme.colors.divider1 }]}>
				<View style={styles.metric}>
					<Text style={[styles.metricLabel, { color: theme.colors.textSecondary }]}>Energy</Text>
					<Text style={[styles.metricValue, { color: theme.colors.textPrimary }]}>
						{formatEnergy(device.energy)}
					</Text>
				</View>
				<View style={[styles.metricDivider, { backgroundColor: theme.colors.divider1 }]} />
				<View style={styles.metric}>
					<Text style={[styles.metricLabel, { color: theme.colors.textSecondary }]}>Runtime</Text>
					<Text style={[styles.metricValue, { color: theme.colors.textPrimary }]}>
						{formatRuntime(device.runtime)}
					</Text>
				</View>
			</View>

			{/* Alert badge (if any) */}
			{device.overtimeWarn && (
				<View style={styles.alertBadge}>
					<Text style={styles.alertText}>⚠ Sustained Usage</Text>
				</View>
			)}
		</View>
	);
};

// ─── Main table ───────────────────────────────────────────────────────────────

export default function DeviceTable({ devices = [] }) {
	const { theme } = useTheme();

	return (
		<View style={styles.list}>
			{devices.map((device, idx) => (
				<DeviceCard
					key={device.id ?? `${device.deviceId}-${device.swtId ?? idx}`}
					device={device}
					theme={theme}
				/>
			))}
		</View>
	);
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
	list: {
		gap: hpFromPx(10),
	},

	card: {
		padding: wpFromPx(12),
		borderRadius: wpFromPx(14),
		borderWidth: 1,
	},
	cardTop: {
		flexDirection: "row",
		alignItems: "flex-start",
		gap: wpFromPx(8),
		marginBottom: hpFromPx(6),
	},
	deviceName: {
		fontSize: rfFromPx(13),
		fontWeight: "700",
	},
	deviceId: {
		fontSize: rfFromPx(10.5),
		marginTop: hpFromPx(1),
	},

	statusPill: {
		flexDirection: "row",
		alignItems: "center",
		gap: wpFromPx(4),
		paddingHorizontal: wpFromPx(8),
		paddingVertical: hpFromPx(3),
		borderRadius: wpFromPx(999),
	},
	statusDot: {
		width: wpFromPx(6),
		height: wpFromPx(6),
		borderRadius: wpFromPx(3),
	},
	statusText: {
		fontSize: rfFromPx(10),
		fontWeight: "700",
		letterSpacing: 0.4,
	},

	location: {
		fontSize: rfFromPx(10.5),
		marginBottom: hpFromPx(10),
	},

	metricsRow: {
		flexDirection: "row",
		alignItems: "center",
		paddingTop: hpFromPx(10),
		borderTopWidth: 1,
	},
	metric: {
		flex: 1,
	},
	metricDivider: {
		width: 1,
		alignSelf: "stretch",
		marginHorizontal: wpFromPx(10),
	},
	metricLabel: {
		fontSize: rfFromPx(10),
		marginBottom: hpFromPx(2),
		letterSpacing: 0.3,
	},
	metricValue: {
		fontSize: rfFromPx(13),
		fontWeight: "700",
	},

	alertBadge: {
		marginTop: hpFromPx(8),
		paddingHorizontal: wpFromPx(8),
		paddingVertical: hpFromPx(4),
		borderRadius: wpFromPx(6),
		backgroundColor: "rgba(217,119,6,0.1)",
		alignSelf: "flex-start",
	},
	alertText: {
		fontSize: rfFromPx(10.5),
		color: "#D97706",
		fontWeight: "600",
	},
});
