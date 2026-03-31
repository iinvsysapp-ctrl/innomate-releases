import React, { useEffect, useState, useCallback } from "react";
import { useSelector } from "react-redux";

import {
	EnergyIcon,
	WaveIcon,
	PowerIcon,
	reset_periodic_electrical_data1_ProductType_five,
	saveConsole,
	store,
	appEventEmitter,
	periodic_data_update2_ProuctType_five,
} from "@packages/shared";

const MetricsDisplay = ({ theme, associativeDevice, serial_no, panelInfo, switchData }) => {
	const [isThreePhase, setIsThreePhase] = useState(false);

	const periodic_val = useSelector(
		(state) => state.deviceStatus_state.periodic_data[serial_no],
	);

	const periodic_values = periodic_val?.[switchData?.enrg_id];

	// ─── Node Type Detection ─────────────────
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

	// ─── Panel Info Event ───────────────────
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

	// ─── Periodic Handlers ───────────────────
	const periodic_data_reset = useCallback(() => {
		let newData = store.getState().deviceStatus_state.periodic_data;
		reset_periodic_electrical_data1_ProductType_five(serial_no, associativeDevice, newData);
	}, [serial_no, associativeDevice]);

	const periodic_data_update = useCallback(
		async (data) => {
			await periodic_data_update2_ProuctType_five(data, associativeDevice);
		},
		[associativeDevice],
	);

	// ─── Event Listeners ─────────────────────
	useEffect(() => {
		appEventEmitter.on("periodic_data_update", periodic_data_update);
		appEventEmitter.on("periodic_data_reset", periodic_data_reset);

		return () => {
			appEventEmitter.off("periodic_data_update", periodic_data_update);
			appEventEmitter.off("periodic_data_reset", periodic_data_reset);
		};
	}, [periodic_data_update, periodic_data_reset]);

	// ─── Metrics ─────────────────────────────
	const metrics = [
		{
			Icon: EnergyIcon,
			label: "Current",
			iconBg: "#FEF9C3",
			value: periodic_values?.current != null ? `${periodic_values.current}A` : "0A",
			color: theme.colors.yellow,
		},
		{
			Icon: PowerIcon,
			label: "Power",
			iconBg: "#DCFCE7",
			value: periodic_values?.power != null ? `${periodic_values.power}W` : "0kW",
			color: theme.colors.green,
		},
		{
			Icon: WaveIcon,
			label: "Voltage",
			iconBg: "#DBEAFE",
			value: periodic_values?.voltage != null ? `${periodic_values.voltage}V` : "0V",
			color: theme.colors.blueIcon,
		},
	];

	// ─── UI (WEB STYLE) ──────────────────────
	return (
		<div className="grid grid-cols-3 gap-3">
			{metrics.map(({ Icon, label, value, iconBg, color }, i) => (
				<div
					key={i}
					className=" p-4 flex flex-col items-center gap-2 rounded-[56px]"
					style={{ background: theme.colors.card1 }}
				>
					<div
						className="w-11 h-11 rounded-[56px] flex items-center justify-center"
						style={{ background: iconBg }}
					>
						<Icon height={22} color={color} />
					</div>

					<span className="text-[11px] font-medium text-[#8A8A8E]">{label}</span>

					<span className="text-lg font-extrabold text-[#1C1C1E]">{value}</span>
				</div>
			))}
		</div>
	);
};

export default MetricsDisplay;
