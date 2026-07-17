import { DEFAULT_LIGHT_DIMMER, elementProps } from "@packages/shared";
import { SWITCH_TYPE } from "@packages/shared/src/commonService/commonConfiguration/commonConstants";
import Checkbox from "./Checkbox";
import ThermostatControls from "./ThermostatControls";
import DimmerControl from "./DimmerControl";
import OnOffRadioGroup from "./OnOffRadioGroup";

/**
 * One switch inside a location group.
 *
 * Create/edit mode: shows an include-checkbox — the switch is only added to
 * the scene while the checkbox is ticked; all controls stay disabled until
 * then. View mode (readOnly): no checkbox, controls shown dimmed.
 */
export default function SwitchRow({
	location,
	sw,
	selection,
	readOnly = false,
	isLast = false,
	onToggleInclude,
	handleSelectionUpdate,
	handleSliderUpdate,
	theme,
}) {
	const isThermostat = sw.switch_type === SWITCH_TYPE.THERMOSTAT;
	const isDimmer = sw?.is_dimmer_supported == 1 || sw?.is_dimmer_supported == true;
	const checked = readOnly ? true : !!selection;
	const selected = readOnly ? sw?.desired_state : selection?.desired_state;
	const sceneMapId = selection?.scene_map_id ?? sw?.scene_map_id ?? null;
	const currentLevel = selection?.current_level ?? sw?.current_level ?? DEFAULT_LIGHT_DIMMER;

	const setDesiredState = (value) => {
		if (readOnly || !checked) return;
		handleSelectionUpdate(
			location.location_id,
			sw.device_id,
			sw.switch_id,
			"desired_state",
			value,
			sceneMapId,
			false,
		);
	};

	// Thermostat on/off (server maps on_off_sts -> "onOff") — shown as On/Off
	// radios beside the name, same as other switches.
	const hasOnOff = sw.on_off_sts !== undefined || sw.onOff !== undefined;
	const onOffOn = readOnly
		? (sw.on_off_sts ?? sw.onOff)
		: (selection?.on_off_sts ?? sw.on_off_sts ?? sw.onOff);
	const setOnOff = (value) => {
		if (readOnly || !checked) return;
		handleSelectionUpdate(
			location.location_id,
			sw.device_id,
			sw.switch_id,
			"on_off_sts",
			value,
			sceneMapId,
			false,
		);
	};

	// Included rows get a tinted background so the selection is obvious at a glance.
	// Padding/margins stay constant so ticking a switch doesn't shift the content.
	const isHighlighted = !readOnly && checked;

	return (
		<div
			{...elementProps(`Scene_SwitchContainer_${sw.switch_id}`)}
			className="py-3 px-2.5 my-1 transition-colors"
			style={{
				borderBottom: isLast ? "none" : `1px solid ${theme.colors.divider1}`,
				background: isHighlighted ? theme.colors.primaryBrand + "14" : "transparent",
				borderRadius: 10,
			}}
		>
			<div className="flex items-center justify-between gap-3">
				<div className="flex items-center gap-3 min-w-0 flex-1">
					{!readOnly && (
						<Checkbox
							checked={checked}
							onChange={(include) => onToggleInclude(location, sw, include)}
							theme={theme}
							elementId={`Scene_Include_${sw.switch_id}`}
						/>
					)}
					<div className="min-w-0" style={{ opacity: checked ? 1 : 0.55 }}>
						<div
							className="text-sm font-semibold truncate"
							style={{ color: theme.colors.textPrimary }}
						>
							{sw.switch_name}
						</div>
						<div className="text-xs truncate mt-0.5" style={{ color: theme.colors.textSecondary }}>
							{sw.device_name ?? "Device"}
						</div>
					</div>
				</div>

				{!isThermostat ? (
					<OnOffRadioGroup
						value={selected}
						onChange={setDesiredState}
						disabled={!checked}
						readOnly={readOnly}
						theme={theme}
						switchId={sw.switch_id}
						idPrefix="Scene_Switch"
					/>
				) : hasOnOff ? (
					<OnOffRadioGroup
						value={onOffOn}
						onChange={setOnOff}
						disabled={!checked}
						readOnly={readOnly}
						theme={theme}
						switchId={sw.switch_id}
						idPrefix="Scene_OnOff"
					/>
				) : null}
			</div>

			{isThermostat && (
				<ThermostatControls
					switch_data={sw}
					selection={selection}
					locationId={location.location_id}
					sceneMapId={sceneMapId}
					theme={theme}
					disabled={readOnly || !checked}
					handleSelectionUpdate={handleSelectionUpdate}
				/>
			)}

			{isDimmer && (
				<DimmerControl
					locationId={location.location_id}
					deviceId={sw.device_id}
					switchId={sw.switch_id}
					enabled={!readOnly && checked && selected === true}
					sceneMapId={sceneMapId}
					initialLevel={currentLevel}
					handleSliderUpdate={handleSliderUpdate}
					conrtolType={sw?.switch_type}
					theme={theme}
				/>
			)}
		</div>
	);
}
