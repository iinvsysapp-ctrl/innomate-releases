import { useState, useRef, useEffect } from "react";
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
import { FONT } from "../../../config/fontConfig";
import { sendSocketIOMessage } from "@packages/shared/src/commonService/messageTransfer/sendSocketIOMessage";
import Toggle from "../../../utils/Toggle";
import TemperatureSlider from "../../../components/common/TemperatureSlider";

export const LOW_TEMP_RANGE = {
	MIN: 5,
	MAX: 15,
};

const BUTTON_SIZE = 36;
const ROW_GAP = 12;

const DESCRIPTIONS = {
	on: "Low Temperature protection is active. The system will trigger a heating response if the room temperature drops below the defined minimum threshold, preventing damage to equipment and ensuring occupant comfort in cold conditions.",
	off: "When disabled, there is no minimum temperature limit in effect. Temperature may drop freely with no automatic heating trigger. Enable this feature to protect equipment, pipes, and occupants from dangerously low temperatures. Especially recommended in cold climates or unoccupied spaces.",
};

export default function LowTemperature({ serial_no, device_Id, switchData, colors, onBack }) {
	const dispatch = useDispatch();
	const toggle = useSelector(
		(s) => s.settings_state?.settings_data?.[serial_no]?.[switchData]?.low_temp_protect_sts,
	);
	const value = useSelector(
		(s) =>
			s.settings_state?.settings_data?.[serial_no]?.low_temp_protect_setpoint_sts ??
			LOW_TEMP_RANGE?.MIN,
	);
	const [isOn, setIsOn] = useState(!!toggle);
	const [temp, setTemp] = useState(value);
	const [loading, setLoading] = useState(false);

	useEffect(() => {
		setIsOn(!!toggle);
		setTemp(value);
	}, [toggle, value]);
	const handleSave = async () => {
		setLoading(true);
		dispatch(
			updateDeviceSettings({
				serial_no,
				relayId: switchData,
				settings: { low_temp_protect_sts: isOn, low_temp_protect_setpoint_sts: temp },
			}),
		);
		try {
			const { frame, trancact } = await thermoStatSettings({
				low_temp_setpoint: temp,
				low_temp_protect: !!isOn,
				paramId: 7,
				setorquery: 1,
			});
			setSettingsInfo({
				deviceId: device_Id,
				paramId: 7,
				key: SETTINGS_KEY.LOW_TEMP,
				value: temp,
				toggle: isOn,
			});
			await sendSocketIOMessage(frame, serial_no, undefined, undefined, undefined, 84, trancact);
		} catch (e) {
			saveConsole("error", "LowTemperature Setting Update", e);
		}
		setLoading(false);
		onBack?.();
	};

	return (
		<div {...elementProps("LowTemperature_Container")} style={container}>
			<div style={card(colors)}>
				{/* Header row with toggle */}
				<div style={row}>
					<div style={{ display: "flex", alignItems: "center", gap: 10, flex: 1 }}>
						<span style={lbl(colors)}>Low Temperature Limit</span>
					</div>
					<Toggle isOn={isOn} onToggle={setIsOn} />
				</div>

				{/* Dynamic description changes based on toggle */}
				<p style={desc(colors)}>{isOn ? DESCRIPTIONS.on : DESCRIPTIONS.off}</p>

				{/* Decrement / slider (with label + value) / increment row */}
				<div
					style={{
						display: "flex",
						alignItems: "center",
						gap: ROW_GAP,
						marginTop: 16,
					}}
				>
					<button
						{...elementProps("LowTemperature_Decrease")}
						type="button"
						disabled={!isOn || temp <= LOW_TEMP_RANGE.MIN}
						onClick={() => setTemp((prev) => Math.max(LOW_TEMP_RANGE.MIN, prev - 1))}
						style={stepBtn(colors, !isOn || temp <= LOW_TEMP_RANGE.MIN)}
					>
						−
					</button>

					<TemperatureSlider value={temp} onChange={setTemp} disabled={!isOn} colors={colors} />

					<button
						{...elementProps("LowTemperature_Increase")}
						type="button"
						disabled={!isOn || temp >= LOW_TEMP_RANGE.MAX}
						onClick={() => setTemp((prev) => Math.min(LOW_TEMP_RANGE.MAX, prev + 1))}
						style={stepBtn(colors, !isOn || temp >= LOW_TEMP_RANGE.MAX)}
					>
						+
					</button>
				</div>

				{/* Range hint */}
				<p
					style={{
						fontSize: 11,
						color: colors.textSecondary,
						textAlign: "center",
						marginTop: 8,
						marginBottom: 0,
					}}
				>
					Range: {LOW_TEMP_RANGE.MIN}°C – {LOW_TEMP_RANGE.MAX}°C
				</p>
			</div>

			<button
				{...elementProps("LowTemperature_SaveButton")}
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
	fontSize: FONT?.BASE || 16,
	fontWeight: 600,
	color: c.textPrimary,
	flex: 1,
});
const desc = (c) => ({
	fontSize: FONT?.SECONDARY || 14,
	color: c.textSecondary,
	lineHeight: 1.6,
	margin: 0,
});
const stepBtn = (c, disabled) => ({
	flexShrink: 0,
	width: BUTTON_SIZE,
	height: BUTTON_SIZE,
	borderRadius: BUTTON_SIZE / 2,
	display: "flex",
	alignItems: "center",
	justifyContent: "center",
	background: c.card2,
	border: "none",
	fontSize: 20,
	fontWeight: 700,
	color: c.textPrimary,
	opacity: disabled ? 0.4 : 1,
	cursor: disabled ? "not-allowed" : "pointer",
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
