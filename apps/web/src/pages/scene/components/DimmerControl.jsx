import { useEffect, useState } from "react";
import { DEFAULT_LIGHT_DIMMER, elementProps } from "@packages/shared";
import { SWITCH_TYPE } from "@packages/shared/src/commonService/commonConfiguration/commonConstants";
import DimmerSlider from "../../switches/DimmerSlider";

const FAN_LABELS = ["Low", "Medium", "High", "Maximum"];

const mapFanValueToIndex = (value) => {
	if (value <= 25) return 0;
	if (value <= 50) return 1;
	if (value <= 75) return 2;
	return 3;
};

/**
 * Intensity / Speed slider for dimmer-capable switches inside a scene row.
 * Web port of the mobile DimmerControl — the label + current value stay
 * visible (in the brand color) even when the slider is disabled, e.g. in the
 * read-only view screen. Enabled only while the switch is included in the
 * scene with desired state ON.
 */
export default function DimmerControl({
	locationId,
	deviceId,
	switchId,
	enabled,
	sceneMapId,
	initialLevel,
	handleSliderUpdate,
	conrtolType,
	theme,
}) {
	const [displayValue, setDisplayValue] = useState(initialLevel);

	// A dimmer-capable switch may carry any switch_type — only fans are truly
	// "Fan Control". Normalise everything else to LIGHT_DIMMER so the slider
	// renders the stepped 25/50/75/100 labels instead of Off/On/Auto.
	const sliderType =
		conrtolType === SWITCH_TYPE.FAN_CONTROL ? SWITCH_TYPE.FAN_CONTROL : SWITCH_TYPE.LIGHT_DIMMER;
	const isSliderType =
		sliderType === SWITCH_TYPE.LIGHT_DIMMER || sliderType === SWITCH_TYPE.FAN_CONTROL;

	useEffect(() => {
		setDisplayValue(initialLevel);
	}, [initialLevel]);

	const intensityLabel =
		conrtolType !== SWITCH_TYPE.FAN_CONTROL
			? `${displayValue ?? DEFAULT_LIGHT_DIMMER}%`
			: displayValue == null
				? ""
				: (FAN_LABELS[mapFanValueToIndex(displayValue)] ?? "");

	return (
		<div {...elementProps(`Scene_DimmerControl_${switchId}`)} className="mt-2 w-full">
			<div className="flex items-center justify-between mb-1.5">
				<span className="text-xs font-bold" style={{ color: theme.colors.textPrimary }}>
					{conrtolType === SWITCH_TYPE.FAN_CONTROL ? "Speed" : "Intensity"}
				</span>
				<span className="text-sm font-bold" style={{ color: theme.colors.primaryBrand }}>
					{intensityLabel}
				</span>
			</div>
			<DimmerSlider
				connectivity={enabled && isSliderType}
				showToolTip={false}
				hideHeader
				showDisabledState
				conrtolType={sliderType}
				initialValue={initialLevel || DEFAULT_LIGHT_DIMMER}
				onValueChange={setDisplayValue}
				onValueChangeComplete={(value) =>
					handleSliderUpdate(locationId, deviceId, switchId, value, sceneMapId, conrtolType)
				}
				primaryColor={theme.colors.primaryBrand}
			/>
		</div>
	);
}
