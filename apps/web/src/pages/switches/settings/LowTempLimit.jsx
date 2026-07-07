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
import { FONT } from "../../../config/fontConfig";
import { sendSocketIOMessage } from "@packages/shared/src/commonService/messageTransfer/sendSocketIOMessage";
import Toggle from "../../../utils/Toggle";

const TEMP_MIN = 16;
const TEMP_MAX = 32;

const DESCRIPTIONS = {
	on: "Low Temperature protection is active. The system will trigger a heating response if the room temperature drops below the defined minimum threshold, preventing damage to equipment and ensuring occupant comfort in cold conditions.",
	off: "When disabled, there is no minimum temperature limit in effect. Temperature may drop freely with no automatic heating trigger. Enable this feature to protect equipment, pipes, and occupants from dangerously low temperatures. Especially recommended in cold climates or unoccupied spaces.",
};

function TemperatureSlider({ value, onChange, disabled, colors }) {
	const trackRef = useRef(null);
	const [dragging, setDragging] = useState(false);

	const pct = ((value - TEMP_MIN) / (TEMP_MAX - TEMP_MIN)) * 100;

	const posToTemp = (clientX) => {
		const rect = trackRef.current.getBoundingClientRect();
		const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
		return Math.round(TEMP_MIN + ratio * (TEMP_MAX - TEMP_MIN));
	};

	const onMouseDown = (e) => {
		if (disabled) return;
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
		<div style={{ opacity: disabled ? 0.45 : 1 }}>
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
					cursor: disabled ? "default" : "pointer",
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

export default function LowTemperature({ serial_no, colors, onBack }) {
	const dispatch = useDispatch();
	const settingsDetails = useSelector((s) => s.settings_state?.settings_data?.[serial_no]);
	const [isOn, setIsOn] = useState(!!settingsDetails?.low_temp_protection);
	const [temp, setTemp] = useState(settingsDetails?.temp_setpoint ?? 16);
	const [loading, setLoading] = useState(false);

	const handleSave = async () => {
		setLoading(true);
		dispatch(
			updateDeviceSettings({
				serial_no,
				settings: { low_temp_protect_sts: isOn, low_temp_protect_setpoint_sts: temp },
			}),
		);
		dispatch(clearPendingSettings());
		try {
			const { frame, trancact } = await thermoStatSettings({
				low_temp_setpoint: temp,
				low_temp_protect: !!isOn,
				paramId: 7,
				setorquery: 1,
			});
			await sendSocketIOMessage(frame, serial_no, undefined, undefined, undefined, 84, trancact);
			dispatch(
				addPendingSetting({ paramId: 7, key: SETTINGS_KEY.LOW_TEMP, value: temp, toggle: isOn }),
			);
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
						<span style={{ fontSize: 16, color: colors.primaryBrand }}>🌡</span>
						<span style={lbl(colors)}>Low Temperature Limit</span>
					</div>
					<Toggle isOn={isOn} onToggle={setIsOn} />
				</div>

				{/* Dynamic description changes based on toggle */}
				<p style={desc(colors)}>{isOn ? DESCRIPTIONS.on : DESCRIPTIONS.off}</p>

				{/* Slider — always visible, disabled when toggle is off (mirrors mobile) */}
				<div style={{ marginTop: 16 }}>
					<TemperatureSlider value={temp} onChange={setTemp} disabled={!isOn} colors={colors} />
				</div>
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
