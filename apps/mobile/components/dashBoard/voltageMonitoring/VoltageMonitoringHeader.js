// components/dashBoard/VoltageMonitoring/VoltageMonitoringHeader.jsx

import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { hpFromPx, rfFromPx, wpFromPx } from "../../../config/responsiveConvert";

const TABS = [
	{ key: "both", label: "All" },
	{ key: "voltage", label: "Voltage" },
	{ key: "current", label: "Current" },
];

export default function VoltageMonitoringHeader({ theme, activeTab, setActiveTab, hasData }) {
	const isDark = theme.mode === "dark";

	return (
		<View style={styles.container}>
			{/* Title */}
			<View style={styles.titleBlock}>
				<Text style={[styles.title, { color: theme.colors.textPrimary }]} numberOfLines={1}>
					Voltage & Current Monitoring
				</Text>
				<Text style={[styles.subtitle, { color: theme.colors.primaryBrand }]}>
					(+5) more events in 2024
				</Text>
			</View>

			{/* Tab switcher */}
			{hasData && (
				<View
					style={[
						styles.tabsWrap,
						{
							backgroundColor: theme.colors.cardPassive,
							borderColor: theme.colors.divider1,
						},
					]}
				>
					{TABS.map((tab) => {
						const isActive = activeTab === tab.key;
						return (
							<TouchableOpacity
								key={tab.key}
								onPress={() => setActiveTab(tab.key)}
								activeOpacity={0.85}
								style={[
									styles.tab,
									{
										backgroundColor: isActive ? theme.colors.primaryBrand : "transparent",
									},
								]}
							>
								<Text
									style={[
										styles.tabText,
										{
											color: isActive
												? "#fff"
												: isDark
												? theme.colors.textPrimary
												: theme.colors.textSecondary,
										},
									]}
								>
									{tab.label}
								</Text>
							</TouchableOpacity>
						);
					})}
				</View>
			)}
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		gap: wpFromPx(10),
		marginBottom: hpFromPx(10),
	},
	titleBlock: {
		flex: 1,
		minWidth: 0,
	},
	title: {
		fontSize: rfFromPx(16),
		fontWeight: "700",
		marginBottom: hpFromPx(2),
	},
	subtitle: {
		fontSize: rfFromPx(11),
	},
	tabsWrap: {
		flexDirection: "row",
		alignItems: "center",
		padding: wpFromPx(3),
		borderRadius: wpFromPx(999),
		borderWidth: 1,
		gap: wpFromPx(2),
	},
	tab: {
		paddingHorizontal: wpFromPx(10),
		paddingVertical: hpFromPx(5),
		borderRadius: wpFromPx(999),
	},
	tabText: {
		fontSize: rfFromPx(11),
		fontWeight: "500",
	},
});
