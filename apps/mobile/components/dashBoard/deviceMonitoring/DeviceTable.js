// components/dashboard/DeviceMonitoring/components/DeviceTable.jsx

import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { useTheme, WaveIcon } from "@packages/shared";
import StatusBadge from "./StatusBadge";

const COL_FLEX = [2, 2, 1, 1.4, 1.4];
const TABLE_HEADERS = ["Appliance", "Location", "Status", "Energy", "Runtime"];

// ✅ Row height constants for predictable sizing
const HEADER_HEIGHT = 38; // paddingVertical(10*2) + fontSize(11) + margin(8)
const ROW_HEIGHT = 52; // paddingVertical(12*2) + content(~16) + gap(4)
const DEFAULT_ROWS = 3;

// ✅ Total reserved height = header + 3 rows
const TABLE_MIN_HEIGHT = HEADER_HEIGHT + ROW_HEIGHT * DEFAULT_ROWS;

function HeaderRow({ theme }) {
	return (
		<View style={[styles.row, styles.headerRow, { backgroundColor: theme.colors.background }]}>
			{TABLE_HEADERS.map((h, i) => (
				<Text
					key={h}
					numberOfLines={1}
					style={[styles.headerCell, { flex: COL_FLEX[i], color: theme.colors.textSecondary }]}
				>
					{h}
				</Text>
			))}
		</View>
	);
}

function DeviceRow({ device, isLast, theme }) {
	const { name, device_name, status, alert, energy, runtime, location } = device;

	const locStr = Array.isArray(location)
		? location.join(" > ")
		: [location?.apt, location?.floor, location?.home].filter(Boolean).join(" > ");

	const badgeStatus = status === "OFF" ? "OFF" : alert ? "WARN" : "ON";

	return (
		<View
			style={[
				styles.row,
				styles.dataRow,
				{ backgroundColor: theme.colors.card5 },
				!isLast && styles.rowGap,
			]}
		>
			{/* Appliance */}
			<View style={[styles.cell, styles.applianceCell, { flex: COL_FLEX[0] }]}>
				<View style={[styles.iconWrap, { backgroundColor: theme.colors.greenHierarchy1 }]}>
					<WaveIcon color={theme.colors.green} />
				</View>
				<View style={styles.applianceText}>
					<Text numberOfLines={1} style={[styles.applianceName, { color: theme.colors.text }]}>
						{name}
					</Text>
					<Text
						numberOfLines={1}
						style={[styles.applianceSub, { color: theme.colors.textSecondary }]}
					>
						{device_name}
					</Text>
				</View>
			</View>

			{/* Location */}
			<Text
				numberOfLines={2}
				style={[
					styles.cell,
					styles.locationText,
					{ flex: COL_FLEX[1], color: theme.colors.textSecondary },
				]}
			>
				{locStr}
			</Text>

			{/* Status */}
			<View style={[styles.cell, { flex: COL_FLEX[2] }]}>
				<StatusBadge status={badgeStatus} label={status} />
			</View>

			{/* Energy */}
			<Text
				numberOfLines={1}
				style={[styles.cell, styles.valueText, { flex: COL_FLEX[3], color: theme.colors.text }]}
			>
				{energy !== null && energy !== undefined ? `${energy} kWh` : "—"}
			</Text>

			{/* Runtime */}
			<Text
				numberOfLines={1}
				style={[styles.cell, styles.valueText, { flex: COL_FLEX[4], color: theme.colors.text }]}
			>
				{runtime}
			</Text>
		</View>
	);
}

const DeviceTable = ({ devices = [] }) => {
	const { theme } = useTheme();

	const visibleDevices = devices.slice(0, DEFAULT_ROWS);

	return (
		// ✅ minHeight always reserves space for 3 rows even with fewer items
		<View style={[styles.tableWrapper, { minHeight: TABLE_MIN_HEIGHT }]}>
			<HeaderRow theme={theme} />
			{visibleDevices.map((device, i) => (
				<DeviceRow
					key={device.id ?? i}
					device={device}
					isLast={i === visibleDevices.length - 1}
					theme={theme}
				/>
			))}
		</View>
	);
};

export default DeviceTable;

const styles = StyleSheet.create({
	tableWrapper: {
		width: "100%",
	},
	row: {
		flexDirection: "row",
		alignItems: "center",
	},
	headerRow: {
		borderRadius: 12,
		paddingHorizontal: 10,
		paddingVertical: 10,
		marginBottom: 8,
	},
	headerCell: {
		fontSize: 9.5,
		fontWeight: "700",
	},
	dataRow: {
		borderRadius: 10,
		paddingHorizontal: 10,
		paddingVertical: 12,
	},
	rowGap: {
		marginBottom: 4,
	},
	cell: {
		paddingRight: 4,
	},
	applianceCell: {
		flexDirection: "row",
		alignItems: "center",
		gap: 6,
	},
	iconWrap: {
		width: 26,
		height: 26,
		borderRadius: 13,
		justifyContent: "center",
		alignItems: "center",
		flexShrink: 0,
	},
	applianceText: {
		flex: 1,
	},
	applianceName: {
		fontSize: 11,
		fontWeight: "600",
	},
	applianceSub: {
		fontSize: 9,
		marginTop: 1,
	},
	locationText: {
		fontSize: 10,
		lineHeight: 13,
	},
	valueText: {
		fontSize: 11,
		fontWeight: "600",
	},
});
