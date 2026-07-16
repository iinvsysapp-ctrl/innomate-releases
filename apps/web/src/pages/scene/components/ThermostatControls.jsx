import { useEffect, useState } from "react";
import { elementProps, SET_TEMP_RANGE, THERMO_MODE_KEY, toTitleCase } from "@packages/shared";
import DimmerSlider from "../../switches/DimmerSlider";
import Toggle from "../../../components/common/Toggle";

/**
 * MODE / Temperature / Fan Speed / Eco Mode controls for a single thermostat
 * switch inside a scene row. Web port of the mobile ThermostatControls —
 * each section only renders if the underlying feature data is present.
 */
export default function ThermostatControls({
	switch_data,
	selection,
	locationId,
	sceneMapId,
	theme,
	disabled = false,
	handleSelectionUpdate,
}) {
	const activeHvacMode = selection?.hvac_mode_sts ?? switch_data.hvac_mode_sts ?? null;
	const currentSetpoint = selection?.setpoint_sts ?? switch_data.setpoint_sts ?? SET_TEMP_RANGE.MIN;
	const ecoOn = selection?.eco_mode_sts ?? switch_data.eco_mode_sts;

	const [localSetpoint, setLocalSetpoint] = useState(currentSetpoint);

	useEffect(() => {
		setLocalSetpoint(currentSetpoint);
	}, [currentSetpoint]);

	const hasHvacModes =
		Array.isArray(switch_data.hvac_mode_options) && switch_data.hvac_mode_options.length > 0;
	const hasTemperature = switch_data.setpoint_sts !== undefined && switch_data.setpoint_sts !== null;
	const hasFanSpeed =
		Array.isArray(switch_data.fan_speed_options) && switch_data.fan_speed_options.length > 0;
	const hasEcoMode = switch_data.eco_mode_sts !== undefined && switch_data.eco_mode_sts !== null;

	const update = (field, value) =>
		handleSelectionUpdate(
			locationId,
			switch_data.device_id,
			switch_data.switch_id,
			field,
			value,
			sceneMapId,
			false,
		);

	const commitSetpoint = (next) => {
		setLocalSetpoint(next);
		update("setpoint_sts", next);
	};

	const setpointPercent =
		((localSetpoint - SET_TEMP_RANGE.MIN) / (SET_TEMP_RANGE.MAX - SET_TEMP_RANGE.MIN)) * 100;

	const stepBtnStyle = (atLimit) => ({
		width: 32,
		height: 32,
		borderRadius: "50%",
		border: "none",
		background: theme.colors.card2,
		color: theme.colors.textPrimary,
		fontSize: 18,
		fontWeight: 700,
		lineHeight: 1,
		cursor: disabled || atLimit ? "not-allowed" : "pointer",
		opacity: atLimit ? 0.4 : 1,
		flexShrink: 0,
	});

	return (
		<div
			{...elementProps(`Scene_ThermostatControls_${switch_data.switch_id}`)}
			className="mt-3 w-full flex flex-col gap-4"
			style={{ opacity: disabled ? 0.7 : 1, pointerEvents: disabled ? "none" : "auto" }}
		>

			{/* Mode / Temperature / Fan / Eco */}
			<div className="flex flex-col gap-4">
			{/* Mode — filled pill chips */}
			{hasHvacModes && (
				<div>
					<div className="text-xs font-bold mb-2" style={{ color: theme.colors.textPrimary }}>
						Mode
					</div>
					<div className="flex flex-wrap gap-2">
						{switch_data.hvac_mode_options.map((option) => {
							const isSelected = activeHvacMode === THERMO_MODE_KEY[option?.toLowerCase()];
							return (
								<button
									key={option}
									{...elementProps(`Scene_HvacMode_${switch_data.switch_id}_${option}`)}
									onClick={() => update("hvac_mode_sts", THERMO_MODE_KEY[option?.toLowerCase()])}
									className="px-4 py-1.5 rounded-full text-xs transition-all"
									style={{
										background: isSelected ? theme.colors.primaryBrand : theme.colors.card2,
										color: isSelected ? "#fff" : theme.colors.textPrimary,
										fontWeight: isSelected ? 700 : 500,
										border: "none",
										cursor: disabled ? "not-allowed" : "pointer",
									}}
								>
									{toTitleCase(option)}
								</button>
							);
						})}
					</div>
				</div>
			)}

			{/* Temperature */}
			{hasTemperature && (
				<div>
					<div className="flex items-center justify-between">
						<span className="text-xs font-bold" style={{ color: theme.colors.textPrimary }}>
							Temperature
						</span>
						<span className="text-lg font-bold" style={{ color: theme.colors.primaryBrand }}>
							{localSetpoint}°C
						</span>
					</div>
					<div className="flex items-center gap-3 mt-2">
						<button
							{...elementProps(`Scene_SetpointDecrease_${switch_data.switch_id}`)}
							disabled={disabled || localSetpoint <= SET_TEMP_RANGE.MIN}
							onClick={() => commitSetpoint(Math.max(SET_TEMP_RANGE.MIN, localSetpoint - 1))}
							style={stepBtnStyle(localSetpoint <= SET_TEMP_RANGE.MIN)}
						>
							−
						</button>
						<input
							{...elementProps(`Scene_SetpointSlider_${switch_data.switch_id}`)}
							type="range"
							min={SET_TEMP_RANGE.MIN}
							max={SET_TEMP_RANGE.MAX}
							step={1}
							disabled={disabled}
							value={localSetpoint}
							onChange={(e) => setLocalSetpoint(Math.round(Number(e.target.value)))}
							onMouseUp={(e) => update("setpoint_sts", Math.round(Number(e.target.value)))}
							onTouchEnd={(e) => update("setpoint_sts", Math.round(Number(e.target.value)))}
							className="flex-1 scene-temp-slider"
							style={{
								cursor: disabled ? "not-allowed" : "pointer",
								"--scene-slider-thumb": theme.colors.primaryBrand,
								background: `linear-gradient(to right, ${theme.colors.primaryBrand} 0%, ${theme.colors.primaryBrand} ${setpointPercent}%, ${theme.colors.divider1} ${setpointPercent}%, ${theme.colors.divider1} 100%)`,
							}}
						/>
						<button
							{...elementProps(`Scene_SetpointIncrease_${switch_data.switch_id}`)}
							disabled={disabled || localSetpoint >= SET_TEMP_RANGE.MAX}
							onClick={() => commitSetpoint(Math.min(SET_TEMP_RANGE.MAX, localSetpoint + 1))}
							style={stepBtnStyle(localSetpoint >= SET_TEMP_RANGE.MAX)}
						>
							+
						</button>
					</div>
				</div>
			)}

			{/* Fan Speed */}
			{hasFanSpeed && (
				<div>
					<div className="text-xs font-bold mb-2" style={{ color: theme.colors.textPrimary }}>
						Fan Speed
					</div>
					<DimmerSlider
						connectivity={!disabled}
						dimmerData={switch_data?.fan_speed_options}
						showToolTip={false}
						hideHeader
						showDisabledState
						conrtolType={switch_data?.switch_type}
						initialValue={selection?.fan_post_run_sts ?? switch_data?.fan_post_run_sts}
						onValueChangeComplete={(value) => update("fan_post_run_sts", Math.round(value))}
						disabled={disabled}
						primaryColor={theme.colors.primaryBrand}
					/>
				</div>
			)}

			{/* Eco Mode */}
			{hasEcoMode && (
				<div
					{...elementProps(`Scene_EcoModeRow_${switch_data.switch_id}`)}
					className="flex items-center justify-between rounded-2xl px-4 py-3"
					style={{ background: theme.colors.primaryBrand + "14" }}
				>
					<span className="text-xs font-bold" style={{ color: theme.colors.textPrimary }}>
						Eco Mode
					</span>
					<Toggle
						active={!!ecoOn}
						disabled={disabled}
						onChange={() => update("eco_mode_sts", !ecoOn)}
						size="sm"
					/>
				</div>
			)}
			</div>
		</div>
	);
}
