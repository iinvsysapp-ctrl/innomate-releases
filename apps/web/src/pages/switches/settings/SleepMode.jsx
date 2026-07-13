import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
	updateDeviceSettings,
	thermoStatSettings,
	addPendingSetting,
	clearPendingSettings,
	SETTINGS_KEY,
	saveConsole,
	elementProps,
	setSettingsInfo,
} from "@packages/shared";
import { sendSocketIOMessage } from "@packages/shared/src/commonService/messageTransfer/sendSocketIOMessage";
import Toggle from "../../../utils/Toggle";
import { FONT } from "../../../config/fontConfig";

const DESCRIPTIONS = {
	on: "Sleep Mode is currently active. The thermostat is automatically adjusting the temperature gradually during sleep hours to improve comfort and reduce energy consumption. Fan speed and cooling cycles are optimized for quiet, efficient overnight operation.",
	off: "When enabled, Sleep Mode automatically adjusts the temperature gradually during sleep to improve comfort and reduce energy consumption. The system will slowly raise or lower the setpoint over the course of the night, helping you fall asleep comfortably and wake up refreshed without wasting energy.",
};

export default function SleepMode({ serial_no, device_Id, switchData, colors, onBack }) {
	const dispatch = useDispatch();
	const sleepMode = useSelector(
		(s) => s.settings_state?.settings_data?.[serial_no]?.[switchData]?.sleep_mode_sts,
	);
	const [isOn, setIsOn] = useState(!!sleepMode);
	const [loading, setLoading] = useState(false);

	useEffect(() => {
		setIsOn(!!sleepMode);
	}, [sleepMode]);

	const handleSave = async () => {
		setLoading(true);
		dispatch(
			updateDeviceSettings({
				serial_no,
				relayId: switchData,
				settings: { sleep_mode_sts: isOn },
			}),
		);
		try {
			const { frame, trancact } = await thermoStatSettings({
				sleep_mode: !!isOn,
				paramId: 6,
				setorquery: 1,
			});
			setSettingsInfo({
				deviceId: device_Id,
				paramId: 6,
				key: SETTINGS_KEY.SLEEP_MODE,
				toggle: isOn,
			});
			await sendSocketIOMessage(frame, serial_no, undefined, undefined, undefined, 84, trancact);
			dispatch(addPendingSetting({ paramId: 6, key: SETTINGS_KEY.SLEEP_MODE, toggle: isOn }));
		} catch (e) {
			saveConsole("error", "SleepMode Setting Update", e);
		}
		setLoading(false);
		onBack?.();
	};

	return (
		<div {...elementProps("SleepMode_Container")} style={container}>
			<div style={card(colors)}>
				<div style={row}>
					<span style={lbl(colors)}>{isOn ? "Sleep Mode Enabled" : "Sleep Mode Disabled"}</span>
					<Toggle isOn={isOn} onToggle={setIsOn} />
				</div>
				<p style={desc(colors)}>{isOn ? DESCRIPTIONS.on : DESCRIPTIONS.off}</p>
			</div>

			<button
				{...elementProps("SleepMode_Save_Button")}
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
