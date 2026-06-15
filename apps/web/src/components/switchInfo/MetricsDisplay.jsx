import React, { useEffect, useState, useCallback } from "react";
import { useSelector } from "react-redux";
import {
	EnergyIcon,
	WaveIcon,
	PowerIcon,
	RoomTempIcon,
	HumidityIcon,
	CoilTempIcon,
	reset_periodic_electrical_data1_ProductType_five,
	saveConsole,
	store,
	appEventEmitter,
	periodic_data_update2_ProuctType_five,
	elementProps,
} from "@packages/shared";
// import ThreePhaseCard from "../../Application_Configuration_Modules/Scheduler_Module/Components/Threephasecard";
import { FONT } from "../../config/fontConfig";
import ThreePhaseCard from "./ThreePhaseCardWeb";

const MetricsDisplay = ({
	theme,
	associativeDevice,
	serial_no,
	panelInfo,
	switchData,
	productId,
	hasValidEnergyId,
}) => {
	const [isThreePhase, setIsThreePhase] = useState(false);

	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const connection = useSelector(
		(state) => state.deviceStatus_state?.connection[serial_no]?.connection || false,
	);
	const periodic_val = useSelector(
		(state) => state.deviceStatus_state.periodic_data[serial_no],
	);
	const periodic_values = periodic_val?.[switchData?.enrg_id];

	// Mirrors mobile: isThermostat = productId == "9"
	const isThermostat = productId == "9";

	// Mirrors mobile: metricsOptions from switchData — used to filter thermostat metrics
	const metricsOptions = switchData?.metrics ?? [];

	// ─── Node Type Detection ──────────────────────────────────────────────────
	useEffect(() => {
		if (panelInfo?.node_type) {
			const isThreePhaseMotor = panelInfo.node_type === 4 || panelInfo.node_type === "4";
			setIsThreePhase(isThreePhaseMotor);
			saveConsole("Web - Node Type Check", {
				node_type: panelInfo.node_type,
				isThreePhase: isThreePhaseMotor,
				serial_no,
			});
		}
	}, [panelInfo?.node_type, serial_no]);

	// ─── Panel Info Event ─────────────────────────────────────────────────────
	useEffect(() => {
		const handlePanelInfo = (data) => {
			if (data?.serialNo === serial_no && data?.node_type) {
				const isThreePhaseMotor = data.node_type === 4 || data.node_type === "4";
				setIsThreePhase(isThreePhaseMotor);
				saveConsole("Web - Panel Info Event", {
					node_type: data.node_type,
					isThreePhase: isThreePhaseMotor,
					serial_no,
				});
			}
		};
		appEventEmitter.on("panel_info", handlePanelInfo);
		return () => appEventEmitter.off("panel_info", handlePanelInfo);
	}, [serial_no]);

	// ─── Periodic Handlers ────────────────────────────────────────────────────
	const periodic_data_reset = useCallback(() => {
		const newData = store.getState().deviceStatus_state.periodic_data;
		reset_periodic_electrical_data1_ProductType_five(serial_no, associativeDevice, newData);
	}, [serial_no, associativeDevice]);

	const periodic_data_update = useCallback(
		async (data) => {
			await periodic_data_update2_ProuctType_five(data, associativeDevice);
		},
		[associativeDevice],
	);

	useEffect(() => {
		appEventEmitter.on("periodic_data_update", periodic_data_update);
		appEventEmitter.on("periodic_data_reset", periodic_data_reset);
		return () => {
			appEventEmitter.off("periodic_data_update", periodic_data_update);
			appEventEmitter.off("periodic_data_reset", periodic_data_reset);
		};
	}, [periodic_data_update, periodic_data_reset]);

	// ─── Three-phase short-circuit — mirrors mobile MetricsCard exactly ───────
	// if (isThreePhase) {
	// 	return (
	// 		<ThreePhaseCard periodicVal={periodic_values} app_theme={app_theme} serial_no={serial_no} />
	// 	);
	// }

	if (isThreePhase) {
		return <ThreePhaseCard periodicVal={periodic_values} theme={theme} serial_no={serial_no} />;
	}

	const THERMOSTAT_METRICS = [
		{
			key: "room_temp",
			Icon: RoomTempIcon,
			label: "Room Temp",
			iconBg: "#FEF9C3",
			color: theme?.colors?.yellow ?? "#C9A876",
			value: connection
				? periodic_values?.room_temp != null
					? `${periodic_values.room_temp}°C`
					: periodic_values?.temp != null
						? `${periodic_values.temp}°C`
						: "--°C"
				: "--",
		},
		{
			key: "humidity",
			Icon: HumidityIcon,
			label: "Humidity",
			iconBg: "#DCFCE7",
			color: theme?.colors?.darkGreen,
			value: connection
				? periodic_values?.humidity != null
					? `${periodic_values.humidity}%`
					: "--%"
				: "--",
		},
		{
			key: "coil_temp",
			Icon: CoilTempIcon,
			label: "Coil Temp",
			iconBg: "#EDE9FE",
			color: theme?.colors?.purple ?? "#7C3AED",
			value: connection
				? periodic_values?.coil_temp != null
					? `${periodic_values.coil_temp}°C`
					: "--°C"
				: "--",
		},
	];

	// Mirrors mobile FILTERED_METRICS: if metricsOptions has entries, filter by key;
	// otherwise show all three — exactly matches mobile behaviour.
	const FILTERED_METRICS =
		metricsOptions.length > 0
			? THERMOSTAT_METRICS.filter((m) => metricsOptions.includes(m.key))
			: THERMOSTAT_METRICS;

	// ─── Default metrics ──────────────────────────────────────────────────────
	const defaultMetrics = [
		{
			Icon: EnergyIcon,
			label: "Current",
			iconBg: "#FEF9C3",
			value: connection
				? periodic_values?.current != null
					? `${periodic_values.current}A`
					: "0A"
				: "--",
			color: theme.colors.yellow,
		},
		{
			Icon: PowerIcon,
			label: "Power",
			iconBg: "#DCFCE7",
			value: connection
				? periodic_values?.power != null
					? `${periodic_values.power}W`
					: "0kW"
				: "--",
			color: theme.colors.green,
		},
		{
			Icon: WaveIcon,
			label: "Voltage",
			iconBg: "#DBEAFE",
			value: connection
				? periodic_values?.voltage != null
					? `${periodic_values.voltage}V`
					: "0V"
				: "--",
			color: theme.colors.blueIcon,
		},
	];

	// Active metrics list — thermostat uses filtered list, default uses full list
	const activeMetrics = isThermostat
		? FILTERED_METRICS
		: hasValidEnergyId
			? defaultMetrics
			: [];
	return (
		<>
			{/* ══════════════════════════════════════════════════════════════════
          DESKTOP
      ══════════════════════════════════════════════════════════════════ */}
			<div
				className={`hidden md:grid gap-6 ${
					activeMetrics.length === 1 ? "grid-cols-1" : "grid-cols-3"
				}`}
			>
				{activeMetrics.map(({ Icon, label, value, iconBg, color }, i) => {
					const isSingle = activeMetrics.length === 1;

					return (
						<div
							{...elementProps("MetricsDisplay_Container")}
							key={i}
							className={`px-2 py-6 flex flex-col items-center gap-2 rounded-[28px] md:rounded-[56px] ${
								isSingle ? "col-span-1 w-full" : ""
							}`}
							style={{
								background: theme.colors.card1,
								width: isSingle ? "100%" : undefined, // ⭐ ensures full stretch
							}}
						>
							<div
								className="w-11 h-11 rounded-[56px] flex items-center justify-center"
								style={{ background: iconBg }}
							>
								<Icon height={22} color={color} />
							</div>

							<span
								className="font-semibold"
								style={{
									color: theme.colors.textSecondary,
									fontSize: FONT.SECONDARY,
								}}
							>
								{label}
							</span>

							<span className="text-lg font-extrabold" style={{ color: theme.colors.text }}>
								{value}
							</span>
						</div>
					);
				})}
			</div>

			{/* ══════════════════════════════════════════════════════════════════
          MOBILE + TABLET
      ══════════════════════════════════════════════════════════════════ */}
			<div
				className="flex md:hidden items-center rounded-[28px]"
				style={{
					background: theme.colors.card1,
					paddingTop: 14,
					paddingBottom: 14,
				}}
			>
				{activeMetrics.map(({ Icon, label, value, color }, i) => {
					const isSingle = activeMetrics.length === 1;

					return (
						<React.Fragment key={label}>
							<div
								className="flex items-center justify-center gap-2.5"
								style={{
									flex: 1,
									minWidth: 0,
									width: isSingle ? "100%" : "auto", // ⭐ important
									justifyContent: isSingle ? "center" : "center",
								}}
							>
								<Icon height={25} color={color} />

								<div className="flex flex-col items-start gap-0.5">
									<span
										className="text-[12px] font-semibold leading-tight"
										style={{ color: theme.colors.textSecondary }}
									>
										{label}
									</span>
									<span
										className="text-[17px] font-extrabold leading-tight"
										style={{ color: theme.colors.text }}
									>
										{value}
									</span>
								</div>
							</div>

							{i < activeMetrics.length - 1 && (
								<div
									style={{
										width: 1,
										height: 36,
										flexShrink: 0,
										backgroundColor: theme.colors.divider1,
									}}
								/>
							)}
						</React.Fragment>
					);
				})}
			</div>
		</>
	);
};

export default MetricsDisplay;
