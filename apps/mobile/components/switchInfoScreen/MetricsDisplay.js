import React, { useCallback, useEffect, useState } from "react";
import { Text, View } from "react-native";
import EventEmitter from "react-native-eventemitter";
import { useSelector } from "react-redux";
import { useFocusEffect } from "@react-navigation/native";

import {
	EnergyIcon,
	WaveIcon,
	reset_periodic_electrical_data1_ProductType_five,
	periodic_data_update_ProuctType_five,
	saveConsole,
	store,
	PowerIcon,
} from "@packages/shared";

import { useResponsive, wpFromPx } from "../../config/responsiveConvert";
import { FONT_FAMILY_BOLD, FONT_FAMILY_REGULAR } from "../../config/theme";

const MetricsCard = ({
	theme,
	isTablet,
	associativeDevice,
	serial_no,
	panelInfo,
	switchData,
}) => {
	const [isThreePhase, setIsThreePhase] = useState(false);

	const { rfFromPx, hpFromPx } = useResponsive();

	const periodic_val = useSelector(
		(state) => state.deviceStatus_state.periodic_data[serial_no],
	);

	const periodic_values = periodic_val?.[switchData?.enrg_id];

	// ─── Node Type Detection ─────────────────────────
	useEffect(() => {
		if (panelInfo?.node_type) {
			const isThreePhaseMotor = panelInfo.node_type === 4 || panelInfo.node_type === "4";

			setIsThreePhase(isThreePhaseMotor);

			saveConsole(
				"PeriodicComponent - Node Type Check",
				{
					node_type: panelInfo.node_type,
					isThreePhase: isThreePhaseMotor,
					serial_no,
				},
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
					{
						node_type: data.node_type,
						isThreePhase: isThreePhaseMotor,
						serial_no,
					},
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

	// ─── Periodic Data Handlers ─────────────────────
	const periodic_data_reset = async () => {
		let newData = store.getState().deviceStatus_state.periodic_data;

		reset_periodic_electrical_data1_ProductType_five(serial_no, associativeDevice, newData);
	};

	const periodic_data_update = async (data) => {
		await periodic_data_update_ProuctType_five(data, associativeDevice);
	};

	// ─── Focus Effect ───────────────────────────────
	useFocusEffect(
		useCallback(() => {
			EventEmitter.on("periodic_data_update", periodic_data_update);
			EventEmitter.on("periodic_data_reset", periodic_data_reset);

			return () => {
				EventEmitter.off("periodic_data_update", periodic_data_update);
				EventEmitter.off("periodic_data_reset", periodic_data_reset);
			};
		}, []),
	);

	// ─── Metrics Data ───────────────────────────────
	const metrics = [
		{
			Icon: EnergyIcon,
			label: "Current",
			iconColor: "yellow",
			value: periodic_values?.current != null ? `${periodic_values.current}A` : "20A",
		},
		{
			Icon: PowerIcon,
			label: "Power",
			iconColor: "green",
			value: periodic_values?.power != null ? `${periodic_values.power}W` : "0.9kW",
		},
		{
			Icon: WaveIcon,
			label: "Voltage",
			iconColor: "blueIcon",
			value: periodic_values?.voltage != null ? `${periodic_values.voltage}V` : "120V",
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
			{metrics.map(({ Icon, label, value, iconColor }, i) => (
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
						{/* Label Row */}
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

						{/* Value */}
					</View>

					{/* Divider */}
					{i < metrics.length - 1 && (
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
