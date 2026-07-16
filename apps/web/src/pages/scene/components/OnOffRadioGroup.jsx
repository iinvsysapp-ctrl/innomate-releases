import { elementProps } from "@packages/shared";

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
 * On/Off radio pair for a scene switch row. Used for both a normal switch's
 * desired_state and a thermostat's on_off_sts — the only differences are the
 * bound value, the change handler, and the element-id prefix.
 *
 * `value` is the active boolean (true = On, false = Off; undefined = neither).
 * `disabled` dims to 0.4 and blocks interaction (e.g. switch not included).
 * `readOnly` dims to 0.5 and blocks interaction (view screen).
 */
export default function OnOffRadioGroup({
	value,
	onChange,
	disabled = false,
	readOnly = false,
	theme,
	switchId,
	idPrefix = "Scene_Switch",
}) {
	const locked = readOnly || disabled;
	return (
		<div
			{...elementProps(`Scene_SwitchActions_${switchId}`)}
			className="flex items-center gap-3 flex-shrink-0"
			style={{ opacity: readOnly ? 0.5 : disabled ? 0.4 : 1 }}
		>
			<Radio
				label="On"
				active={value === true}
				disabled={locked}
				onClick={() => onChange(true)}
				theme={theme}
				elementId={`${idPrefix}_${switchId}_On`}
			/>
			<Radio
				label="Off"
				active={value === false}
				disabled={locked}
				onClick={() => onChange(false)}
				theme={theme}
				elementId={`${idPrefix}_${switchId}_Off`}
			/>
		</div>
	);
}
