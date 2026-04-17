import { AutoModeIcon, CoolModeIcon, HeatModeIcon, VentModeIcon } from "@packages/shared";
import React, { useMemo, useState } from "react";
import { View, Text, TouchableOpacity } from "react-native";

const ThermostatModes = ({
	theme,
	isTablet,
	wpFromPx,
	hpFromPx,
	rfFromPx,
	FONT_FAMILY_REGULAR,
	onChange, // optional callback
}) => {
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
	const [activeMode, setActiveMode] = useState("cool");

	const handlePress = (modeKey) => {
		setActiveMode(modeKey);
		onChange?.(modeKey); // send to parent if needed
	};
	return (
		<View style={{ flexDirection: "row", marginBottom: hpFromPx(12) }}>
			{THERMOSTAT_MODES.map((mode) => {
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
