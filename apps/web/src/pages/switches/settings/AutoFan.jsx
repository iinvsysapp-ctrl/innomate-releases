import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
	updateDeviceSettings,
	thermoStatSettings,
	addPendingSetting,
	clearPendingSettings,
	SETTINGS_KEY,
	saveConsole,
	elementProps,
} from "@packages/shared";
import { sendSocketIOMessage } from "@packages/shared/src/commonService/messageTransfer/sendSocketIOMessage";
import Toggle from "../../../utils/Toggle";
import { FONT } from "../../../config/fontConfig";

const DESCRIPTIONS = {
	on: "Auto Fan is currently active. The fan speed adjusts automatically based on the room temperature and thermostat mode. Manual fan speed control is disabled while this feature is enabled. For best results, ensure the temperature setpoint is configured correctly.",
	off: "When enabled, the thermostat will automatically regulate fan speed based on real-time temperature readings. Manual fan control will be overridden. This helps maintain consistent comfort levels without requiring manual adjustments throughout the day.",
};

export default function AutoFan({ serial_no, colors, onBack }) {
	const dispatch = useDispatch();
	const settingsDetails = useSelector((s) => s.settings_state?.settings_data?.[serial_no]);
	const [isOn, setIsOn] = useState(!!settingsDetails?.auto_fan);
	const [loading, setLoading] = useState(false);

	const handleSave = async () => {
		setLoading(true);
		dispatch(updateDeviceSettings({ serial_no, settings: { auto_fan: isOn } }));
		dispatch(clearPendingSettings());
		try {
			const { frame, trancact } = await thermoStatSettings({
				auto_fan: !!isOn,
				paramId: 9,
				setorquery: 1,
			});
			await sendSocketIOMessage(frame, serial_no, undefined, undefined, undefined, 84, trancact);
			dispatch(addPendingSetting({ paramId: 9, key: SETTINGS_KEY.AUTO_FAN, toggle: isOn }));
		} catch (e) {
			saveConsole("error", "AutoFan Setting Update", e);
		}
		setLoading(false);
		onBack?.();
	};

	return (
		<div {...elementProps("AutoFan_Container")} style={container}>
			<div style={card(colors)}>
				<div style={row}>
					<span style={lbl(colors)}>{isOn ? "Auto Fan Enabled" : "Auto Fan Disabled"}</span>
					<Toggle isOn={isOn} onToggle={setIsOn} />
				</div>
				<p style={desc(colors)}>{isOn ? DESCRIPTIONS.on : DESCRIPTIONS.off}</p>
			</div>

			<button
				{...elementProps("AutoFan_SaveButton")}
				onClick={handleSave}
				disabled={loading}
				style={saveBtn(colors, loading)}
			>
				{loading ? "Saving…" : "Save"}
			</button>
		</div>
	);
}

const container = {
	display: "flex",
	flexDirection: "column",
	gap: 16,
	flex: 1,
	overflowY: "auto",
};
const card = (c) => ({
	background: c.card1,
	borderRadius: 12,
	padding: 16,
	border: `0.5px solid ${c.divider1}`,
});
const row = {
	display: "flex",
	alignItems: "flex-start",
	justifyContent: "space-between",
	gap: 12,
	marginBottom: 12,
};
const lbl = (c) => ({
	fontSize: FONT?.BASE || 14,
	fontWeight: 600,
	color: c.textPrimary,
	flex: 1,
});
const desc = (c) => ({
	fontSize: FONT?.SM || 13,
	color: c.textSecondary,
	lineHeight: 1.6,
	margin: 0,
});
const saveBtn = (c, l) => ({
	width: "100%",
	padding: 12,
	borderRadius: 10,
	border: "none",
	background: l ? c.divider1 : c.primaryBrand,
	color: "#fff",
	fontSize: FONT?.BASE || 14,
	fontWeight: 600,
	cursor: l ? "not-allowed" : "pointer",
	marginTop: "auto",
});
