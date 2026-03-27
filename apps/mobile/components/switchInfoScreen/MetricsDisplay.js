import {
	EnergyIcon,
	PowerOnIcon,
	reset_periodic_electrical_data1_ProductType_five,
	saveConsole,
	useTheme,
	WaveIcon,
} from "@packages/shared";
import React, { useCallback, useEffect } from "react";
import { Text, View } from "react-native";
import EventEmitter from "react-native-eventemitter";
import { useSelector } from "react-redux";
import { useResponsive } from "../../config/responsiveConvert";
import { useFocusEffect } from "@react-navigation/native";

const MetricsCard = ({
	theme,
	isTablet,
	associativeDevice,
	serial_no,
	panelInfo,
	switchData,
}) => {
	const [isThreePhase, setIsThreePhase] = useState(false);
	const periodic_val = useSelector(
		(state) => state.deviceStatus_state.periodic_data[serial_no],
	);
	const periodic_values = periodic_val?.[switchData?.enrg_id];
	const { rfFromPx, hpFromPx } = useResponsive();

	useEffect(() => {
		if (panelInfo?.node_type) {
			// node_type 4 means 3-phase motor control
			const isThreePhaseMotor = panelInfo.node_type === 4 || panelInfo.node_type === "4";
			setIsThreePhase(isThreePhaseMotor);
			saveConsole(
				"PeriodicComponent - Node Type Check",
				{
					node_type: panelInfo.node_type,
					isThreePhase: isThreePhaseMotor,
					serial_no: serial_no,
				},
				"",
				"",
			);
		}
	}, [panelInfo?.node_type, serial_no]);

	// Listen for panel_info updates from EventEmitter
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
						serial_no: serial_no,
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

	const periodic_data_reset = async (serial_no) => {
		let newData = store.getState().deviceStatus_state.periodic_data;
		reset_periodic_electrical_data1_ProductType_five(serial_no, associativeDevice, newData);
	};

	const periodic_data_update = async (data) => {
		await periodic_data_update_ProuctType_five(data, associativeDevice);
	};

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

	return (
		<View
			style={{
				width: "90%",
				alignSelf: "center",
				flexDirection: "row",
				alignItems: "center",
				justifyContent: "space-around",
				backgroundColor: theme.card1,
				paddingVertical: hpFromPx(isTablet ? 16 : 12),
				marginBottom: hpFromPx(14),
			}}
		>
			{[
				{
					icon: <EnergyIcon />,
					label: "Current",
					val: periodic_values?.current != null ? `${periodic_values.current}A` : "20A",
				},
				{
					icon: <PowerOnIcon />,
					label: "Power",
					val: periodic_values?.power != null ? `${periodic_values.power}W` : "0.9kW",
				},
				{
					icon: <WaveIcon />,
					label: "Voltage",
					val: periodic_values?.voltage != null ? `${periodic_values.voltage}V` : "120V",
				},
			].map((m, i, arr) => (
				<React.Fragment key={m.label}>
					<View style={{ alignItems: "center", flex: 1 }}>
						{m.icon}
						<Text
							style={{
								fontSize: rfFromPx(10),
								color: theme.textSecondary,
								fontFamily: FONT_FAMILY_REGULAR,
							}}
						>
							{m.label}
						</Text>
						<Text
							style={{
								fontSize: rfFromPx(isTablet ? 15 : 13),
								color: theme.text,
								fontFamily: FONT_FAMILY_BOLD,
							}}
						>
							{m.val}
						</Text>
					</View>
					{i < arr.length - 1 && (
						<View style={{ width: 1, height: 30, backgroundColor: theme.divider1 }} />
					)}
				</React.Fragment>
			))}
		</View>
	);
};
export default MetricsCard;
