import React, { useEffect, useState } from "react";
import { Text, View } from "react-native";
import EventEmitter from "react-native-eventemitter";
import { useSelector } from "react-redux";

import {
	EnergyIcon,
	WaveIcon,
	saveConsole,
	PowerIcon,
	RoomTempIcon,
	CoilTempIcon,
	HumidityIcon,
	elementProps,
	appEventEmitter,
} from "@packages/shared";

import { useResponsive } from "../../config/responsiveConvert";
import { FONT_FAMILY_BOLD, FONT_FAMILY_REGULAR } from "../../config/theme";
import ThreePhaseCard from "../../Application_Configuration_Modules/Scheduler_Module/Components/Threephasecard";

// ─── MetricsCard ─────────────────────────────────────────────────────────────
const MetricsCard = ({
	theme,
	isTablet,
	associativeDevice,
	serial_no,
	panelInfo,
	switchData,
	// nodeType is forwarded from SwitchScheduleComponent for thermostat detection
	productId,
	hasValidEnergyId,
}) => {
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const [isThreePhase, setIsThreePhase] = useState(false);
	const metricsOptions = switchData?.metrics ?? [];

	// console.warn("metricsOptions...........", JSON.stringify(metricsOptions));
	const { rfFromPx, hpFromPx } = useResponsive();

	const periodic_val = useSelector(
		(state) => state.deviceStatus_state.periodic_data[serial_no],
	);
	const periodic_values = periodic_val?.[switchData?.enrg_id];

	// Determine effective node type (prop takes priority, fall back to panelInfo)
	const isThermostat = productId == "9";

	// effectiveNodeType === NODE_TYPE_THERMOSTAT || effectiveNodeType === String(NODE_TYPE_THERMOSTAT);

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

	const THERMOSTAT_METRICS = [
		{
			key: "room_temp",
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
			key: "humidity",
			IconComponent: HumidityIcon,
			label: "Humidity",
			iconColor: theme?.colors?.darkGreen,
			value: periodic_values?.humidity != null ? `${periodic_values.humidity}%` : "--%",
		},
		{
			key: "coil_temp",
			IconComponent: CoilTempIcon,
			label: "Coil Temp",
			iconColor: theme?.colors?.purple ?? "#7C3AED",
			value: periodic_values?.coil_temp != null ? `${periodic_values.coil_temp}°C` : "--°C",
		},
	];
	const FILTERED_METRICS =
		metricsOptions.length > 0
			? THERMOSTAT_METRICS.filter((m) => metricsOptions.includes(m.key))
			: THERMOSTAT_METRICS;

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
		appEventEmitter.on("panel_info", handlePanelInfo);
		return () => {
			appEventEmitter.off("panel_info", handlePanelInfo);
		};
	}, [serial_no]);

	// const THERMOSTAT_METRICS = [
	// 	{
	// 		IconComponent: RoomTempIcon,
	// 		label: "Room Temp",
	// 		iconColor: theme?.colors?.yellow ?? "#C9A876",
	// 		value:
	// 			periodic_values?.room_temp != null
	// 				? `${periodic_values.room_temp}°C`
	// 				: periodic_values?.temp != null
	// 				? `${periodic_values.temp}°C`
	// 				: "--°C",
	// 	},
	// 	// {
	// 	// 	IconComponent: HumidityIcon,
	// 	// 	label: "Humidity",
	// 	// 	iconColor: theme?.colors?.darkGreen,
	// 	// 	value: periodic_values?.humidity != null ? `${periodic_values.humidity}%` : "--%",
	// 	// },
	// 	{
	// 		IconComponent: CoilTempIcon,
	// 		label: "Coil Temp",
	// 		iconColor: theme?.colors?.purple ?? "#7C3AED",
	// 		value: periodic_values?.coil_temp != null ? `${periodic_values.coil_temp}°C` : "--°C",
	// 	},
	// ];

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

	if (isThreePhase) {
		return (
			<ThreePhaseCard periodicVal={periodic_values} app_theme={app_theme} serial_no={serial_no} />
		);
	}

	// ─── UI ─────────────────────────────────────────
	return (
		<View
			{...elementProps("MetricsDisplay_Container")}
			style={{
				marginBottom: hpFromPx(10),
				backgroundColor: theme.colors.secondary,
				borderRadius: 28,
				paddingVertical: hpFromPx(14),
				flexDirection: "row",
				alignItems: "center",
			}}
		>
			{isThermostat // ── Thermostat variant ─────────────────────────────
				? FILTERED_METRICS.map(({ IconComponent, label, value, iconColor }, i) => (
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
								<IconComponent height={30} color={iconColor} />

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

							{i < THERMOSTAT_METRICS.length - 1 && (
								<View
									style={{
										width: 1,
										height: hpFromPx(50),
										backgroundColor: theme.colors.divider1,
									}}
								/>
							)}
						</React.Fragment>
				  ))
				: hasValidEnergyId
				? defaultMetrics.map(({ Icon, label, value, iconColor }, i) => (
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
				  ))
				: []}
		</View>
	);
};

export default MetricsCard;
