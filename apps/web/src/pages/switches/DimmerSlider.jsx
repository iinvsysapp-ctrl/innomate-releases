import { useTheme } from "@innomate/theme";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

// ─── Constants ────────────────────────────────────────────────────────────────
export const FAN_CONTROL = "Fan Control";
export const LIGHT_DIMMER = "Light Dimmer";
export const THERMOSTAT = "Thermostat";

const FAN_CONTROL_CONFIG = [25, 50, 75, 100];
const DIMMER_STEP_VALUES = [25, 50, 75, 100];
const DIMMER_STEP_LABELS = ["25%", "50%", "75%", "100%"];
const FAN_STEP_LABELS = ["1", "2", "3", "4"];
const SNAP_HYSTERESIS = 6;
const LABEL_HEIGHT = 22;
const TRACK_HEIGHT = 18;
const THUMB_RADIUS = 15;

const THERMO_LABEL_MAP = {
	LOW: "Low",
	MEDIUM: "Medium",
	HIGH: "High",
	AUTO: "Auto",
	OFF: "Off",
	ON: "On",
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
function normaliseType(t = "") {
	return (t || "").toUpperCase().replace(/[^A-Z_]/g, "");
}

function mapStepIndex(v, arr) {
	let best = 0,
		bd = Infinity;
	arr.forEach((s, i) => {
		const d = Math.abs(v - s);
		if (d < bd) {
			bd = d;
			best = i;
		}
	});
	return best;
}

/**
 * Mirrors the RN useMemo that builds thermostatLabels / thermostatValues.
 * Handles:
 *   - undefined / empty  → default ["Off","On","Auto"] / [0,1,2]
 *   - string array       → ["OFF","ON","AUTO"] → normalised labels, values = indices
 *   - object array       → [{label,value}, ...]
 */
function normaliseThermoDimmerData(dimmerData) {
	if (!dimmerData || dimmerData.length === 0) {
		return { thermostatLabels: ["Off", "On", "Auto"], thermostatValues: [0, 1, 2] };
	}
	if (typeof dimmerData[0] === "string") {
		return {
			thermostatLabels: dimmerData.map((s) => THERMO_LABEL_MAP[s] ?? s),
			thermostatValues: dimmerData.map((_, i) => i),
		};
	}
	return {
		thermostatLabels: dimmerData.map((d) => d.label),
		thermostatValues: dimmerData.map((d) => d.value),
	};
}

// ─── Value badge with flip animation ─────────────────────────────────────────
function ValueBadge({ value, color }) {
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
				fontFamily: "'DM Mono','Courier New',monospace",
				fontSize: 18,
				fontWeight: 700,
				color: color || "#C9A050",
				letterSpacing: "-0.5px",
				opacity: flipping ? 0 : 1,
				transform: flipping ? "translateY(-4px)" : "translateY(0)",
				transition: "opacity 0.13s ease, transform 0.13s ease",
				minWidth: 36,
				textAlign: "right",
				display: "inline-block",
			}}
		>
			{displayed}
		</span>
	);
}

