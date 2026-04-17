import React, { useEffect, useState } from "react";
import { Text, View } from "react-native";
import EventEmitter from "react-native-eventemitter";
import { useSelector } from "react-redux";

import { EnergyIcon, WaveIcon, saveConsole, PowerIcon } from "@packages/shared";

import { useResponsive, wpFromPx } from "../../config/responsiveConvert";
import { FONT_FAMILY_BOLD, FONT_FAMILY_REGULAR } from "../../config/theme";

// ─── Node type constant ───────────────────────────────────────────────────────
const NODE_TYPE_THERMOSTAT = 11;

// ─── Small inline SVG-style icons for thermostat metrics ─────────────────────
// These are lightweight fallback icon components; replace with your actual
// icon assets if they exist in the shared package.

const RoomTempIcon = ({ height = 25, color = "#C9A876" }) => (
	// House + thermometer concept — rendered as a simple Text emoji fallback
	// Replace with <YourIconComponent /> if available in @packages/shared
	<Text style={{ fontSize: height * 0.9, lineHeight: height + 2 }}>🏠</Text>
);

const HumidityIcon = ({ height = 25, color = "#2563EB" }) => (
	<Text style={{ fontSize: height * 0.9, lineHeight: height + 2 }}>💧</Text>
);

const CoilTempIcon = ({ height = 25, color = "#7C3AED" }) => (
	<Text style={{ fontSize: height * 0.9, lineHeight: height + 2 }}>🌡️</Text>
);

