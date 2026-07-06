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
	TemperatureIcon,
} from "@packages/shared";
import { sendSocketIOMessage } from "@packages/shared/src/commonService/messageTransfer/sendSocketIOMessage";
import Toggle from "../../../utils/Toggle";
import { FONT } from "../../../config/fontConfig";

const DESCRIPTIONS = {
	on: "The thermostat's display is currently showing the live room (ambient) temperature instead of the configured setpoint temperature. Turn this on to display the configured setpoint temperature.",
	off: "By default, the thermostat's display shows the configured setpoint temperature. Turn this off to have the display show the live room (ambient) temperature instead.",
};

export default function DisplayTemp({ serial_no, device_Id, switchData, colors, onBack }) {
	const dispatch = useDispatch();
	const displaySetpoint = useSelector(
		(s) => s.settings_state?.settings_data?.[serial_no]?.[switchData]?.display_temp_sel_sts,
	);
	const [isOn, setIsOn] = useState(!!displaySetpoint);
	const [loading, setLoading] = useState(false);

	useEffect(() => {
		setIsOn(!!displaySetpoint);
	}, [displaySetpoint]);

	const handleSave = async () => {
		setLoading(true);
		dispatch(
			updateDeviceSettings({
				serial_no,
				relayId: switchData,
				settings: { display_temp_sel_sts: isOn },
			}),
		);
		try {
			const { frame, trancact } = await thermoStatSettings({
				display_temp_sel: !!isOn,
				paramId: 8,
				setorquery: 1,
			});
			setSettingsInfo({
				deviceId: device_Id,
				paramId: 8,
				key: SETTINGS_KEY.DISPLAY_TEMP,
				toggle: isOn,
			});
			await sendSocketIOMessage(frame, serial_no, undefined, undefined, undefined, 84, trancact);
		} catch (e) {
			saveConsole("error", "DisplayTemp Setting Update", e);
		}
		setLoading(false);
		onBack?.();
	};

	return (
		<div {...elementProps("DisplayTemp_Container")} style={container}>
			<div style={card(colors)}>
				<div style={row}>
					<TemperatureIcon size={20} color={colors.darkBlueShade} />
					<span style={lbl(colors)}>
						{isOn ? "Showing Room Temperature" : "Showing Setpoint Temperature"}
					</span>
					<Toggle isOn={isOn} onToggle={setIsOn} />
				</div>
				<p style={desc(colors)}>{isOn ? DESCRIPTIONS.on : DESCRIPTIONS.off}</p>
			</div>

			<button
				{...elementProps("DisplayTemp_Save_Button")}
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
