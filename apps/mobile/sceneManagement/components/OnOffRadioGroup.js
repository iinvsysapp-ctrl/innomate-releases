import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { elementProps } from "@packages/shared";

/**
 * On/Off radio pair for a scene switch row. Shared by a normal switch's
 * desired_state and a thermostat's on_off_sts — only the bound value, the
 * change handler and the element-id prefix differ.
 *
 * `value` is the active boolean (true = On, false = Off; undefined = neither).
 * `disabled` dims to 0.4 and blocks interaction (e.g. switch not included).
 * `readOnly` dims to 0.5 and blocks interaction (view screen).
 * `styles` is the host screen's stylesheet (radioOuter/radioOuterActive/
 * radioInner/itemText) so the row matches its screen exactly.
 */
export default function OnOffRadioGroup({
	value,
	onChange,
	disabled = false,
	readOnly = false,
	styles,
	switchId,
	idPrefix = "Scene_Switch",
}) {
	const locked = readOnly || disabled;
	return (
		<View
			{...elementProps(`Scene_SwitchActions_${switchId}`)}
			style={{ flexDirection: "row", gap: 10, opacity: readOnly ? 0.5 : disabled ? 0.4 : 1 }}
		>
			{["On", "Off"].map((label) => {
				const val = label === "On";
				const active = value === val;
				return (
					<TouchableOpacity
						key={label}
						{...elementProps(`${idPrefix}_${switchId}_${label}`)}
						style={{ flexDirection: "row", alignItems: "center", gap: 4 }}
						activeOpacity={0.7}
						disabled={locked}
						onPress={locked ? undefined : () => onChange(val)}
					>
						<View
							{...elementProps(`Scene_RadioOuter_${switchId}_${label}`)}
							style={[styles.radioOuter, active && styles.radioOuterActive]}
						>
							{active && (
								<View
									{...elementProps(`Scene_RadioInner_${switchId}_${label}`)}
									style={styles.radioInner}
								/>
							)}
						</View>
						<Text {...elementProps(`Scene_RadioLabel_${switchId}_${label}`)} style={styles.itemText}>
							{label}
						</Text>
					</TouchableOpacity>
				);
			})}
		</View>
	);
}
