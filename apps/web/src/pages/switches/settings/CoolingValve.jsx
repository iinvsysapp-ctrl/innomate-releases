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
	on: "Cooling is running — Valve is open. System is actively cooling the space. The cooling valve is currently open and refrigerant is circulating through the coil. Monitor the coil temperature to ensure efficient operation and avoid over-cooling.",
	off: "When enabled, the cooling valve will open to allow refrigerant flow through the system coil. The thermostat will control valve operation based on the current temperature setpoint and mode. Ensure the cooling system is properly charged before enabling this feature.",
};

export default function CoolingValve({ serial_no, device_Id, switchData, colors, onBack }) {
	const dispatch = useDispatch();
	const cooling_valve = useSelector(
		(s) => s.settings_state?.settings_data?.[serial_no]?.[switchData]?.cooling_valve_sts,
	);
	const [isOn, setIsOn] = useState(!!cooling_valve);
	const [loading, setLoading] = useState(false);

	useEffect(() => {
		setIsOn(!!cooling_valve);
	}, [cooling_valve]);

	const handleSave = async () => {
		setLoading(true);
		dispatch(
			updateDeviceSettings({
				serial_no,
				relayId: switchData,
				settings: { cooling_valve_sts: isOn },
			}),
		);
		try {
			const { frame, trancact } = await thermoStatSettings({
				cooling_valve: !!isOn,
				paramId: 4,
				setorquery: 1,
			});
			setSettingsInfo({
				deviceId: device_Id,
				paramId: 4,
				key: SETTINGS_KEY.COOLING_VALVE,
				toggle: coolingValveToggle,
			});
			await sendSocketIOMessage(frame, serial_no, undefined, undefined, undefined, 84, trancact);
		} catch (e) {
			saveConsole("error", "CoolingValve Setting Update", e);
		}
		setLoading(false);
		onBack?.();
	};

	return (
		<div {...elementProps("CoolingValve_Container")} style={container}>
			<div style={card(colors)}>
				<div style={row}>
					<span style={lbl(colors)}>
						{isOn ? "Cooling Valve Enabled" : "Cooling Valve Disabled"}
					</span>
					<Toggle isOn={isOn} onToggle={setIsOn} />
				</div>
				<p style={desc(colors)}>{isOn ? DESCRIPTIONS.on : DESCRIPTIONS.off}</p>
			</div>

			<button
				{...elementProps("CoolingValve_SaveButton")}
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
