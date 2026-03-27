import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { useResponsive } from "../scheduler_component/config";
import { useSelector } from "react-redux";
import { FONT_FAMILY_BOLD } from "../../common_constants";

const PHASES = [
	{ id: "1", label: "R", color: "#E53935" },
	{ id: "2", label: "Y", color: "#FBC02D" },
	{ id: "3", label: "B", color: "#1E88E5" },
];

const ThreePhaseCard = ({ periodicVal, app_theme }) => {
	const { wpFromPx, rfFromPx, hpFromPx } = useResponsive();
	const { isTablet } = useSelector((state) => state.SystemInfo);

	const styles = StyleSheet.create({
		cpvmainview: {
			width: "100%",
			flexDirection: "column",
			alignItems: "center",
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
		// phaseCircle: {
		// 	width: 26,
		// 	height: 26,
		// 	borderRadius: 13,
		// 	justifyContent: "center",
		// 	alignItems: "center",
		// },
		phaseCircle: {
			width: 22, // ⬅️ was 26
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
		phaseColumn: {
			width: "25%",
			alignItems: "center",
		},
	});

	return (
		<View style={styles.cpvmainview}>
			<View
				style={[
					styles.cpvcenterview,
					{
						backgroundColor:
							app_theme?.mode === "dark" ? "rgba(35, 38, 42, 1)" : "rgba(255, 255, 255, 1)",
					},
				]}
			>
				{/* Header */}
				<View style={styles.phaseHeaderRow}>
					<Text style={styles.headerText}>Phase</Text>
					<Text style={styles.headerText}>Power</Text>
					<Text style={styles.headerText}>Voltage</Text>
					<Text style={styles.headerText}>Current</Text>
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

							<Text style={styles.valueText}>{data?.power != null ? `${data.power}W` : "-"}</Text>

							<Text style={styles.valueText}>{data?.voltage != null ? `${data.voltage}V` : "-"}</Text>

							<Text style={styles.valueText}>{data?.current != null ? `${data.current}A` : "-"}</Text>
						</View>
					);
				})}
			</View>
		</View>
	);
};

export default ThreePhaseCard;
