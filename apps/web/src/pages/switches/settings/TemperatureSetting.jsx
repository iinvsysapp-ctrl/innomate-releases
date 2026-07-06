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
} from "@packages/shared";
import { sendSocketIOMessage } from "@packages/shared/src/commonService/messageTransfer/sendSocketIOMessage";
import { FONT } from "../../../config/fontConfig";

const TEMP_MIN = 16;
const TEMP_MAX = 32;

// Description is static — this screen has no toggle, just the slider
const DESCRIPTION =
	"System controls power automatically. Based on the temperature setpoint below, the device turns ON/OFF as needed to maintain your desired comfort level. Drag the slider to adjust the target temperature.";

function TemperatureSlider({ value, onChange, colors }) {
	const trackRef = useRef(null);
	const [dragging, setDragging] = useState(false);

	const pct = ((value - TEMP_MIN) / (TEMP_MAX - TEMP_MIN)) * 100;

	const posToTemp = (clientX) => {
		const rect = trackRef.current.getBoundingClientRect();
		const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
		return Math.round(TEMP_MIN + ratio * (TEMP_MAX - TEMP_MIN));
	};

	const onMouseDown = (e) => {
		setDragging(true);
		onChange(posToTemp(e.clientX));
	};

	useEffect(() => {
		if (!dragging) return;
		const move = (e) => onChange(posToTemp(e.clientX));
		const up = () => setDragging(false);
		window.addEventListener("mousemove", move);
		window.addEventListener("mouseup", up);
		return () => {
			window.removeEventListener("mousemove", move);
			window.removeEventListener("mouseup", up);
		};
	}, [dragging]);

	return (
		<div {...elementProps("TemperatureSetting_Container")}>
			<div
				style={{
					display: "flex",
					justifyContent: "space-between",
					alignItems: "center",
					marginBottom: 10,
				}}
			>
				<span style={{ fontSize: FONT?.SM || 13, fontWeight: 600, color: colors.textPrimary }}>
					Temperature
				</span>
				<span style={{ fontSize: 20, fontWeight: 700, color: colors.primaryBrand }}>
					{value}°C
				</span>
			</div>
			<div
				ref={trackRef}
				onMouseDown={onMouseDown}
				style={{
					height: 24,
					display: "flex",
					alignItems: "center",
					cursor: "pointer",
					userSelect: "none",
				}}
			>
				<div
					style={{
						position: "relative",
						width: "100%",
						height: 6,
						borderRadius: 3,
						background: colors.divider1,
					}}
				>
					<div
						style={{
							position: "absolute",
							left: 0,
							width: `${pct}%`,
							height: 6,
							borderRadius: 3,
							background: colors.primaryBrand,
						}}
					/>
					<div
						style={{
							position: "absolute",
							top: "50%",
							left: `${pct}%`,
							transform: "translate(-50%, -50%)",
							width: 22,
							height: 22,
							borderRadius: "50%",
							background: "#fff",
							border: `2px solid ${colors.primaryBrand}`,
							boxShadow: "0 1px 4px rgba(0,0,0,0.15)",
						}}
					/>
				</div>
			</div>
			<div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
				<span style={{ fontSize: 11, color: colors.textSecondary }}>{TEMP_MIN}°C</span>
				<span style={{ fontSize: 11, color: colors.textSecondary }}>{TEMP_MAX}°C</span>
			</div>
		</div>
	);
}

export default function TemperatureSetting({ serial_no, colors, onBack }) {
	const dispatch = useDispatch();
	const settingsDetails = useSelector((s) => s.settings_state?.settings_data?.[serial_no]);
	const [temp, setTemp] = useState(settingsDetails?.temp_setpoint ?? 24);
	const [loading, setLoading] = useState(false);

	const handleSave = async () => {
		setLoading(true);
		dispatch(updateDeviceSettings({ serial_no, settings: { room_temp_setpoint: temp } }));
		dispatch(clearPendingSettings());
		try {
			const { frame, trancact } = await thermoStatSettings({
				room_temp_setpoint: temp,
				paramId: 2,
				setorquery: 1,
			});
			await sendSocketIOMessage(frame, serial_no, undefined, undefined, undefined, 84, trancact);
			dispatch(addPendingSetting({ paramId: 2, key: SETTINGS_KEY.SET_TEMP, value: temp }));
		} catch (e) {
			saveConsole("error", "TemperatureSetting Update", e);
		}
		setLoading(false);
		onBack?.();
	};

	return (
		<div style={container}>
			<div style={card(colors)}>
				<div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
					<span style={{ fontSize: 16, color: colors.primaryBrand }}>🌡</span>
					<span style={lbl(colors)}>Temperature Setting</span>
				</div>
				<p style={desc(colors)}>{DESCRIPTION}</p>
				<div style={{ marginTop: 16 }}>
					<TemperatureSlider value={temp} onChange={setTemp} colors={colors} />
				</div>
			</div>

			<button
				{...elementProps("TemperatureSetting_Save_Button")}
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
