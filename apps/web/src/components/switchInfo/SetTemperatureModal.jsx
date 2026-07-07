// SetTemperatureModal.jsx

import { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { motion, AnimatePresence } from "framer-motion";
import {
	addPendingSetting,
	clearPendingSettings,
	SERVER,
	SETTINGS_KEY,
	TemperatureIcon,
	thermoStatSettings,
	elementProps,
	setSettingsInfo,
	SET_TEMP_RANGE,
} from "@packages/shared";
import { sendSocketIOMessage } from "@packages/shared/src/commonService/messageTransfer/sendSocketIOMessage";

// ─── Slider thumb CSS (injected once, track fill now done via inline style) ───
const SLIDER_CSS_ID = "stt-thumb-css";
function injectThumbCSS(accent) {
	let el = document.getElementById(SLIDER_CSS_ID);
	if (!el) {
		el = document.createElement("style");
		el.id = SLIDER_CSS_ID;
		document.head.appendChild(el);
	}
	el.textContent = `
		.stt-range {
			-webkit-appearance: none; appearance: none;
			width: 100%; height: 6px; border-radius: 3px;
			outline: none; cursor: pointer;
		}
		.stt-range::-webkit-slider-thumb {
			-webkit-appearance: none; appearance: none;
			width: 26px; height: 26px; border-radius: 50%;
			background: ${accent}; border: 3px solid #fff;
			box-shadow: 0 2px 8px ${accent}55; cursor: pointer;
			transition: transform .1s, box-shadow .1s;
		}
		.stt-range::-webkit-slider-thumb:active {
			transform: scale(1.15);
			box-shadow: 0 4px 14px ${accent}88;
		}
		.stt-range::-moz-range-thumb {
			width: 26px; height: 26px; border-radius: 50%;
			background: ${accent}; border: 3px solid #fff;
			box-shadow: 0 2px 8px ${accent}55; cursor: pointer;
		}
	`;
}

// ─── Responsive hook ──────────────────────────────────────────────────────────
function useIsMobile() {
	const [isMobile, setIsMobile] = useState(() => window.innerWidth < 768);
	useEffect(() => {
		const mq = window.matchMedia("(max-width: 767px)");
		const handler = (e) => setIsMobile(e.matches);
		mq.addEventListener("change", handler);
		return () => mq.removeEventListener("change", handler);
	}, []);
	return isMobile;
}

// ─── Shared content ───────────────────────────────────────────────────────────
function SheetContent({
	temp,
	setTemp,
	accent,
	textPrimary,
	textSecondary,
	divider,
	handleConfirm,
	onClose,
	isMobile,
	minTemp,
	maxTemp,
}) {
	const fillPct = ((temp - minTemp) / (maxTemp - minTemp)) * 100;
	const trackFill = `linear-gradient(to right, ${accent} 0%, ${accent} ${fillPct}%, ${divider} ${fillPct}%, ${divider} 100%)`;

	const decrement = () => setTemp((prev) => Math.max(minTemp, prev - 1));
	const increment = () => setTemp((prev) => Math.min(maxTemp, prev + 1));
	const canDecrement = temp > minTemp;
	const canIncrement = temp < maxTemp;

	return (
		<>
			{/* Handle — mobile only */}
			{isMobile && (
				<div
					style={{
						width: 40,
						height: 4,
						borderRadius: 2,
						background: divider,
						margin: "0 auto 20px",
					}}
				/>
			)}

			{/* Header */}
			<div style={{ display: "flex", alignItems: "flex-start", gap: 12, marginBottom: 16 }}>
				<div
					style={{
						width: 40,
						height: 40,
						borderRadius: 20,
						flexShrink: 0,
						background: `${accent}18`,
						display: "flex",
						alignItems: "center",
						justifyContent: "center",
					}}
				>
					<TemperatureIcon width={18} height={18} color={accent} />
				</div>
				<div style={{ flex: 1 }}>
					<p
						style={{
							margin: "0 0 4px",
							fontSize: 16,
							fontWeight: 600,
							color: textPrimary,
							fontFamily: "system-ui,sans-serif",
						}}
					>
						Set Temperature
					</p>
					<p
						style={{
							margin: 0,
							fontSize: 12,
							lineHeight: 1.5,
							color: textSecondary,
							fontFamily: "system-ui,sans-serif",
						}}
					>
						System controls power automatically. The device turns ON/OFF to maintain your desired
						comfort level. Drag the slider or use the buttons to adjust the target temperature.
					</p>
				</div>
				{!isMobile && (
					<button
						{...elementProps("SetTemperatureModal_Close_Button")}
						onClick={onClose}
						style={{
							width: 30,
							height: 30,
							borderRadius: "50%",
							flexShrink: 0,
							border: `1px solid ${divider}`,
							background: "transparent",
							cursor: "pointer",
							display: "flex",
							alignItems: "center",
							justifyContent: "center",
							color: textSecondary,
							fontSize: 16,
							lineHeight: 1,
						}}
					>
						✕
					</button>
				)}
			</div>

			{/* Divider */}
			<div style={{ height: 0.5, background: divider, marginBottom: 20 }} />

			{/* Big temperature display with +/- buttons flanking it */}
			<div
				style={{
					display: "flex",
					alignItems: "center",
					justifyContent: "center",
					gap: 20,
					marginBottom: 20,
				}}
			>
				<button
					{...elementProps("SetTemperatureModal_Decrease_Button")}
					onClick={decrement}
					disabled={!canDecrement}
					style={{
						flexShrink: 0,
						width: 40,
						height: 40,
						borderRadius: 20,
						border: "none",
						background: `${accent}14`,
						color: accent,
						fontSize: 20,
						fontWeight: 700,
						cursor: canDecrement ? "pointer" : "not-allowed",
						opacity: canDecrement ? 1 : 0.4,
						display: "flex",
						alignItems: "center",
						justifyContent: "center",
						lineHeight: 1,
						transition: "transform .1s, opacity .15s",
					}}
					onMouseDown={(e) => canDecrement && (e.currentTarget.style.transform = "scale(0.92)")}
					onMouseUp={(e) => (e.currentTarget.style.transform = "scale(1)")}
					onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
				>
					−
				</button>

				<div style={{ display: "flex", alignItems: "flex-start", gap: 4 }}>
					<motion.span
						key={Math.round(temp)}
						initial={{ opacity: 0, y: -6 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.13 }}
						style={{
							fontSize: isMobile ? 64 : 72,
							fontWeight: 700,
							lineHeight: 1,
							color: accent,
							letterSpacing: "-2px",
						}}
					>
						{Math.round(temp)}°
					</motion.span>
					<span
						style={{
							fontSize: 16,
							fontWeight: 500,
							marginTop: isMobile ? 18 : 22,
							color: textSecondary,
						}}
					>
						Celsius
					</span>
				</div>

				<button
					{...elementProps("SetTemperatureModal_Increase_Button")}
					onClick={increment}
					disabled={!canIncrement}
					style={{
						flexShrink: 0,
						width: 40,
						height: 40,
						borderRadius: 20,
						border: "none",
						background: `${accent}14`,
						color: accent,
						fontSize: 20,
						fontWeight: 700,
						cursor: canIncrement ? "pointer" : "not-allowed",
						opacity: canIncrement ? 1 : 0.4,
						display: "flex",
						alignItems: "center",
						justifyContent: "center",
						lineHeight: 1,
						transition: "transform .1s, opacity .15s",
					}}
					onMouseDown={(e) => canIncrement && (e.currentTarget.style.transform = "scale(0.92)")}
					onMouseUp={(e) => (e.currentTarget.style.transform = "scale(1)")}
					onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
				>
					+
				</button>
			</div>

			{/* Slider card — unchanged */}
			<div
				style={{
					borderRadius: 16,
					border: `1px solid ${accent}22`,
					background: `${accent}0D`,
					padding: "14px 16px 10px",
					marginBottom: 24,
				}}
			>
				<div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
					{[
						{ val: `${minTemp}°C`, hint: "Min" },
						{ val: `${maxTemp}°C`, hint: "Max" },
					].map(({ val, hint }) => (
						<div key={hint}>
							<p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: accent }}>{val}</p>
							<p style={{ margin: 0, fontSize: 10, color: textSecondary }}>{hint}</p>
						</div>
					))}
				</div>

				<input
					{...elementProps("SetTemperatureModal_Range_Input")}
					type="range"
					min={minTemp}
					max={maxTemp}
					step={1}
					value={temp}
					onChange={(e) => setTemp(Number(e.target.value))}
					className="stt-range"
					style={{ background: trackFill }}
				/>

				<p
					style={{
						margin: "6px 0 0",
						fontSize: 11,
						textAlign: "center",
						color: textSecondary,
						fontFamily: "system-ui,sans-serif",
					}}
				>
					Drag to adjust target temperature
				</p>
			</div>

			{/* Buttons */}
			<div
				style={{ display: "flex", flexDirection: isMobile ? "column" : "row-reverse", gap: 10 }}
			>
				<button
					{...elementProps("SetTemperatureModal_Confirm_Button")}
					onClick={handleConfirm}
					style={{
						flex: isMobile ? undefined : 1,
						width: isMobile ? "100%" : undefined,
						padding: "13px 0",
						borderRadius: 14,
						border: "none",
						background: accent,
						color: "#fff",
						fontSize: 15,
						fontWeight: 600,
						cursor: "pointer",
						fontFamily: "system-ui,sans-serif",
						transition: "opacity .15s, transform .1s",
					}}
					onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.88")}
					onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
					onMouseDown={(e) => (e.currentTarget.style.transform = "scale(0.98)")}
					onMouseUp={(e) => (e.currentTarget.style.transform = "scale(1)")}
				>
					Set Temperature
				</button>
				<button
					{...elementProps("SetTemperatureModal_Close_Button")}
					onClick={onClose}
					style={{
						flex: isMobile ? undefined : 1,
						width: isMobile ? "100%" : undefined,
						padding: "13px 0",
						borderRadius: 14,
						border: `1px solid ${divider}`,
						background: "transparent",
						color: textSecondary,
						fontSize: 15,
						fontWeight: 500,
						cursor: "pointer",
						fontFamily: "system-ui,sans-serif",
						transition: "background .15s",
					}}
					onMouseEnter={(e) => (e.currentTarget.style.background = `${accent}08`)}
					onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
				>
					Cancel
				</button>
			</div>
		</>
	);
}
// ─── Main component ───────────────────────────────────────────────────────────
export default function SetTemperatureModal({
	visible = false,
	onClose,
	currentTemp = 24,
	theme,
	serial_no,
	deviceId,
}) {
	const dispatch = useDispatch();
	const isMobile = useIsMobile();
	const [temp, setTemp] = useState(currentTemp);

	const accent = theme?.colors?.primaryBrand ?? "#C9A050";
	const cardBg = theme?.colors?.card1 ?? "#FFFFFF";
	const textPrimary = theme?.colors?.text ?? "#1A1A1A";
	const textSecondary = theme?.colors?.textSecondary ?? "#888";
	const divider = theme?.colors?.divider1 ?? "rgba(0,0,0,0.08)";
	useEffect(() => {
		if (visible) {
			setTemp(currentTemp);
		}
	}, [visible, currentTemp]);
	// Thumb CSS only — track fill is now inline
	useEffect(() => {
		injectThumbCSS(accent);
	}, [accent]);

	// Sync to latest currentTemp whenever parent updates it
	useEffect(() => {
		setTemp(currentTemp);
	}, [currentTemp]);

	// Lock scroll while open
	useEffect(() => {
		if (!visible) return;
		const prev = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		return () => {
			document.body.style.overflow = prev;
		};
	}, [visible]);

	const handleConfirm = async () => {
		try {
			const rounded = Math.round(temp);
			const frameData = { room_temp_setpoint: rounded, paramId: 2 };
			const { frame, trancact } = await thermoStatSettings(frameData);
			sendSocketIOMessage(frame, serial_no, SERVER, undefined, undefined, [84], trancact, "");
			setSettingsInfo({
				deviceId: deviceId,
				paramId: 2,
				key: SETTINGS_KEY.SET_TEMP,
				value: rounded,
			});
		} catch (e) {
			console.error("[SetTemperatureModal]", e);
		}
		onClose?.();
	};

	const contentProps = {
		temp,
		setTemp,
		accent,
		cardBg,
		textPrimary,
		textSecondary,
		divider,
		handleConfirm,
		onClose,
		isMobile,
		minTemp: SET_TEMP_RANGE.MIN,
		maxTemp: SET_TEMP_RANGE.MAX,
	};

	return (
		<AnimatePresence>
			{visible && (
				<>
					{/* Backdrop */}
					<motion.div
						key="stt-backdrop"
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						exit={{ opacity: 0 }}
						transition={{ duration: 0.2 }}
						onClick={onClose}
						style={{ position: "fixed", inset: 0, zIndex: 50, background: "rgba(0,0,0,0.45)" }}
					/>

					{/* ── MOBILE: bottom sheet ─────────────────────────────── */}
					{isMobile ? (
						<motion.div
							key="stt-sheet"
							initial={{ y: "100%" }}
							animate={{ y: 0 }}
							exit={{ y: "100%" }}
							transition={{ type: "spring", stiffness: 320, damping: 32, mass: 0.9 }}
							style={{
								position: "fixed",
								bottom: 0,
								left: 0,
								right: 0,
								zIndex: 51,
								background: cardBg,
								borderTopLeftRadius: 28,
								borderTopRightRadius: 28,
								padding: "14px 20px 36px",
								boxShadow: "0 -4px 40px rgba(0,0,0,0.14)",
								boxSizing: "border-box",
							}}
						>
							<SheetContent {...contentProps} />
						</motion.div>
					) : (
						/* ── DESKTOP: centred popup ──────────────────────────── */
						<div
							{...elementProps("SetTemperatureModal_Container")}
							style={{
								position: "fixed",
								inset: 0,
								zIndex: 51,
								display: "flex",
								alignItems: "center",
								justifyContent: "center",
								padding: 20,
								pointerEvents: "none",
							}}
						>
							<motion.div
								key="stt-popup"
								initial={{ opacity: 0, scale: 0.94, y: 12 }}
								animate={{ opacity: 1, scale: 1, y: 0 }}
								exit={{ opacity: 0, scale: 0.94, y: 12 }}
								transition={{ type: "spring", stiffness: 380, damping: 30 }}
								style={{
									pointerEvents: "auto",
									width: "100%",
									maxWidth: 460,
									background: cardBg,
									borderRadius: 24,
									padding: "24px 28px 28px",
									boxShadow: "0 8px 40px rgba(0,0,0,0.18), 0 2px 8px rgba(0,0,0,0.08)",
									boxSizing: "border-box",
									position: "relative",
								}}
							>
								{/* Accent bar at top */}
								<div
									style={{
										position: "absolute",
										top: 0,
										left: 28,
										right: 28,
										height: 3,
										borderRadius: "0 0 3px 3px",
										background: `linear-gradient(90deg, transparent, ${accent}55, transparent)`,
									}}
								/>
								<SheetContent {...contentProps} />
							</motion.div>
						</div>
					)}
				</>
			)}
		</AnimatePresence>
	);
}
