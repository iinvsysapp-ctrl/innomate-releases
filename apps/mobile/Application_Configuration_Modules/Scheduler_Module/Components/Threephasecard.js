import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { useResponsive } from "../scheduler_component/config";
import { useSelector } from "react-redux";
import { FONT_FAMILY_BOLD, FONT_FAMILY_REGULAR } from "../../common_constants";
import ActivePowerIcon from "./ActivePowerIcon";
import ReactivePowerIcon from "./ReactivePowerIcon";
import PowerFactorIcon from "./PowerFactorIcon";
import { elementProps } from "@packages/shared";

const PHASES = [
	{ id: "1", label: "R", color: "#E53935" },
	{ id: "2", label: "Y", color: "#FBC02D" },
	{ id: "3", label: "B", color: "#1E88E5" },
];

const ThreePhaseCard = ({ periodicVal, app_theme }) => {
	const { wpFromPx, rfFromPx, hpFromPx } = useResponsive();
	// const { isTablet } = useSelector((state) => state.SystemInfo);
	const isTablet = useSelector((state) => state.ui_state.isTablet);

	const activePower = periodicVal?.Active_power || "-";
	const reactivePower = periodicVal?.Reactive_power || "-";
	const powerFactor = periodicVal?.Power_factor || "-";

	const styles = StyleSheet.create({
		cpvmainview: {
			width: "100%",
			flexDirection: "column",
			alignItems: "center",
		},
		summaryTitle: {
			fontSize: rfFromPx(isTablet ? 22 : 16),
			fontFamily: FONT_FAMILY_BOLD,
			color: app_theme.mode === "dark" ? "#FFFFFF" : "#000000",
			alignSelf: "flex-start",
			marginBottom: hpFromPx(isTablet ? 12 : 8),
			marginLeft: wpFromPx(isTablet ? 24 : 18),
		},
		powerSummaryContainer: {
			width: "90%",
			flexDirection: "row",
			justifyContent: "space-between",
			marginBottom: hpFromPx(isTablet ? 20 : 12),
		},
		summaryCard: {
			flex: 1,
			backgroundColor:
				app_theme.mode === "dark" ? "rgba(35, 38, 42, 1)" : "rgba(255, 255, 255, 1)",
			borderRadius: 12,
			paddingVertical: hpFromPx(isTablet ? 16 : 12),
			paddingHorizontal: wpFromPx(isTablet ? 8 : 6),
			marginHorizontal: wpFromPx(isTablet ? 6 : 4),
			alignItems: "center",
			justifyContent: "center",
			// Shadow for iOS
			shadowColor: "#000",
			shadowOffset: { width: 0, height: 2 },
			shadowOpacity: 0.08,
			shadowRadius: 4,
			// Shadow for Android
			elevation: 2,
		},
		iconContainer: {
			marginBottom: hpFromPx(isTablet ? 8 : 6),
		},
		summaryLabel: {
			fontSize: rfFromPx(isTablet ? 12 : 10),
			fontFamily: FONT_FAMILY_REGULAR,
			color: app_theme.mode === "dark" ? "rgba(200, 200, 200, 1)" : "rgba(121, 121, 121, 1)",
			marginBottom: hpFromPx(isTablet ? 4 : 2),
			textAlign: "center",
		},
		summaryValue: {
			fontSize: rfFromPx(isTablet ? 20 : 14),
			fontFamily: FONT_FAMILY_BOLD,
			color: app_theme.mode === "dark" ? "#FFFFFF" : "#000000",
		},
		cpvcenterview: {
			width: "90%",
			borderRadius: 10,
			backgroundColor: "rgba(255, 255, 255, 1)",
			marginBottom: hpFromPx(isTablet ? 20 : 10),
			paddingVertical: 6,
		},
		phaseHeaderRow: {
			flexDirection: "row",
			alignItems: "center",
			paddingVertical: 4,
		},
		headerText: {
			width: "25%",
			textAlign: "center",
			fontSize: rfFromPx(isTablet ? 14 : 12),
			color: app_theme?.mode === "dark" ? "rgba(200,200,200,1)" : "rgba(121,121,121,1)",
		},
		phaseRow: {
			flexDirection: "row",
			alignItems: "center",
			paddingVertical: 6,
		},
		phaseCircle: {
			width: 22,
			height: 22,
			borderRadius: 11,
			justifyContent: "center",
			alignItems: "center",
		},
		phaseText: {
			color: "#fff",
			fontSize: 11,
			fontFamily: FONT_FAMILY_BOLD,
		},
		valueText: {
			width: "25%",
			textAlign: "center",
			fontFamily: FONT_FAMILY_BOLD,
			fontSize: rfFromPx(isTablet ? 14 : 12),
			color: app_theme?.mode === "dark" ? "#ffffff" : "rgba(121,121,121,1)",
		},
		valueText1: {
			width: "60%",
			textAlign: "center",
			fontFamily: FONT_FAMILY_BOLD,
			fontSize: rfFromPx(isTablet ? 14 : 12),
			color: app_theme.mode === "dark" ? "#ffffff" : "rgba(121,121,121,1)",
			// backgroundColor: "red",
		},
		phaseColumn: {
			width: "25%",
			alignItems: "center",
		},
	});

	return (
		<View
          {...elementProps("Threephasecard_Container")} style={styles.cpvmainview}>
			<Text style={styles.summaryTitle}>Power Summary</Text>
			<View style={styles.powerSummaryContainer}>
				<View style={styles.summaryCard}>
					<View style={styles.iconContainer}>
						<ActivePowerIcon />
					</View>
					<Text style={styles.summaryLabel}>Active Power</Text>
					<Text style={styles.summaryValue}>{activePower !== "-" ? `${activePower}W` : "-"}</Text>
				</View>

				<View style={styles.summaryCard}>
					<View style={styles.iconContainer}>
						<ReactivePowerIcon />
					</View>
					<Text style={styles.summaryLabel}>Reactive Power</Text>
					<Text style={styles.summaryValue}>
						{reactivePower !== "-" ? `${reactivePower}VAR` : "-"}
					</Text>
				</View>

				<View style={styles.summaryCard}>
					<View style={styles.iconContainer}>
						<PowerFactorIcon />
					</View>
					<Text style={styles.summaryLabel}>Power Factor</Text>
					<Text style={styles.summaryValue}>{powerFactor}</Text>
				</View>
			</View>

			<View
				style={[
					styles.cpvcenterview,
					{
						backgroundColor:
							app_theme?.mode === "dark" ? "rgba(35, 38, 42, 1)" : "rgba(255, 255, 255, 1)",
					},
				]}
			>
				<View style={styles.phaseHeaderRow}>
					<Text style={styles.headerText}>Phase</Text>
					<Text style={styles.headerText}>Voltage</Text>
					<Text style={styles.headerText}>Current</Text>
					<Text style={styles.headerText}>Frequency</Text>
				</View>

				{PHASES.map((phase) => {
					const data = periodicVal?.[phase.id];

					return (
						<View key={phase.id} style={styles.phaseRow}>
							<View style={styles.phaseColumn}>
								<View style={[styles.phaseCircle, { backgroundColor: phase.color }]}>
									<Text style={styles.phaseText}>{phase.label}</Text>
								</View>
							</View>

							<Text style={styles.valueText}>{data?.voltage != null ? `${data.voltage}V` : "-"}</Text>

							<Text style={styles.valueText}>{data?.current != null ? `${data.current}A` : "-"}</Text>

							{/* <Text style={styles.valueText}>
								{data?.frequency != null ? `${data.frequency}Hz` : "-"}
							</Text> */}
						</View>
					);
				})}

				<View
					style={{
						position: "absolute",
						right: 0,
						top: 36,
						width: "25%",
						height: 83,
						justifyContent: "center",
						alignItems: "center",
					}}
				>
					<Text style={styles.valueText1}>
						{periodicVal?.frequency != null ? `${periodicVal.frequency}Hz` : "-"}
					</Text>
				</View>
			</View>
		</View>
	);
};

export default ThreePhaseCard;
