import {
	addPendingSetting,
	AutoModeIcon,
	clearPendingSettings,
	CoolModeIcon,
	HeatModeIcon,
	saveConsole,
	SERVER,
	SETTINGS_KEY,
	thermoStatSettings,
	updateDeviceSettings,
	VentModeIcon,
} from "@packages/shared";
import React, { useMemo, useState } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { useDispatch } from "react-redux";
import { sendMessage } from "../../Application_Configuration_Modules/Pairing_Communication_Module/messageSender/messageSender";

const ThermostatModes = ({
	theme,
	isTablet,
	wpFromPx,
	hpFromPx,
	rfFromPx,
	FONT_FAMILY_REGULAR,
	switchData,
	activeMode,
	setActiveMode,
	serial_no,
}) => {
	console.warn("thermomodessssssssssss", JSON.stringify(switchData));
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
	const AVAILABLE_MODES = useMemo(() => {
		if (!switchData?.hvac_mode_sts) return THERMOSTAT_MODES;

		// normalize API values → lowercase
		const allowedModes = switchData.hvac_mode_sts.map((m) => m.toLowerCase());

		return THERMOSTAT_MODES.filter((mode) => allowedModes.includes(mode.key));
	}, [switchData, THERMOSTAT_MODES]);
	const handlePress = async (modeKey) => {
		setActiveMode(modeKey);
		let Modes = {
			auto: 0,
			heat: 1,
			cool: 2,
			vent: 3,
		};
		let selectedMode = Modes[modeKey];

		dispatch(updateDeviceSettings({ serial_no, settings: { cooling_valve: selectedMode } }));
		dispatch(clearPendingSettings());

		try {
			const frameData = {
				hvac_mode: selectedMode,
				paramId: 0,
				setorquery: 1,
			};
			console.warn("frameData..........", JSON.stringify(frameData));
			const frame = await thermoStatSettings(frameData);

			console.warn("frame.......", JSON.stringify(frame));
			await sendMessage(frame, serial_no, SERVER, undefined, undefined, [84], "", "");
			dispatch(
				addPendingSetting({
					paramId: 0,
					key: SETTINGS_KEY.HVAC_MODE,
					toggle: selectedMode,
				}),
			);
		} catch (e) {
			saveConsole("error", "AutoFan Setting Update", e);
		}
	};
	return (
		<View style={{ flexDirection: "row", marginBottom: hpFromPx(12) }}>
			{AVAILABLE_MODES.map((mode) => {
				const isActive = activeMode === mode.key;
				const Icon = mode.icon;

				return (
					<TouchableOpacity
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
