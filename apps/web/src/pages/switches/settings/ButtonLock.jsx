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
	toastShow,
	LockIcon,
} from "@packages/shared";
import { sendSocketIOMessage } from "@packages/shared/src/commonService/messageTransfer/sendSocketIOMessage";
import Toggle from "../../../utils/Toggle";
import { FONT } from "../../../config/fontConfig";

const DESCRIPTIONS = {
	on: "Button Lock is currently active. The physical buttons on the thermostat are disabled to prevent accidental or unauthorized changes. Use the app to adjust settings while the lock is enabled.",
	off: "When enabled, Button Lock disables the physical buttons on the thermostat, preventing accidental presses or unauthorized changes. You can still control the thermostat remotely through the app while the buttons are locked.",
};

export default function ButtonLock({
	serial_no,
	device_Id,
	switchData,
	colors,
	access,
	onBack,
}) {
	const dispatch = useDispatch();
	const button_lock = useSelector(
		(s) => s.settings_state?.settings_data?.[serial_no]?.[switchData]?.button_lock_sts,
	);
	const [isOn, setIsOn] = useState(!!button_lock);
	const [loading, setLoading] = useState(false);

	useEffect(() => {
		setIsOn(!!button_lock);
	}, [button_lock]);

	const handleToggle = (val) => {
		if (access == null || access == "1") setIsOn(val);
		else toastShow("You don't have permission to modify these settings.");
	};

	const handleSave = async () => {
		setLoading(true);
		dispatch(
			updateDeviceSettings({
				serial_no,
				relayId: switchData,
				settings: { button_lock_sts: isOn },
			}),
		);
		try {
			const { frame, trancact } = await thermoStatSettings({
				button_lock: !!isOn,
				paramId: 5,
				setorquery: 1,
			});
			setSettingsInfo({
				deviceId: device_Id,
				paramId: 5,
				key: SETTINGS_KEY.BUTTON_LOCK,
				toggle: isOn,
			});
			await sendSocketIOMessage(frame, serial_no, undefined, undefined, undefined, 84, trancact);
		} catch (e) {
			saveConsole("error", "ButtonLock Setting Update", e);
		}
		setLoading(false);
		onBack?.();
	};

	return (
		<div {...elementProps("ButtonLock_Container")} style={container}>
			<div style={card(colors)}>
				<div style={row}>
					<span style={lbl(colors)}>{isOn ? "Button Lock Enabled" : "Button Lock Disabled"}</span>
					<Toggle isOn={isOn} onToggle={handleToggle} />
				</div>
				<p style={desc(colors)}>{isOn ? DESCRIPTIONS.on : DESCRIPTIONS.off}</p>
			</div>

			<button
				{...elementProps("ButtonLock_SaveButton")}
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
const iconWrap = {
	display: "flex",
	alignItems: "center",
	marginRight: 8,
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
