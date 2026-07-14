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
	on: "Eco Mode is active. The thermostat is automatically reducing energy consumption by optimizing device performance and running schedules. Temperature setpoints are adjusted slightly to minimize energy use while maintaining acceptable comfort levels.",
	off: "Eco Mode reduces energy consumption automatically by optimizing device performance and schedules. When enabled, the thermostat intelligently manages temperature cycles to lower your energy footprint without significantly impacting comfort. Ideal for off-peak hours and unoccupied rooms.",
};

export default function EcoMode({ serial_no, device_Id, switchData, colors, onBack }) {
	const dispatch = useDispatch();
	const ecomode = useSelector(
		(s) => s.settings_state?.settings_data?.[serial_no]?.[switchData]?.eco_mode_sts,
	);
	const [isOn, setIsOn] = useState(!!ecomode);
	const [loading, setLoading] = useState(false);

	useEffect(() => {
		setIsOn(!!ecomode);
	}, [ecomode]);

	const handleSave = async () => {
		setLoading(true);
		dispatch(
			updateDeviceSettings({ serial_no, relayId: switchData, settings: { eco_mode_sts: isOn } }),
		);
		try {
			const { frame, trancact } = await thermoStatSettings({
				eco_mode: !!isOn,
				paramId: 5,
				setorquery: 1,
			});
			setSettingsInfo({
				deviceId: device_Id,
				paramId: 5,
				key: SETTINGS_KEY.ECO_MODE,
				toggle: isOn,
			});
			await sendSocketIOMessage(frame, serial_no, undefined, undefined, undefined, 84, trancact);
		} catch (e) {
			saveConsole("error", "EcoMode Setting Update", e);
		}
		setLoading(false);
		onBack?.();
	};

	return (
		<div {...elementProps("EcoMode_Container")} style={container}>
			<div style={card(colors)}>
				<div style={row}>
					<span style={lbl(colors)}>{isOn ? "Eco Mode Enabled" : "Eco Mode Disabled"}</span>
					<Toggle isOn={isOn} onToggle={setIsOn} />
				</div>
				<p style={desc(colors)}>{isOn ? DESCRIPTIONS.on : DESCRIPTIONS.off}</p>
			</div>

			<button
				{...elementProps("EcoMode_SaveButton")}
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