// ─── MetricsCard ─────────────────────────────────────────────────────────────
const MetricsCard = ({
	theme,
	isTablet,
	associativeDevice,
	serial_no,
	panelInfo,
	switchData,
	// nodeType is forwarded from SwitchScheduleComponent for thermostat detection
	nodeType: nodeTypeProp,
}) => {
	const [isThreePhase, setIsThreePhase] = useState(false);

	const { rfFromPx, hpFromPx } = useResponsive();

	const periodic_val = useSelector(
		(state) => state.deviceStatus_state.periodic_data[serial_no],
	);

	const periodic_values = periodic_val?.[switchData?.enrg_id];

	// Determine effective node type (prop takes priority, fall back to panelInfo)
	const effectiveNodeType = nodeTypeProp ?? panelInfo?.node_type;
	const isThermostat =
		effectiveNodeType === NODE_TYPE_THERMOSTAT ||
		effectiveNodeType === String(NODE_TYPE_THERMOSTAT);

	// ─── Node Type Detection ─────────────────────────
	useEffect(() => {
		if (panelInfo?.node_type) {
			const isThreePhaseMotor = panelInfo.node_type === 4 || panelInfo.node_type === "4";
			setIsThreePhase(isThreePhaseMotor);
			saveConsole(
				"PeriodicComponent - Node Type Check",
				{ node_type: panelInfo.node_type, isThreePhase: isThreePhaseMotor, serial_no },
				"",
				"",
			);
		}
	}, [panelInfo?.node_type, serial_no]);

	// ─── Event Listener: panel_info ─────────────────
	useEffect(() => {
		const handlePanelInfo = (data) => {
			if (data?.serialNo === serial_no && data?.node_type) {
				const isThreePhaseMotor = data.node_type === 4 || data.node_type === "4";
				setIsThreePhase(isThreePhaseMotor);
				saveConsole(
					"PeriodicComponent - Panel Info Event",
					{ node_type: data.node_type, isThreePhase: isThreePhaseMotor, serial_no },
					"",
					"",
				);
			}
		};
		EventEmitter.on("panel_info", handlePanelInfo);
		return () => {
			EventEmitter.off("panel_info", handlePanelInfo);
		};
	}, [serial_no]);

	// ─── Thermostat metrics (node_type 11) ───────────
	// Keys are sourced from periodic_values; field names follow the same pattern
	// as the existing current/power/voltage fields. Adjust as per actual API keys.
	const thermostatMetrics = [
		{
			IconComponent: RoomTempIcon,
			label: "Room Temp",
			iconColor: theme?.colors?.yellow ?? "#C9A876",
			value:
				periodic_values?.room_temp != null
					? `${periodic_values.room_temp}°C`
					: periodic_values?.temp != null
					? `${periodic_values.temp}°C`
					: "--°C",
		},
		{
			IconComponent: HumidityIcon,
			label: "Humidity",
			iconColor: theme?.colors?.blue ?? "#2563EB",
			value: periodic_values?.humidity != null ? `${periodic_values.humidity}%` : "--%",
		},
		{
			IconComponent: CoilTempIcon,
			label: "Coil Temp",
			iconColor: theme?.colors?.purple ?? "#7C3AED",
			value: periodic_values?.coil_temp != null ? `${periodic_values.coil_temp}°C` : "--°C",
		},
	];

	// ─── Default metrics (existing behaviour) ────────
	const defaultMetrics = [
		{
			Icon: EnergyIcon,
			label: "Current",
			iconColor: "yellow",
			value: periodic_values?.current != null ? `${periodic_values.current}A` : "0A",
		},
		{
			Icon: PowerIcon,
			label: "Power",
			iconColor: "green",
			value: periodic_values?.power != null ? `${periodic_values.power}W` : "0kW",
		},
		{
			Icon: WaveIcon,
			label: "Voltage",
			iconColor: "blueIcon",
			value: periodic_values?.voltage != null ? `${periodic_values.voltage}V` : "0V",
		},
	];

	// ─── UI ─────────────────────────────────────────
	return (
		<View
			style={{
				marginHorizontal: wpFromPx(16),
				marginBottom: hpFromPx(10),
				backgroundColor: theme.colors.secondary,
				borderRadius: 28,
				paddingVertical: hpFromPx(14),
				flexDirection: "row",
				alignItems: "center",
			}}
		>
			{isThermostat
				? // ── Thermostat variant ─────────────────────────────
				  thermostatMetrics.map(({ IconComponent, label, value, iconColor }, i) => (
						<React.Fragment key={label}>
							<View
								style={{
									flex: 1,
									alignItems: "center",
									justifyContent: "center",
									gap: 10,
									flexDirection: "row",
								}}
							>
								<IconComponent height={25} color={iconColor} />

								<View
									style={{
										flexDirection: "column",
										alignItems: "flex-start",
										gap: 6,
										marginBottom: 2,
									}}
								>
									<Text
										style={{
											fontSize: rfFromPx(isTablet ? 16 : 14),
											color: theme.colors.textSecondary,
											fontFamily: FONT_FAMILY_REGULAR,
											fontWeight: "600",
										}}
									>
										{label}
									</Text>
									<Text
										style={{
											fontSize: rfFromPx(isTablet ? 20 : 18),
											fontFamily: FONT_FAMILY_BOLD,
											color: theme.colors.text,
										}}
									>
										{value}
									</Text>
								</View>
							</View>

							{i < thermostatMetrics.length - 1 && (
								<View
									style={{
										width: 1,
										height: hpFromPx(36),
										backgroundColor: theme.colors.divider1,
									}}
								/>
							)}
						</React.Fragment>
				  ))
				: // ── Default / existing variant ─────────────────────
				  defaultMetrics.map(({ Icon, label, value, iconColor }, i) => (
						<React.Fragment key={label}>
							<View
								style={{
									flex: 1,
									alignItems: "center",
									justifyContent: "center",
									gap: 10,
									flexDirection: "row",
								}}
							>
								<Icon height={25} color={theme.colors?.[iconColor]} />

								<View
									style={{
										flexDirection: "Column",
										alignItems: "flex-start",
										gap: 6,
										marginBottom: 2,
									}}
								>
									<Text
										style={{
											fontSize: rfFromPx(isTablet ? 16 : 14),
											color: theme.colors.textSecondary,
											fontFamily: FONT_FAMILY_REGULAR,
											fontWeight: "600",
										}}
									>
										{label}
									</Text>
									<Text
										style={{
											fontSize: rfFromPx(isTablet ? 20 : 18),
											fontFamily: FONT_FAMILY_BOLD,
											color: theme.colors.text,
										}}
									>
										{value}
									</Text>
								</View>
							</View>

							{i < defaultMetrics.length - 1 && (
								<View
									style={{
										width: 1,
										height: hpFromPx(36),
										backgroundColor: theme.colors.divider1,
									}}
								/>
							)}
						</React.Fragment>
				  ))}
		</View>
	);
};

export default MetricsCard;
