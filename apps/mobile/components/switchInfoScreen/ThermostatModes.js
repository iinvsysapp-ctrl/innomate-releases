import { addPendingSetting, AutoModeIcon, clearPendingSettings, CoolModeIcon, HeatModeIcon, saveConsole, SERVER, SETTINGS_KEY, THERMO_MODE_KEY, THERMO_MODE_STATUS, thermoStatSettings, toastShow, updateDeviceSettings, VentModeIcon, elementProps } from "@packages/shared";
import React, { useMemo } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { sendMessage } from "../../Application_Configuration_Modules/Pairing_Communication_Module/messageSender/messageSender";

const ThermostatModes = ({
	theme,
	isTablet,
	wpFromPx,
	hpFromPx,
	rfFromPx,
	FONT_FAMILY_REGULAR,
	switchData,
	serial_no,
}) => {
	const dispatch = useDispatch();

	const THERMOSTAT_MODES = useMemo(
		() => [
			{
				key: "cool",
				label: "Cool",
				icon: CoolModeIcon,
				color: theme.colors.blue,
			},
			{
				key: "heat",
				label: "Heat",
				icon: HeatModeIcon,
				color: theme.colors.orange,
			},
			{
				key: "vent",
				label: "Vent",
				icon: VentModeIcon,
				color: theme.colors.green,
			},
			{
				key: "auto",
				label: "Auto",
				icon: AutoModeIcon,
				color: theme.colors.primaryBrand,
			},
		],
		[theme],
	);
	const connectivity = useSelector(
		(state) => state.deviceStatus_state.connection[serial_no]?.connection || false,
	);
	const thermoModes = useSelector(
		(state) =>
			state.settings_state?.settings_data[serial_no]?.[switchData?.switch_id || 1]?.hvac_mode_sts,
	);

	const AVAILABLE_MODES = useMemo(() => {
		if (!switchData?.hvac_mode_options?.length) return THERMOSTAT_MODES;

		const allowedModes = switchData?.hvac_mode_options?.map((m) => m.toLowerCase());

		return THERMOSTAT_MODES.filter((mode) => allowedModes?.includes(mode.key));
	}, [switchData, THERMOSTAT_MODES]);

	const handlePress = async (modeKey) => {
		if (!connectivity) {
			return toastShow("Device is currently offline");
		}

		let selectedMode = THERMO_MODE_KEY[modeKey];

		dispatch(
			updateDeviceSettings({
				serial_no,
				relayId: switchData?.switch_id,
				settings: { [SETTINGS_KEY.HVAC_MODE]: selectedMode },
			}),
		);

		try {
			const frameData = {
				hvac_mode: selectedMode,
				paramId: 0,
				setorquery: 1,
			};
			const frame = await thermoStatSettings(frameData);

			await sendMessage(frame, serial_no, SERVER, undefined, undefined, [84], "", "");

			dispatch(clearPendingSettings());

			dispatch(
				addPendingSetting({
					paramId: 0,
					key: SETTINGS_KEY.HVAC_MODE,
					value: selectedMode,
				}),
			);
		} catch (e) {
			saveConsole("error", "AutoFan Setting Update", e);
		}
	};
	return (
		<View
          {...elementProps("ThermostatModes_Container")} style={{ flexDirection: "row", marginBottom: hpFromPx(12) }}>
			{AVAILABLE_MODES.map((mode) => {
				const isActive = THERMO_MODE_STATUS[thermoModes] === mode.key;
				const Icon = mode.icon;

				return (
					<TouchableOpacity
						{...elementProps("ThermostatModes_Button")}
						key={mode.key}
						onPress={() => handlePress(mode.key)}
						style={{
							flex: 1,
							marginHorizontal: wpFromPx(4),
							paddingVertical: hpFromPx(14),
							backgroundColor: isActive
								? theme.colors.primaryBrand
								: theme.colors.secondary ?? "#F5F0EB",
							borderRadius: 16,
							alignItems: "center",
							justifyContent: "center",
							opacity: connectivity ? 1 : 0.6,
						}}
					>
						<Icon color={isActive ? "white" : mode.color} />

						<Text
							style={{
								marginTop: 6,
								fontSize: rfFromPx(isTablet ? 14 : 12),
								fontFamily: FONT_FAMILY_REGULAR,
								color: isActive ? "#FFF" : theme.colors.text,
								fontWeight: isActive ? "700" : "400",
							}}
						>
							{mode.label}
						</Text>
					</TouchableOpacity>
				);
			})}
		</View>
	);
};

export default ThermostatModes;