import { DEFAULT_LIGHT_DIMMER, elementProps } from "@packages/shared";
import { THERMOSTAT } from "@packages/shared/src/commonService/commonConfiguration/commonConstants";
import Checkbox from "./Checkbox";
import ThermostatControls from "./ThermostatControls";
import DimmerControl from "./DimmerControl";

function Radio({ label, active, disabled, onClick, theme, elementId }) {
	return (
		<button
			{...elementProps(elementId)}
			type="button"
			onClick={onClick}
			disabled={disabled}
			className="flex items-center gap-1.5 bg-transparent border-0 p-0"
			style={{ cursor: disabled ? "default" : "pointer" }}
		>
			<span
				className="w-5 h-5 rounded-full border flex items-center justify-center flex-shrink-0"
				style={{ borderColor: theme.colors.primaryBrand }}
			>
				{active && (
					<span
						className="w-3 h-3 rounded-full"
						style={{ background: theme.colors.primaryBrand }}
					/>
				)}
			</span>
			<span className="text-sm" style={{ color: theme.colors.textSecondary }}>
				{label}
			</span>
		</button>
	);
}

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
	const isThermostat = sw.switch_type === THERMOSTAT;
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

	// Included rows get a tinted background so the selection is obvious at a glance
	const isHighlighted = !readOnly && checked;

	return (
		<div
			{...elementProps(`Scene_SwitchContainer_${sw.switch_id}`)}
			className="py-3 transition-colors"
			style={{
				borderBottom: isLast ? "none" : `1px solid ${theme.colors.divider1}`,
				background: isHighlighted ? theme.colors.primaryBrand + "14" : "transparent",
				borderRadius: isHighlighted ? 10 : 0,
				paddingLeft: isHighlighted ? 10 : 0,
				paddingRight: isHighlighted ? 10 : 0,
				marginTop: isHighlighted ? 4 : 0,
				marginBottom: isHighlighted ? 4 : 0,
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

				{!isThermostat && (
					<div
						{...elementProps(`Scene_SwitchActions_${sw.switch_id}`)}
						className="flex items-center gap-3 flex-shrink-0"
						style={{ opacity: readOnly ? 0.5 : checked ? 1 : 0.4 }}
					>
						<Radio
							label="On"
							active={selected === true}
							disabled={readOnly || !checked}
							onClick={() => setDesiredState(true)}
							theme={theme}
							elementId={`Scene_Switch_${sw.switch_id}_On`}
						/>
						<Radio
							label="Off"
							active={selected === false}
							disabled={readOnly || !checked}
							onClick={() => setDesiredState(false)}
							theme={theme}
							elementId={`Scene_Switch_${sw.switch_id}_Off`}
						/>
					</div>
				)}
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
