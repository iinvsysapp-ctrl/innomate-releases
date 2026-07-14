import React, { useEffect, useState, useMemo, useCallback } from "react";
import { Text, View } from "react-native";
import DimmerSlider from "../../Application_Configuration_Modules/Scheduler_Module/Components/dimmerSlider";
import {
	DEFAULT_LIGHT_DIMMER,
	elementProps,
} from "@packages/shared";
import { SWITCH_TYPE } from "@packages/shared/src/commonService/commonConfiguration/commonConstants";

export const DimmerControl = React.memo(
	({
		locationId,
		deviceId,
		switchId,
		selected,
		scene_map_id,
		initialLevel,
		handleSliderUpdate,
		styles,
		app_theme,

		hpFromPx,
		conrtolType,
	}) => {
		const [displayValue, setDisplayValue] = useState(initialLevel);

		useEffect(() => {
			setDisplayValue(initialLevel);
		}, [initialLevel]);

		const headerStyle = useMemo(
			() => ({
				flexDirection: "row",
				justifyContent: "space-between",
				marginBottom: hpFromPx(11),
				marginTop: hpFromPx(8),
			}),
			[hpFromPx],
		);

		const handleValueChangeComplete = useCallback(
			(value) => {
				handleSliderUpdate(locationId, deviceId, switchId, value, scene_map_id, conrtolType);
			},
			[handleSliderUpdate, locationId, deviceId, switchId, scene_map_id, conrtolType],
		);

		const mapFanValueToIndex = (value) => {
			if (value <= 25) return 0;
			if (value <= 50) return 1;
			if (value <= 75) return 2;
			return 3;
		};

		const FAN_LABELS = ["Low", "Medium", "High", "Maximum"];

		const intensityLabel = useMemo(() => {
			if (conrtolType !== SWITCH_TYPE.FAN_CONTROL) {
				return `${displayValue ?? DEFAULT_LIGHT_DIMMER}%`;
			}

			if (displayValue == null) return "";

			const index = mapFanValueToIndex(displayValue);
			return FAN_LABELS[index] ?? "";
		}, [displayValue, conrtolType]);

		return (
			<View {...elementProps("dimmer_control_component_Container")}>
				<View style={headerStyle}>
					<Text style={[styles.itemText, { color: app_theme.colors.textPrimary }]}>
						{conrtolType == SWITCH_TYPE.FAN_CONTROL ? "Speed" : "Intensity"}
					</Text>
					<Text style={[styles.itemText, { color: app_theme.colors.primaryBrand }]}>
						{intensityLabel}
					</Text>
				</View>

				<DimmerSlider
					connectivity={selected && (conrtolType === SWITCH_TYPE.LIGHT_DIMMER || conrtolType === SWITCH_TYPE.FAN_CONTROL)}
					showToolTip={false}
					conrtolType={conrtolType}
					initialValue={initialLevel || DEFAULT_LIGHT_DIMMER}
					onValueChange={setDisplayValue}
					onValueChangeComplete={handleValueChangeComplete}
				/>
			</View>
		);
	},
);