// ─── Main component ───────────────────────────────────────────────────────────
export default function DimmerSlider({
	title = "Control",
	icon,
	primaryColor = "#C9A050",
	connectivity = true,
	conrtolType = FAN_CONTROL,
	initialValue,
	value: valueProp,
	onValueChange,
	onValueChangeComplete,
	showTicks = true,
	showToolTip = true,
	dimmerData,
	disabled,
}) {
	const isEnabled = disabled !== undefined ? !disabled : connectivity;
	const accent = primaryColor || "#C9A050";
	const isFan = conrtolType === FAN_CONTROL;
	const isDimmer = conrtolType === LIGHT_DIMMER;
	const isThermo = conrtolType === THERMOSTAT;
	const { theme } = useTheme();
	const fireChange = useRef(onValueChange);
	const fireComplete = useRef(onValueChangeComplete);
	useEffect(() => {
		fireChange.current = onValueChange;
	}, [onValueChange]);
	useEffect(() => {
		fireComplete.current = onValueChangeComplete;
	}, [onValueChangeComplete]);

	// ── Step data ─────────────────────────────────────────────────────────────
	// thermostat normalisation — only used when isThermo
	const { thermostatLabels, thermostatValues } = useMemo(
		() => normaliseThermoDimmerData(isThermo ? dimmerData : null),
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[isThermo, dimmerData],
	);

	// FIX: stepValues and stepLabels are the SINGLE source of truth for every
	// mode. getLabel and activeTickIndex both use stepValues/stepLabels directly
	// so LIGHT_DIMMER can never accidentally show thermostat labels.
	const stepValues = isFan
		? FAN_CONTROL_CONFIG
		: isDimmer
			? DIMMER_STEP_VALUES
			: thermostatValues;
	const stepLabels = isFan ? FAN_STEP_LABELS : isDimmer ? DIMMER_STEP_LABELS : thermostatLabels;
	const stepCount = stepValues.length;
	const lastIdx = stepCount - 1;

	// ── Track measurement ─────────────────────────────────────────────────────
	const trackRef = useRef(null);
	const [trackWidth, setTrackWidth] = useState(260);
	useEffect(() => {
		if (!trackRef.current) return;
		const ro = new ResizeObserver(([e]) => {
			const w = e.contentRect.width;
			if (w > 0) setTrackWidth(w);
		});
		ro.observe(trackRef.current);
		return () => ro.disconnect();
	}, []);

	const stepW = trackWidth / Math.max(1, stepCount - 1);

	// ── State ─────────────────────────────────────────────────────────────────
	const startValue = initialValue ?? valueProp ?? stepValues[0];
	const [sliderValue, setSliderValue] = useState(startValue);
	const [thumbPx, setThumbPx] = useState(0);
	const [isDragging, setIsDragging] = useState(false);
	const [tooltipVis, setTooltipVis] = useState(false);

	// ── Refs ──────────────────────────────────────────────────────────────────
	const committedPx = useRef(0);
	const currentStepIndex = useRef(0);
	const lastCompletedValue = useRef(startValue);
	const isDraggingRef = useRef(false);
	const sliderValueRef = useRef(sliderValue);
	const tooltipTimer = useRef(null);

	useEffect(() => {
		sliderValueRef.current = sliderValue;
	}, [sliderValue]);
	useEffect(
		() => () => {
			if (tooltipTimer.current) clearTimeout(tooltipTimer.current);
		},
		[],
	);

	// ── Tooltip ───────────────────────────────────────────────────────────────
	const showTip = useCallback(() => {
		if (!showToolTip) return;
		if (tooltipTimer.current) clearTimeout(tooltipTimer.current);
		setTooltipVis(true);
	}, [showToolTip]);

	const hideTipDelay = useCallback(() => {
		if (!showToolTip) return;
		tooltipTimer.current = setTimeout(() => setTooltipVis(false), 1500);
	}, [showToolTip]);

	// ── Label resolver — uses stepValues/stepLabels, NOT thermostatValues ─────
	// FIX: index is looked up in stepValues so each mode is fully isolated.
	const getLabel = useCallback(
		(v) => {
			const i = stepValues.indexOf(v);
			return i !== -1 ? stepLabels[i] : (stepLabels[mapStepIndex(v, stepValues)] ?? "–");
		},
		[stepValues, stepLabels],
	);

	// ── resolveValue — hysteresis snapping (mirrors RN logic) ────────────────
	const resolveValue = useCallback(
		(px, anchorIndex = null) => {
			const clamped = Math.max(0, Math.min(trackWidth, px));
			let idx;
			if (anchorIndex !== null) {
				const anchorPx = anchorIndex * stepW;
				const half = stepW / 2;
				if (clamped > anchorPx + half + SNAP_HYSTERESIS) idx = Math.min(lastIdx, anchorIndex + 1);
				else if (clamped < anchorPx - half - SNAP_HYSTERESIS) idx = Math.max(0, anchorIndex - 1);
				else idx = anchorIndex;
			} else {
				idx = Math.max(0, Math.min(lastIdx, Math.round(clamped / stepW)));
			}
			return { value: stepValues[idx], snapPx: idx * stepW, index: idx };
		},
		[trackWidth, stepW, lastIdx, stepValues],
	);

	const resolveValueRef = useRef(resolveValue);
	useEffect(() => {
		resolveValueRef.current = resolveValue;
	}, [resolveValue]);

	// ── Init / sync thumb ─────────────────────────────────────────────────────
	useEffect(() => {
		if (trackWidth <= 0 || isDraggingRef.current) return;
		// FIX: always resolve initIdx from stepValues so LIGHT_DIMMER uses
		// DIMMER_STEP_VALUES and THERMOSTAT uses thermostatValues — never mixed.
		const initIdx = Math.max(
			0,
			isThermo ? stepValues.indexOf(startValue) : mapStepIndex(startValue, stepValues),
		);
		const snapPx = initIdx * stepW;
		setThumbPx(snapPx);
		setSliderValue(stepValues[initIdx]);
		committedPx.current = snapPx;
		currentStepIndex.current = initIdx;
		lastCompletedValue.current = stepValues[initIdx];
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [trackWidth, startValue, stepW, isThermo]);

	// Controlled mode
	useEffect(() => {
		if (isDraggingRef.current || trackWidth <= 0 || valueProp === undefined) return;
		const rawIdx = isThermo
			? Math.max(0, stepValues.indexOf(valueProp))
			: mapStepIndex(valueProp, stepValues);
		const snapPx = rawIdx * stepW;
		setThumbPx(snapPx);
		setSliderValue(stepValues[rawIdx]);
		committedPx.current = snapPx;
		currentStepIndex.current = rawIdx;
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [valueProp, trackWidth]);

	// ── Active tick index — uses stepValues directly ──────────────────────────
	// FIX: single indexOf on stepValues; no mode branching needed.
	const activeTickIndex = useMemo(() => {
		const i = stepValues.indexOf(sliderValue);
		return i === -1 ? mapStepIndex(sliderValue, stepValues) : i;
	}, [sliderValue, stepValues]);

	// ── Pointer handlers ──────────────────────────────────────────────────────
	const wrapperRef = useRef(null);

	const handleTrackClick = useCallback(
		(e) => {
			if (!isEnabled || isDraggingRef.current) return;
			const rect = trackRef.current.getBoundingClientRect();
			const px = Math.max(0, Math.min(trackWidth, e.clientX - rect.left));
			const { value, snapPx, index } = resolveValueRef.current(px, null);
			setThumbPx(snapPx);
			setSliderValue(value);
			committedPx.current = snapPx;
			currentStepIndex.current = index;
			fireChange.current?.(value);
			if (value !== lastCompletedValue.current) {
				lastCompletedValue.current = value;
				fireComplete.current?.(value);
			}
			showTip();
			hideTipDelay();
		},
		[isEnabled, trackWidth, showTip, hideTipDelay],
	);

	const onPointerDown = useCallback(
		(e) => {
			if (!isEnabled) return;
			e.currentTarget.setPointerCapture(e.pointerId);
			isDraggingRef.current = true;
			setIsDragging(true);
			currentStepIndex.current = Math.max(
				0,
				Math.min(lastIdx, Math.round(committedPx.current / Math.max(1, stepW))),
			);
			showTip();
		},
		[isEnabled, lastIdx, stepW, showTip],
	);

	const onPointerMove = useCallback(
		(e) => {
			if (!isDraggingRef.current || !isEnabled) return;
			const rect = trackRef.current.getBoundingClientRect();
			const absPx = Math.max(0, Math.min(trackWidth, e.clientX - rect.left));
			const { value, snapPx, index } = resolveValueRef.current(absPx, currentStepIndex.current);
			if (value !== sliderValueRef.current) {
				sliderValueRef.current = value;
				currentStepIndex.current = index;
				setSliderValue(value);
				setThumbPx(snapPx);
				fireChange.current?.(value);
			}
			showTip();
		},
		[isEnabled, trackWidth, showTip],
	);

	const onPointerUp = useCallback(
		(e) => {
			if (!isDraggingRef.current || !isEnabled) return;
			isDraggingRef.current = false;
			setIsDragging(false);
			const rect = trackRef.current.getBoundingClientRect();
			const absPx = Math.max(0, Math.min(trackWidth, e.clientX - rect.left));
			const { value, snapPx, index } = resolveValueRef.current(absPx, null);
			setThumbPx(snapPx);
			setSliderValue(value);
			committedPx.current = snapPx;
			currentStepIndex.current = index;
			if (value !== lastCompletedValue.current) {
				lastCompletedValue.current = value;
				fireComplete.current?.(value);
			}
			hideTipDelay();
		},
		[isEnabled, trackWidth, hideTipDelay],
	);

	// ── Layout values ─────────────────────────────────────────────────────────
	const thumbLeft = Math.max(0, Math.min(trackWidth, thumbPx));
	const trackTop = THUMB_RADIUS - TRACK_HEIGHT / 2;
	const sliderAreaH = THUMB_RADIUS * 2 + (showTicks ? LABEL_HEIGHT + 4 : 0) + 4;

	// ── Render ────────────────────────────────────────────────────────────────
	return (
		<div
			style={{
				position: "relative",
				borderRadius: 12,
				overflow: "visible",
				opacity: isEnabled ? 1 : 0.55,
				transition: "opacity 0.2s",
				boxSizing: "border-box",
			}}
		>
			{/* Card surface */}
			<div
				style={{
					position: "absolute",
					inset: 0,
					borderRadius: 12,
					background: theme.colors.card1,
					border: "0.5px solid var(--color-border-tertiary, rgba(0,0,0,0.12))",
					overflow: "hidden",
					pointerEvents: "none",
				}}
			/>

			{/* Content */}
			<div style={{ position: "relative", padding: "18px 20px 22px", boxSizing: "border-box" }}>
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
								fontSize: 11,
								fontWeight: 600,
								letterSpacing: "0.07em",
								textTransform: "uppercase",
								color: "var(--color-text-secondary, #888)",
								fontFamily: "system-ui, sans-serif",
							}}
						>
							{title}
						</span>
					</div>

					<div style={{ display: "flex", alignItems: "center", gap: 6 }}>
						{isEnabled ? (
							<>
								<span
									style={{
										width: 6,
										height: 6,
										borderRadius: "50%",
										flexShrink: 0,
										background: accent,
										boxShadow: `0 0 0 2.5px ${accent}28`,
										transition: "background 0.3s, box-shadow 0.3s",
									}}
								/>

								<ValueBadge value={getLabel(sliderValue)} color={accent} />
							</>
						) : null}
					</div>
				</div>

				{/* Slider wrapper */}
				<div
					ref={wrapperRef}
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
					{/* Inner rail */}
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
								overflow: "hidden",
								background: isEnabled
									? "linear-gradient(90deg,#E8E0D5,#D4B896,#C9A876)"
									: "linear-gradient(90deg,#D3D3D3,#A8A8A8,#808080)",
							}}
						>
							{/* Tick marks — skip first + last */}
							{showTicks &&
								isEnabled &&
								stepValues.map((_, i) =>
									i === 0 || i === lastIdx ? null : (
										<div
											key={i}
											style={{
												position: "absolute",
												left: i * stepW,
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
							{showToolTip && tooltipVis && (
								<div
									style={{
										position: "absolute",
										bottom: "calc(100% + 6px)",
										left: "50%",
										transform: "translateX(-50%)",
										display: "flex",
										flexDirection: "column",
										alignItems: "center",
										pointerEvents: "none",
										zIndex: 20,
									}}
								>
									<div
										style={{
											minWidth: 58,
											padding: "5px 10px",
											backgroundColor: "#FFF",
											borderRadius: 8,
											display: "flex",
											alignItems: "center",
											justifyContent: "center",
											boxShadow: "0 1px 6px rgba(0,0,0,0.14)",
											border: "0.5px solid rgba(0,0,0,0.08)",
											whiteSpace: "nowrap",
										}}
									>
										<span style={{ fontSize: 13, fontWeight: 600, color: "#333" }}>
											{getLabel(sliderValue)}
										</span>
									</div>
									<div
										style={{
											width: 0,
											height: 0,
											borderLeft: "5px solid transparent",
											borderRight: "5px solid transparent",
											borderTop: "7px solid #FFF",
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
						{showTicks && isEnabled && (
							<div
								style={{
									position: "absolute",
									top: THUMB_RADIUS * 2 + 4,
									left: 0,
									right: 0,
									height: LABEL_HEIGHT,
								}}
							>
								{stepLabels.map((lbl, i) => {
									const isActive = i === activeTickIndex;
									let textAlign = "center";
									if (i === 0) textAlign = "left";
									if (i === lastIdx) textAlign = "right";
									let left = i * stepW - 24;
									if (i === 0) left = 0;
									if (i === lastIdx) left = trackWidth - 48;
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
												color: isActive ? accent : "#bbb",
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
