/**
 * DimmerSlider — Web port of the React Native DimmerSlider
 *
 * Full prop parity with mobile:
 *   connectivity, conrtolType, minValue, maxValue, initialValue (→ value),
 *   onValueChange (→ onChange), onValueChangeComplete (→ onChangeComplete),
 *   showTicks, showToolTip, dimmerData, primaryColor
 *
 * Modes (identical to mobile):
 *   FAN_CONTROL   — 4 fixed steps: 25 / 50 / 75 / 100
 *   LIGHT_DIMMER  — 4 fixed steps: 25 / 50 / 75 / 100
 *   THERMOSTAT    — N steps driven by dimmerData [{label, value}]
 *   default       — continuous free-drag between minValue…maxValue
 *
 * Behaviour matches mobile exactly:
 *   • Snap hysteresis (±6 px dead-zone so thumb doesn't flicker between steps)
 *   • Tooltip shown on drag/tap, hidden after 1500 ms
 *   • showTicks / showToolTip flags honoured
 *   • disabled (connectivity=false) → opacity 0.5, no interaction
 *   • Track tap → instant snap to nearest step / continuous position
 *   • Badge/label row mirrors mobile tick label active highlight
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

// ─── Constants (mirror mobile) ─────────────────────────────────────────────────
const FAN_CONTROL = "FAN_CONTROL";
const LIGHT_DIMMER = "LIGHT_DIMMER";
const THERMOSTAT = "THERMOSTAT";

const FAN_CONTROL_CONFIG = [25, 50, 75, 100];
const FAN_STEPS = FAN_CONTROL_CONFIG.length;
const SNAP_HYSTERESIS = 6; // px — mirrors mobile exactly
const LABEL_HEIGHT = 22; // px below track reserved for tick labels
const TRACK_HEIGHT = 18; // px — mirrors mobile non-tablet
const THUMB_RADIUS = 15; // px — half of 30px thumb

// ─── Helpers ──────────────────────────────────────────────────────────────────

function mapFanValueToIndex(value) {
	if (value <= 25) return 0;
	if (value <= 50) return 1;
	if (value <= 75) return 2;
	return 3;
}

function getFanTooltipLabel(value) {
	if (value <= 25) return "Low";
	if (value <= 50) return "Medium";
	if (value <= 75) return "High";
	return "Maximum";
}

// ─── Styles (inline object map, avoids CSS-in-JS deps) ────────────────────────

const S = {
	outer: (isConnected) => ({
		width: "100%",
		opacity: isConnected ? 1 : 0.5,
		boxSizing: "border-box",
	}),
	trackContainer: (containerHeight, isConnected) => ({
		position: "relative",
		height: containerHeight,
		cursor: isConnected ? "pointer" : "not-allowed",
		userSelect: "none",
		touchAction: "none",
	}),
	track: (isConnected, trackTop) => ({
		position: "absolute",
		top: trackTop,
		left: 0,
		right: 0,
		height: TRACK_HEIGHT,
		borderRadius: 20,
		background: isConnected
			? "linear-gradient(90deg, #E8E0D5, #D4B896, #C9A876)"
			: "linear-gradient(90deg, #D3D3D3, #A8A8A8, #808080)",
		overflow: "hidden",
	}),
	tickMark: (left) => ({
		position: "absolute",
		left,
		top: "50%",
		transform: "translateX(-50%) translateY(-50%)",
		width: 2,
		height: TRACK_HEIGHT * 0.6,
		backgroundColor: "rgba(255,255,255,0.65)",
		borderRadius: 1,
		pointerEvents: "none",
	}),
	continuousFill: (fillPct, primaryColor, isDragging) => ({
		position: "absolute",
		top: 0,
		left: 0,
		width: `${fillPct}%`,
		height: "100%",
		background: `linear-gradient(90deg, ${primaryColor}88, ${primaryColor})`,
		transition: isDragging ? "none" : "width 0.15s",
	}),
	thumb: (thumbLeft, isDragging, isConnected) => ({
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
		boxShadow: isConnected ? "0 2px 8px rgba(0,0,0,0.18), 0 1px 3px rgba(0,0,0,0.12)" : "none",
		zIndex: 10,
		transition: isDragging ? "none" : "left 0.12s ease",
		pointerEvents: "none",
		willChange: "left",
	}),
	thumbInner: {
		width: 20,
		height: 20,
		borderRadius: "50%",
		backgroundColor: "#F5F5F5",
	},
	tooltipWrapper: {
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
	},
	tooltipBox: {
		minWidth: 72,
		paddingBlock: 6,
		paddingInline: 10,
		backgroundColor: "#FFF",
		borderRadius: 8,
		display: "flex",
		alignItems: "center",
		justifyContent: "center",
		boxShadow: "0 1px 6px rgba(0,0,0,0.10)",
		whiteSpace: "nowrap",
	},
	tooltipText: {
		fontSize: 14,
		fontWeight: 600,
		color: "#333",
	},
	tooltipCaret: {
		width: 0,
		height: 0,
		borderLeft: "6px solid transparent",
		borderRight: "6px solid transparent",
		borderTop: "8px solid #FFF",
		marginTop: -1,
		filter: "drop-shadow(0 1px 1px rgba(0,0,0,0.08))",
	},
	labelsRow: {
		position: "absolute",
		top: THUMB_RADIUS * 2 + 4,
		left: 0,
		right: 0,
		height: LABEL_HEIGHT,
	},
	tickLabel: (isActive, primaryColor, trackWidth, i, lastIdx, stepWidth) => {
		let textAlign = "center";
		if (i === 0) textAlign = "left";
		if (i === lastIdx) textAlign = "right";

		let left = i * stepWidth - 24;
		if (i === 0) left = 0;
		if (i === lastIdx) left = trackWidth - 48;

		return {
			position: "absolute",
			left,
			width: 48,
			textAlign,
			fontSize: isActive ? 12 : 11,
			fontWeight: isActive ? 700 : 400,
			color: isActive ? primaryColor : "#999",
			transition: "color 0.15s, font-weight 0.15s, font-size 0.1s",
			userSelect: "none",
			whiteSpace: "nowrap",
			lineHeight: 1,
		};
	},
};

// ─── Component ────────────────────────────────────────────────────────────────

export default function DimmerSlider({
	// mobile prop names (kept verbatim for drop-in compatibility)
	connectivity = true,
	conrtolType = FAN_CONTROL, // note: intentional mobile typo preserved
	minValue = 1,
	maxValue = 100,
	initialValue, // mobile name
	// web aliases (SwitchInfoScreen uses these)
	value: valueProp,
	onValueChange, // mobile name
	onChange, // web alias
	onValueChangeComplete, // mobile name
	onChangeComplete, // web alias
	showTicks = true,
	showToolTip = true,
	dimmerData, // [{label, value}] for THERMOSTAT
	primaryColor = "#C9A050",
	// web-only
	disabled, // alias for !connectivity
	label, // "Speed" | "Brightness" — used for tooltip fallback
}) {
	// ── Resolve aliases ─────────────────────────────────────────────────────────
	const isConnected = disabled !== undefined ? !disabled : connectivity;
	const startValue = initialValue ?? valueProp ?? minValue;
	const fireChange = onChange ?? onValueChange ?? (() => {});
	const fireComplete = onChangeComplete ?? onValueChangeComplete ?? (() => {});

	// ── Mode flags (identical to mobile) ────────────────────────────────────────
	const isThermostatStepped = conrtolType === THERMOSTAT;
	const isFanLike = conrtolType === FAN_CONTROL || conrtolType === LIGHT_DIMMER;
	const isContinuous = !isFanLike && !isThermostatStepped;

	// ── Thermostat step data ─────────────────────────────────────────────────────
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

	// ── Track ref ────────────────────────────────────────────────────────────────
	const trackRef = useRef(null);
	const [trackWidth, setTrackWidth] = useState(300);

	useEffect(() => {
		if (!trackRef.current) return;
		const ro = new ResizeObserver(([entry]) => setTrackWidth(entry.contentRect.width));
		ro.observe(trackRef.current);
		return () => ro.disconnect();
	}, []);

	const STEP_WIDTH = trackWidth / Math.max(1, stepCount - 1);

	// ── State ────────────────────────────────────────────────────────────────────
	const [sliderValue, setSliderValue] = useState(startValue);
	const [thumbPx, setThumbPx] = useState(0);
	const [tooltipVisible, setTooltipVisible] = useState(false);

	// ── Refs (mirror mobile useRef pattern) ─────────────────────────────────────
	const committedPx = useRef(0);
	const currentStepIndex = useRef(0);
	const lastCompletedValue = useRef(startValue);
	const isDragging = useRef(false);
	const tooltipTimer = useRef(null);
	const fireChangeRef = useRef(fireChange);
	const fireCompleteRef = useRef(fireComplete);

	useEffect(() => {
		fireChangeRef.current = fireChange;
	}, [fireChange]);
	useEffect(() => {
		fireCompleteRef.current = fireComplete;
	}, [fireComplete]);

	// ── Tooltip helpers (mirror mobile) ─────────────────────────────────────────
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

	// ── resolveValue — mirrors mobile resolveValue() exactly ────────────────────
	const resolveValue = useCallback(
		(px, anchorIndex = null) => {
			const clamped = Math.max(0, Math.min(trackWidth, px));

			if (isFanLike || isThermostatStepped) {
				const totalSteps = isFanLike ? FAN_STEPS : thermoSteps;
				let index;
				if (anchorIndex !== null) {
					const anchorPx = anchorIndex * STEP_WIDTH;
					const halfStep = STEP_WIDTH / 2;
					if (clamped > anchorPx + halfStep + SNAP_HYSTERESIS)
						index = Math.min(totalSteps - 1, anchorIndex + 1);
					else if (clamped < anchorPx - halfStep - SNAP_HYSTERESIS)
						index = Math.max(0, anchorIndex - 1);
					else index = anchorIndex;
				} else {
					index = Math.max(0, Math.min(totalSteps - 1, Math.round(clamped / STEP_WIDTH)));
				}
				const snapPx = index * STEP_WIDTH;
				const value = isFanLike ? FAN_CONTROL_CONFIG[index] : thermostatValues[index];
				return { value, snapPx, index };
			}

			// continuous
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

	// ── Initialise thumb position ────────────────────────────────────────────────
	const initThumb = useCallback(() => {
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
			snapPx = ((startValue - minValue) / (maxValue - minValue)) * trackWidth;
			index = null;
		}
		setThumbPx(snapPx);
		setSliderValue(value);
		committedPx.current = snapPx;
		lastCompletedValue.current = value;
		if (index !== null) currentStepIndex.current = index;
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

	// Re-init when external value / connectivity / trackWidth changes
	useEffect(() => {
		if (trackWidth > 0) initThumb();
	}, [initThumb, isConnected]);

	// React when valueProp changes from outside during use (controlled mode)
	useEffect(() => {
		if (!isDragging.current && trackWidth > 0 && valueProp !== undefined) {
			const px = isContinuous
				? ((valueProp - minValue) / (maxValue - minValue)) * trackWidth
				: isFanLike
					? mapFanValueToIndex(valueProp) * STEP_WIDTH
					: thermostatValues.indexOf(valueProp) * STEP_WIDTH;
			const { snapPx, value, index } = resolveValue(px, null);
			setThumbPx(snapPx);
			setSliderValue(value);
			committedPx.current = snapPx;
			if (index !== null) currentStepIndex.current = index;
		}
	}, [valueProp, trackWidth]);

	// ── Tooltip label (mirrors mobile getTooltipLabel) ──────────────────────────
	const getTooltipLabel = () => {
		if (isThermostatStepped) {
			const idx = thermostatValues.indexOf(sliderValue);
			return thermostatLabels[idx] ?? "–";
		}
		if (conrtolType === FAN_CONTROL || label === "Speed") return getFanTooltipLabel(sliderValue);
		return `${sliderValue}%`;
	};

	// ── Tick labels (mirrors mobile tickLabels / activeTickIndex) ────────────────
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

	// ── Track tap handler (mirrors mobile handleTrackTap) ────────────────────────
	const handleTrackClick = useCallback(
		(e) => {
			if (!isConnected) return;
			// Ignore if this was the end of a drag (pointerup fires before click)
			if (isDragging.current) return;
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
		[isConnected, trackWidth, resolveValue, showTooltipFn, hideTooltipAfterDelay],
	);

	// ── Pointer (mouse + touch) drag — mirrors mobile PanResponder ───────────────
	const onPointerDown = useCallback(
		(e) => {
			if (!isConnected) return;
			e.currentTarget.setPointerCapture(e.pointerId);
			isDragging.current = true;
			showTooltipFn();
		},
		[isConnected, showTooltipFn],
	);

	const onPointerMove = useCallback(
		(e) => {
			if (!isDragging.current || !isConnected) return;
			const rect = trackRef.current.getBoundingClientRect();
			const absPx = Math.max(0, Math.min(trackWidth, e.clientX - rect.left));
			setThumbPx(absPx);
			const { value, index } = resolveValue(absPx, currentStepIndex.current);
			if (value !== sliderValue) {
				setSliderValue(value);
				if (index !== null) currentStepIndex.current = index;
				fireChangeRef.current(value);
				showTooltipFn();
			}
		},
		[isConnected, trackWidth, resolveValue, sliderValue, showTooltipFn],
	);

	const onPointerUp = useCallback(
		(e) => {
			if (!isDragging.current || !isConnected) return;
			isDragging.current = false;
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
		[isConnected, trackWidth, resolveValue, hideTooltipAfterDelay],
	);

	// ── Continuous: progress fill % ─────────────────────────────────────────────
	const fillPct = isContinuous
		? ((sliderValue - minValue) / (maxValue - minValue)) * 100
		: (thumbPx / (trackWidth || 1)) * 100;

	// ── Thumb left offset ────────────────────────────────────────────────────────
	const thumbLeft = Math.max(0, Math.min(trackWidth, thumbPx));

	// ── Container height ─────────────────────────────────────────────────────────
	const containerHeight =
		TRACK_HEIGHT + THUMB_RADIUS + (showTicks && tickLabels.length ? LABEL_HEIGHT : 0) + 8;

	const trackTop = THUMB_RADIUS - TRACK_HEIGHT / 2;
	const showSteppedTicks = isFanLike || isThermostatStepped;

	return (
		<div style={S.outer(isConnected)}>
			{/* Interaction + visual zone */}
			<div
				ref={trackRef}
				style={S.trackContainer(containerHeight, isConnected)}
				onClick={handleTrackClick}
				onPointerDown={onPointerDown}
				onPointerMove={onPointerMove}
				onPointerUp={onPointerUp}
				onPointerCancel={onPointerUp}
			>
				{/* Track gradient */}
				<div style={S.track(isConnected, trackTop)}>
					{/* Continuous: filled portion overlay */}
					{isContinuous && (
						<div style={S.continuousFill(fillPct, primaryColor, isDragging.current)} />
					)}

					{/* Stepped tick marks — not at first/last (mirrors mobile) */}
					{showTicks &&
						showSteppedTicks &&
						tickConfig.map((_, i) =>
							i === 0 || i === lastTickIndex ? null : (
								<div key={i} style={S.tickMark(i * STEP_WIDTH)} />
							),
						)}
				</div>

				{/* Thumb */}
				<div style={S.thumb(thumbLeft, isDragging.current, isConnected)}>
					{/* Tooltip above thumb */}
					{showToolTip && tooltipVisible && (
						<div style={S.tooltipWrapper}>
							<div style={S.tooltipBox}>
								<span style={S.tooltipText}>{getTooltipLabel()}</span>
							</div>
							<div style={S.tooltipCaret} />
						</div>
					)}
					<div style={S.thumbInner} />
				</div>

				{/* Static tick labels below track (mirrors mobile labelsRow) */}
				{showTicks && tickLabels.length > 0 && (
					<div style={S.labelsRow}>
						{tickLabels.map((lbl, i) => (
							<span
								key={i}
								style={S.tickLabel(
									i === activeTickIndex,
									primaryColor,
									trackWidth,
									i,
									lastTickIndex,
									STEP_WIDTH,
								)}
							>
								{lbl}
							</span>
						))}
					</div>
				)}
			</div>
		</div>
	);
}
