import React from "react";
import { View, Text, TouchableOpacity, Switch, StyleSheet } from "react-native";
import { colors, spacing, radius, shadow } from "./Theme";
import { devices } from "./mockdata";
import { ArrowIcon, TimerIcon, useTheme, WaveIcon, elementProps } from "@packages/shared";
import { useNavigation } from "@react-navigation/native";

function DeviceCard({ device }) {
	const { theme } = useTheme();
	return (
		<View
          {...elementProps("DeviceMonitoring_Container")} style={[styles.deviceCard, { backgroundColor: theme.colors.cardActive }]}>
			<View style={[styles.deviceIconWrap, { backgroundColor: theme.colors.greenHierarchy1 }]}>
				<WaveIcon color={theme.colors.green} />
			</View>
			<View style={styles.deviceInfo}>
				<View style={styles.deviceTopRow}>
					<Text style={[styles.switch, { color: theme.colors.text }]}>{device.switch}</Text>
					<View
						style={[
							styles.statusBadge,
							{ backgroundColor: device.isOn ? colors.greenLight : colors.redLight },
						]}
					>
						<View
							style={[styles.statusDot, { backgroundColor: device.isOn ? colors.green : colors.red }]}
						/>
						<Text style={[styles.statusText, { color: device.isOn ? colors.green : colors.red }]}>
							{device.status}
						</Text>
					</View>
				</View>
				<Text style={[styles.deviceName, { color: theme.colors.textSecondary }]}>
					{device.name}
				</Text>
				<Text style={[styles.deviceLocation, { color: theme.colors.textSecondary }]}>
					{device.location}
				</Text>
				<View style={styles.runtimeCont}>
					<TimerIcon height={15} />
					<Text style={[styles.deviceRuntime, { color: theme.colors.text }]}>{device.runtime}</Text>
				</View>
			</View>
		</View>
	);
}

export default function DeviceMonitoring() {
	const { theme } = useTheme();
	const navigation = useNavigation();
	return (
		<View style={[styles.section, { backgroundColor: theme.colors.card1 }]}>
			<View style={styles.header}>
				<View>
					<Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
						Device Monitoring & Power Analysis
					</Text>
					<Text style={[styles.sectionSub, { color: theme.colors.textSecondary }]}>
						Real-time data and power usage insights
					</Text>
				</View>
				<TouchableOpacity
					{...elementProps("DeviceMonitoring_DeviceMonitoring_Button")}
					style={styles.viewMoreBtn}
					activeOpacity={0.7}
					onPress={() => {
						navigation.navigate("DeviceMonitoring");
					}}
				>
					<Text style={styles.viewAll}>View All</Text>
					<ArrowIcon height={10} color={theme.colors.primaryBrand} direction="right" />
				</TouchableOpacity>
			</View>

			{devices.map((device, i) => (
				<DeviceCard key={i} device={device} />
			))}

			{/* Summary stats row */}
			<View style={[styles.statsRow, { borderColor: theme.colors.divider1 }]}>
				{[
					{ label: "High Voltage", value: "1", color: theme.colors.red },
					{ label: "High Current", value: "1", color: theme.colors.purple },
					{ label: "Low Voltage", value: "1", color: theme.colors.yellow },
					{ label: "Most Running Devices", value: "1", color: theme.colors.primaryBrand },
				].map((s, i) => (
					<View key={i} style={styles.statBox}>
						<Text style={[styles.statValue, { color: s.color }]}>{s.value}</Text>
						<Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>{s.label}</Text>
					</View>
				))}
			</View>
		</View>
	);
}

const styles = StyleSheet.create({
	section: {
		marginBottom: spacing.md,
		borderRadius: radius.lg,
		padding: spacing.md,
		...shadow.card,
	},
	header: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "flex-start",
		marginBottom: spacing.md,
	},
	sectionTitle: {
		width: "75%",
		fontSize: 18,
		fontWeight: "700",
		flex: 1,
	},
	sectionSub: {
		fontSize: 10,
		color: colors.textMuted,
		marginTop: 2,
	},
	viewMoreBtn: {
		flexDirection: "row",
		alignItems: "center",
		paddingTop: 2,
	},
	viewAll: {
		fontSize: 11,
		color: colors.primary,
		fontWeight: "600",
		marginRight: 6,
	},
	deviceCard: {
		flexDirection: "row",
		borderRadius: radius.md,
		padding: spacing.md,
		marginBottom: spacing.sm,
		gap: spacing.md,
	},
	deviceIconWrap: {
		width: 40,
		height: 40,
		borderRadius: 20,
		justifyContent: "center",
		alignItems: "center",
	},
	deviceIcon: { fontSize: 20 },
	deviceInfo: { flex: 1 },
	deviceTopRow: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
		marginBottom: 2,
	},
	switch: {
		fontSize: 13,
		fontWeight: "700",
	},
	statusBadge: {
		flexDirection: "row",
		alignItems: "center",
		gap: 4,
		paddingHorizontal: spacing.sm,
		paddingVertical: 3,
		borderRadius: radius.sm,
	},
	statusDot: {
		width: 6,
		height: 6,
		borderRadius: 3,
	},
	runtimeCont: {
		width: "100%",
		flexDirection: "row",
		justifyContent: "flex-end",
		alignItems: "center",
	},
	statusText: {
		fontSize: 10,
		fontWeight: "700",
	},
	deviceName: {
		fontSize: 12,
		fontWeight: "600",
	},
	deviceLocation: {
		fontSize: 10,
		marginTop: 1,
	},
	deviceRuntime: {
		fontSize: 11,
		fontWeight: "600",
		marginTop: 3,
	},
	statsRow: {
		flexDirection: "row",
		justifyContent: "space-between",
		marginTop: spacing.sm,
		paddingTop: spacing.md,
		borderTopWidth: 1,
	},
	statBox: {
		alignItems: "center",
		flex: 1,
	},
	statValue: {
		fontSize: 16,
		fontWeight: "800",
	},
	statLabel: {
		fontSize: 9,
		textAlign: "center",
		marginTop: 2,
	},
});
