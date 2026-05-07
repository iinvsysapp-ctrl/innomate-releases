/**
 * DimmerSlider — single self-contained component
 *
 * Fixes vs previous version:
 *   • Thumb clipping: the slider area is padded by THUMB_RADIUS on each side so
 *     the thumb at step-0 (translateX -50%) never gets clipped by overflow:hidden.
 *   • Theme fallback: every theme.colors access has a safe fallback so undefined
 *     values never produce an invisible card.
 *   • overflow:hidden is now only on the decorative backdrop layer; the card
 *     content itself uses overflow:visible so the thumb can breathe.
 *
 * Props:
 *   title                {string}   card label top-left  (default "Control")
 *   icon                 {node}     optional icon beside title
 *   unit                 {string}   overrides auto suffix
 *   theme                {object}   app theme — card uses theme.colors.* when supplied
 *   primaryColor         {string}   accent colour (default "#C9A050")
 *   connectivity         {bool}     false → disabled
 *   conrtolType          {string}   "FAN_CONTROL"|"LIGHT_DIMMER"|"THERMOSTAT"|default continuous
 *   minValue/maxValue    {number}   continuous range
 *   initialValue/value   {number}   uncontrolled / controlled
 *   onValueChange        {fn}       fires on every move
 *   onValueChangeComplete{fn}       fires on release
 *   onChange/onChangeComplete       web aliases
 *   showTicks            {bool}
 *   showToolTip          {bool}
 *   dimmerData           {array}    [{label,value}] for THERMOSTAT
 *   disabled             {bool}     alias for !connectivity
 *   label                {string}   tooltip hint
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { elementProps } from "@packages/shared";

// ─── Constants ────────────────────────────────────────────────────────────────
export const FAN_CONTROL = "FAN_CONTROL";
export const LIGHT_DIMMER = "LIGHT_DIMMER";
export const THERMOSTAT = "THERMOSTAT";

const FAN_CONTROL_CONFIG = [25, 50, 75, 100];
const FAN_STEPS = FAN_CONTROL_CONFIG.length;
const SNAP_HYSTERESIS = 6;
const LABEL_HEIGHT = 22;
const TRACK_HEIGHT = 18;
const THUMB_RADIUS = 15; // half the thumb diameter

// ─── Helpers ──────────────────────────────────────────────────────────────────
function normaliseType(t = "") {
	return (t || "").toUpperCase().replace(/[^A-Z_]/g, "");
}
function mapFanValueToIndex(v) {
	if (v <= 25) return 0;
	if (v <= 50) return 1;
	if (v <= 75) return 2;
	return 3;
}
function getFanTooltipLabel(v) {
	if (v <= 25) return "Low";
	if (v <= 50) return "Medium";
	if (v <= 75) return "High";
	return "Maximum";
}

// ─── Animated value badge ─────────────────────────────────────────────────────
function ValueBadge({ value, unit, color }) {
	const [displayed, setDisplayed] = useState(value);
	const [flipping, setFlipping] = useState(false);
	const prev = useRef(value);

	useEffect(() => {
		if (String(value) === String(prev.current)) return;
		prev.current = value;
		setFlipping(true);
		const t = setTimeout(() => {
			setDisplayed(value);
			setFlipping(false);
		}, 130);
		return () => clearTimeout(t);
	}, [value]);

	return (
		<span
			style={{
				display: "inline-flex",
				alignItems: "baseline",
				gap: 2,
				fontFamily: "'DM Mono','Courier New',monospace",
				fontSize: 20,
				fontWeight: 700,
				color: color || "#C9A050",
				letterSpacing: "-0.5px",
				opacity: flipping ? 0 : 1,
				transform: flipping ? "translateY(-4px)" : "translateY(0)",
				transition: "opacity 0.13s ease, transform 0.13s ease",
			}}
		>
			{displayed}
			{unit && (
				<span style={{ fontSize: 11, fontWeight: 500, opacity: 0.65, marginLeft: 1 }}>{unit}</span>
			)}
		</span>
	);
}

// ─── Main component ───────────────────────────────────────────────────────────
export default function DimmerSlider({
	title = "Control",
	icon,
	unit,
	theme,
	connectivity = true,
	conrtolType = FAN_CONTROL,
	minValue = 1,
	maxValue = 100,
	initialValue,
	value: valueProp,
	onValueChange,
	onChange,
	onValueChangeComplete,
	onChangeComplete,
	showTicks = true,
	showToolTip = true,
	dimmerData,
	primaryColor = "#C9A050",
	disabled,
	label,
}) {
	// ── Aliases ──────────────────────────────────────────────────────────────
	const isEnabled = disabled !== undefined ? !disabled : connectivity;
	const startValue = initialValue ?? valueProp ?? minValue;
	const fireChange = onChange ?? onValueChange ?? (() => {});
	const fireComplete = onChangeComplete ?? onValueChangeComplete ?? (() => {});

	// ── Theme colours — every access has a hard fallback ─────────────────────
	const hasTheme = Boolean(theme?.colors);
	const accent = primaryColor || "#C9A050";

	// Card surface
	const cardBg =
		hasTheme && theme.colors.card1
			? theme.colors.card1
			: "linear-gradient(145deg,#FFFDF8 0%,#FDF8EF 60%,#FAF3E4 100%)";
	const divColor =
		hasTheme && theme.colors.divider1 ? theme.colors.divider1 : "rgba(201,160,80,0.25)";
	const titleCol =
		hasTheme && theme.colors.textSecondary ? theme.colors.textSecondary : "#A08050";
	const inactiveLabel =
		hasTheme && theme.colors.textSecondary ? theme.colors.textSecondary : "#bbb";
	const cardShadow = hasTheme
		? "0 1px 4px rgba(0,0,0,0.07),0 4px 20px rgba(0,0,0,0.05)"
		: "0 1px 3px rgba(180,150,80,0.12),0 4px 16px rgba(180,150,80,0.10),inset 0 1px 0 rgba(255,255,255,0.9)";
	const cardBorderColor =
		hasTheme && theme.colors.divider1 ? theme.colors.divider1 : "rgba(210,185,140,0.35)";
	const showGrain = !hasTheme;

	// ── Mode flags ───────────────────────────────────────────────────────────
	const normType = normaliseType(conrtolType);
	const isThermostatStepped = normType === THERMOSTAT;
	const isFanLike = normType === FAN_CONTROL || normType === LIGHT_DIMMER;
	const isContinuous = !isFanLike && !isThermostatStepped;

	// ── Thermostat step data ─────────────────────────────────────────────────
	const { thermostatLabels, thermostatValues } = useMemo(() => {
		if (!dimmerData || dimmerData.length === 0)
			return { thermostatLabels: ["Off", "On", "Auto"], thermostatValues: [0, 1, 2] };
		return {
			thermostatLabels: dimmerData.map((d) => d.label),
			thermostatValues: dimmerData.map((d) => d.value),
		};
	}, [dimmerData]);

	const thermoSteps = thermostatValues.length;
	const stepCount = isThermostatStepped ? thermoSteps : FAN_STEPS;

	// ── Track measurement ────────────────────────────────────────────────────
	// FIX: trackRef is the inner track element (not the padded wrapper) so
	// ResizeObserver measures the real available rail width.
	const trackRef = useRef(null);
	const [trackWidth, setTrackWidth] = useState(260); // sane non-zero default

	useEffect(() => {
		if (!trackRef.current) return;
		const ro = new ResizeObserver(([e]) => {
			const w = e.contentRect.width;
			if (w > 0) setTrackWidth(w);
		});
		ro.observe(trackRef.current);
		return () => ro.disconnect();
	}, []);

	const STEP_WIDTH = trackWidth / Math.max(1, stepCount - 1);

	// ── State ────────────────────────────────────────────────────────────────
	const [sliderValue, setSliderValue] = useState(startValue);
	const [thumbPx, setThumbPx] = useState(0);
	const [isDragging, setIsDragging] = useState(false);
	const [tooltipVisible, setTooltipVisible] = useState(false);

	// ── Refs ─────────────────────────────────────────────────────────────────
	const committedPx = useRef(0);
	const currentStepIndex = useRef(0);
	const lastCompletedValue = useRef(startValue);
	const isDraggingRef = useRef(false);
	const sliderValueRef = useRef(sliderValue);
	const tooltipTimer = useRef(null);
	const fireChangeRef = useRef(fireChange);
	const fireCompleteRef = useRef(fireComplete);

	useEffect(() => {
		fireChangeRef.current = fireChange;
	}, [fireChange]);
	useEffect(() => {
		fireCompleteRef.current = fireComplete;
	}, [fireComplete]);
	useEffect(() => {
		sliderValueRef.current = sliderValue;
	}, [sliderValue]);

	// ── Tooltip ──────────────────────────────────────────────────────────────
	const showTooltipFn = useCallback(() => {
		if (!showToolTip) return;
		if (tooltipTimer.current) clearTimeout(tooltipTimer.current);
		setTooltipVisible(true);
	}, [showToolTip]);

	const hideTooltipAfterDelay = useCallback(() => {
		if (!showToolTip) return;
		tooltipTimer.current = setTimeout(() => setTooltipVisible(false), 1500);
	}, [showToolTip]);

	useEffect(
		() => () => {
			if (tooltipTimer.current) clearTimeout(tooltipTimer.current);
		},
		[],
	);

	// ── resolveValue ─────────────────────────────────────────────────────────
	const resolveValue = useCallback(
		(px, anchorIndex = null) => {
			const clamped = Math.max(0, Math.min(trackWidth, px));
			if (isFanLike || isThermostatStepped) {
				const total = isFanLike ? FAN_STEPS : thermoSteps;
				let index;
				if (anchorIndex !== null) {
					const anchorPx = anchorIndex * STEP_WIDTH;
					const half = STEP_WIDTH / 2;
					if (clamped > anchorPx + half + SNAP_HYSTERESIS)
						index = Math.min(total - 1, anchorIndex + 1);
					else if (clamped < anchorPx - half - SNAP_HYSTERESIS)
						index = Math.max(0, anchorIndex - 1);
					else index = anchorIndex;
				} else {
					index = Math.max(0, Math.min(total - 1, Math.round(clamped / STEP_WIDTH)));
				}
				const snapPx = index * STEP_WIDTH;
				const value = isFanLike ? FAN_CONTROL_CONFIG[index] : thermostatValues[index];
				return { value, snapPx, index };
			}
			const value = Math.round(minValue + (clamped / trackWidth) * (maxValue - minValue));
			return { value, snapPx: clamped, index: null };
		},
		[
			trackWidth,
			isFanLike,
			isThermostatStepped,
			STEP_WIDTH,
			thermoSteps,
			thermostatValues,
			minValue,
			maxValue,
		],
	);

	// ── Init thumb ───────────────────────────────────────────────────────────
	const initThumb = useCallback(() => {
		if (trackWidth <= 0) return;
		let snapPx, value, index;
		if (isFanLike) {
			index = mapFanValueToIndex(startValue);
			value = FAN_CONTROL_CONFIG[index];
			snapPx = index * STEP_WIDTH;
		} else if (isThermostatStepped) {
			index = thermostatValues.indexOf(startValue);
			if (index === -1) index = 0;
			value = thermostatValues[index];
			snapPx = index * STEP_WIDTH;
		} else {
			value = startValue;
			snapPx = ((startValue - minValue) / Math.max(1, maxValue - minValue)) * trackWidth;
			snapPx = Math.max(0, Math.min(trackWidth, snapPx));
			index = null;
		}
		setThumbPx(snapPx);
		setSliderValue(value);
		committedPx.current = snapPx;
		lastCompletedValue.current = value;
		if (index !== null) currentStepIndex.current = index;
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [
		startValue,
		isFanLike,
		isThermostatStepped,
		STEP_WIDTH,
		thermostatValues,
		minValue,
		maxValue,
		trackWidth,
	]);

	useEffect(() => {
		initThumb();
	}, [initThumb, isEnabled]);

	// Controlled mode
	useEffect(() => {
		if (isDraggingRef.current || trackWidth <= 0 || valueProp === undefined) return;
		const rawPx = isContinuous
			? ((valueProp - minValue) / Math.max(1, maxValue - minValue)) * trackWidth
			: isFanLike
				? mapFanValueToIndex(valueProp) * STEP_WIDTH
				: thermostatValues.indexOf(valueProp) * STEP_WIDTH;
		const { snapPx, value, index } = resolveValue(Math.max(0, rawPx), null);
		setThumbPx(snapPx);
		setSliderValue(value);
		committedPx.current = snapPx;
		if (index !== null) currentStepIndex.current = index;
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [valueProp, trackWidth]);

	// ── Tick labels ──────────────────────────────────────────────────────────
	const tickLabels = useMemo(() => {
		if (isThermostatStepped) return thermostatLabels;
		if (isFanLike) return ["Low", "Med", "High", "Max"];
		return [];
	}, [isThermostatStepped, isFanLike, thermostatLabels]);

	const activeTickIndex = useMemo(() => {
		if (isThermostatStepped) {
			const i = thermostatValues.indexOf(sliderValue);
			return i === -1 ? 0 : i;
		}
		if (isFanLike) return mapFanValueToIndex(sliderValue);
		return -1;
	}, [sliderValue, isThermostatStepped, isFanLike, thermostatValues]);

	const tickConfig = isThermostatStepped ? thermostatValues : FAN_CONTROL_CONFIG;
	const lastTickIndex = tickConfig.length - 1;
	const showSteppedTicks = isFanLike || isThermostatStepped;
	const showLabels = showTicks && tickLabels.length > 0 && trackWidth > 0;

	// ── Badge display value ──────────────────────────────────────────────────
	const displayValue = useMemo(() => {
		if (isThermostatStepped) {
			const idx = thermostatValues.indexOf(sliderValue);
			return thermostatLabels[idx] ?? sliderValue;
		}
		if (isFanLike) return getFanTooltipLabel(sliderValue);
		return sliderValue;
	}, [sliderValue, isThermostatStepped, isFanLike, thermostatLabels, thermostatValues]);

	const autoUnit = unit !== undefined ? unit : isContinuous ? "%" : "";

	const getTooltipLabel = () => {
		if (isThermostatStepped) {
			const idx = thermostatValues.indexOf(sliderValue);
			return thermostatLabels[idx] ?? "–";
		}
		if (isFanLike || label === "Speed") return getFanTooltipLabel(sliderValue);
		return `${sliderValue}%`;
	};

	// Cream glow params (standalone mode only)
	const fillFraction = isFanLike
		? mapFanValueToIndex(sliderValue) / (FAN_STEPS - 1)
		: isThermostatStepped
			? thermostatValues.indexOf(sliderValue) / Math.max(1, thermostatValues.length - 1)
			: (sliderValue - minValue) / Math.max(1, maxValue - minValue);
	const glowX = `${10 + fillFraction * 80}%`;
	const glowOp = (0.06 + fillFraction * 0.14).toFixed(3);

	// ── Pointer handlers ─────────────────────────────────────────────────────
	// FIX: pointer coords are relative to trackRef, not the padded wrapper
	const handleTrackClick = useCallback(
		(e) => {
			if (!isEnabled || isDraggingRef.current) return;
			const rect = trackRef.current.getBoundingClientRect();
			const tapX = Math.max(0, Math.min(trackWidth, e.clientX - rect.left));
			const { value, snapPx, index } = resolveValue(tapX, null);
			setThumbPx(snapPx);
			setSliderValue(value);
			committedPx.current = snapPx;
			if (index !== null) currentStepIndex.current = index;
			fireChangeRef.current(value);
			if (value !== lastCompletedValue.current) {
				lastCompletedValue.current = value;
				fireCompleteRef.current(value);
			}
			showTooltipFn();
			hideTooltipAfterDelay();
		},
		[isEnabled, trackWidth, resolveValue, showTooltipFn, hideTooltipAfterDelay],
	);

	// wrapperRef is the padded container; we attach pointer events to it so the
	// full hit-area (including thumb overhang zone) is interactive
	const wrapperRef = useRef(null);

	const onPointerDown = useCallback(
		(e) => {
			if (!isEnabled) return;
			e.currentTarget.setPointerCapture(e.pointerId);
			isDraggingRef.current = true;
			setIsDragging(true);
			showTooltipFn();
		},
		[isEnabled, showTooltipFn],
	);

	const onPointerMove = useCallback(
		(e) => {
			if (!isDraggingRef.current || !isEnabled) return;
			const rect = trackRef.current.getBoundingClientRect();
			const absPx = Math.max(0, Math.min(trackWidth, e.clientX - rect.left));
			const { value, snapPx, index } = resolveValue(absPx, currentStepIndex.current);
			if (value !== sliderValueRef.current) {
				sliderValueRef.current = value;
				if (index !== null) currentStepIndex.current = index;
				setSliderValue(value);
				fireChangeRef.current(value);
			}
			setThumbPx(isContinuous ? absPx : snapPx);
			showTooltipFn();
		},
		[isEnabled, trackWidth, resolveValue, isContinuous, showTooltipFn],
	);

	const onPointerUp = useCallback(
		(e) => {
			if (!isDraggingRef.current || !isEnabled) return;
			isDraggingRef.current = false;
			setIsDragging(false);
			const rect = trackRef.current.getBoundingClientRect();
			const absPx = Math.max(0, Math.min(trackWidth, e.clientX - rect.left));
			const { value, snapPx, index } = resolveValue(absPx, null);
			setThumbPx(snapPx);
			setSliderValue(value);
			committedPx.current = snapPx;
			if (index !== null) currentStepIndex.current = index;
			if (value !== lastCompletedValue.current) {
				lastCompletedValue.current = value;
				fireCompleteRef.current(value);
			}
			hideTooltipAfterDelay();
		},
		[isEnabled, trackWidth, resolveValue, hideTooltipAfterDelay],
	);

	// ── Layout values ────────────────────────────────────────────────────────
	const fillPct = isContinuous
		? ((sliderValue - minValue) / Math.max(1, maxValue - minValue)) * 100
		: 0;
	const thumbLeft = Math.max(0, Math.min(trackWidth, thumbPx));
	const trackTop = THUMB_RADIUS - TRACK_HEIGHT / 2; // 15 - 9 = 6 px
	// FIX: sliderArea height must account for the thumb diameter
	const sliderAreaH = THUMB_RADIUS * 2 + (showLabels ? LABEL_HEIGHT + 4 : 0) + 4;

	// ── Render ───────────────────────────────────────────────────────────────
	return (
		<div
			{...elementProps("DimmerSlider_Container")}
			style={{
				position: "relative",
				borderRadius: 24,
				// FIX: overflow visible so thumb is never clipped by card edge;
				// decorative overlays are clipped by a separate inner backdrop
				overflow: "visible",
				opacity: isEnabled ? 1 : 0.55,
				transition: "opacity 0.2s",
				boxSizing: "border-box",
			}}
		>
			{/* ── Card surface (clipped separately) ──────────────────────── */}
			<div
				style={{
					position: "absolute",
					inset: 0,
					borderRadius: 24,
					background: cardBg,
					boxShadow: cardShadow,
					border: `1px solid ${cardBorderColor}`,
					overflow: "hidden",
					pointerEvents: "none",
				}}
			>
				{/* Grain + glow — cream/standalone mode only */}
				{showGrain && (
					<>
						<div
							style={{
								position: "absolute",
								inset: 0,
								background: `radial-gradient(ellipse 70% 60% at ${glowX} 110%, rgba(201,160,80,${glowOp}) 0%, transparent 70%)`,
								transition: "background 0.3s ease",
							}}
						/>
						<div
							style={{
								position: "absolute",
								inset: 0,
								backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E")`,
								opacity: 0.028,
								mixBlendMode: "multiply",
							}}
						/>
					</>
				)}
			</div>

			{/* ── Card content (sits above backdrop) ───────────────────────── */}
			<div
				style={{
					position: "relative",
					padding: "18px 20px 20px",
					boxSizing: "border-box",
				}}
			>
				{/* Header */}
				<div
					style={{
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between",
						marginBottom: 14,
					}}
				>
					<div style={{ display: "flex", alignItems: "center", gap: 8 }}>
						{icon && (
							<span
								style={{
									display: "flex",
									alignItems: "center",
									justifyContent: "center",
									width: 28,
									height: 28,
									borderRadius: 8,
									background: `${accent}18`,
									color: accent,
									flexShrink: 0,
								}}
							>
								{icon}
							</span>
						)}
						<span
							style={{
								fontSize: 12,
								fontWeight: 600,
								letterSpacing: "0.06em",
								textTransform: "uppercase",
								color: titleCol,
								fontFamily: "system-ui, sans-serif",
							}}
						>
							{title}
						</span>
					</div>

					<div style={{ display: "flex", alignItems: "center", gap: 6 }}>
						<span
							style={{
								width: 6,
								height: 6,
								borderRadius: "50%",
								flexShrink: 0,
								background: isEnabled ? accent : divColor,
								boxShadow: isEnabled ? `0 0 0 2px ${accent}28` : "none",
								transition: "background 0.3s, box-shadow 0.3s",
							}}
						/>
						<ValueBadge value={displayValue} unit={autoUnit} color={accent} />
					</div>
				</div>

				{/* ── Slider wrapper — FIX: padded by THUMB_RADIUS so thumb never clips ── */}
				<div
					ref={wrapperRef}
					{...elementProps("DimmerSlider_Slider")}
					style={{
						paddingLeft: THUMB_RADIUS,
						paddingRight: THUMB_RADIUS,
						boxSizing: "border-box",
						cursor: isEnabled ? "pointer" : "not-allowed",
						userSelect: "none",
						touchAction: "none",
					}}
					onClick={handleTrackClick}
					onPointerDown={onPointerDown}
					onPointerMove={onPointerMove}
					onPointerUp={onPointerUp}
					onPointerCancel={onPointerUp}
				>
					{/* Inner rail — this is what ResizeObserver and pointer coords reference */}
					<div ref={trackRef} style={{ position: "relative", height: sliderAreaH }}>
						{/* Track bar */}
						<div
							style={{
								position: "absolute",
								top: trackTop,
								left: 0,
								right: 0,
								height: TRACK_HEIGHT,
								borderRadius: 20,
								background: isEnabled
									? "linear-gradient(90deg,#E8E0D5,#D4B896,#C9A876)"
									: "linear-gradient(90deg,#D3D3D3,#A8A8A8,#808080)",
								overflow: "hidden",
							}}
						>
							{/* Continuous fill */}
							{isContinuous && (
								<div
									style={{
										position: "absolute",
										top: 0,
										left: 0,
										width: `${fillPct}%`,
										height: "100%",
										background: `linear-gradient(90deg,${accent}88,${accent})`,
										transition: isDragging ? "none" : "width 0.15s",
									}}
								/>
							)}
							{/* Tick marks — skip first + last */}
							{showTicks &&
								showSteppedTicks &&
								tickConfig.map((_, i) =>
									i === 0 || i === lastTickIndex ? null : (
										<div
											key={i}
											style={{
												position: "absolute",
												left: i * STEP_WIDTH,
												top: "50%",
												transform: "translateX(-50%) translateY(-50%)",
												width: 2,
												height: TRACK_HEIGHT * 0.6,
												backgroundColor: "rgba(255,255,255,0.55)",
												borderRadius: 1,
												pointerEvents: "none",
											}}
										/>
									),
								)}
						</div>

						{/* Thumb */}
						<div
							style={{
								position: "absolute",
								top: 0,
								left: thumbLeft,
								transform: "translateX(-50%)",
								width: THUMB_RADIUS * 2,
								height: THUMB_RADIUS * 2,
								borderRadius: "50%",
								backgroundColor: "#FFF",
								display: "flex",
								alignItems: "center",
								justifyContent: "center",
								boxShadow: isEnabled
									? "0 2px 8px rgba(0,0,0,0.20),0 1px 3px rgba(0,0,0,0.14)"
									: "none",
								zIndex: 10,
								transition: isDragging ? "none" : "left 0.12s ease",
								pointerEvents: "none",
								willChange: "left",
							}}
						>
							{/* Tooltip */}
							{showToolTip && tooltipVisible && (
								<div
									style={{
										position: "absolute",
										bottom: "100%",
										left: "50%",
										transform: "translateX(-50%)",
										marginBottom: 6,
										display: "flex",
										flexDirection: "column",
										alignItems: "center",
										pointerEvents: "none",
										zIndex: 20,
									}}
								>
									<div
										style={{
											minWidth: 64,
											padding: "5px 10px",
											backgroundColor: "#FFF",
											borderRadius: 8,
											display: "flex",
											alignItems: "center",
											justifyContent: "center",
											boxShadow: "0 1px 6px rgba(0,0,0,0.14)",
											whiteSpace: "nowrap",
										}}
									>
										<span style={{ fontSize: 13, fontWeight: 600, color: "#333" }}>
											{getTooltipLabel()}
										</span>
									</div>
									<div
										style={{
											width: 0,
											height: 0,
											borderLeft: "6px solid transparent",
											borderRight: "6px solid transparent",
											borderTop: "8px solid #FFF",
											marginTop: -1,
										}}
									/>
								</div>
							)}
							<div
								style={{ width: 20, height: 20, borderRadius: "50%", backgroundColor: "#F5F5F5" }}
							/>
						</div>

						{/* Tick labels */}
						{showLabels && (
							<div
								style={{
									position: "absolute",
									top: THUMB_RADIUS * 2 + 4,
									left: 0,
									right: 0,
									height: LABEL_HEIGHT,
								}}
							>
								{tickLabels.map((lbl, i) => {
									const isActive = i === activeTickIndex;
									let textAlign = "center";
									if (i === 0) textAlign = "left";
									if (i === lastTickIndex) textAlign = "right";
									let left = i * STEP_WIDTH - 24;
									if (i === 0) left = 0;
									if (i === lastTickIndex) left = trackWidth - 48;
									return (
										<span
											key={i}
											style={{
												position: "absolute",
												left,
												width: 48,
												textAlign,
												fontSize: isActive ? 12 : 11,
												fontWeight: isActive ? 700 : 400,
												color: isActive ? accent : inactiveLabel,
												transition: "color 0.15s, font-size 0.1s",
												userSelect: "none",
												whiteSpace: "nowrap",
												lineHeight: 1,
											}}
										>
											{lbl}
										</span>
									);
								})}
							</div>
						)}
					</div>
				</div>
			</div>
		</div>
	);
}
