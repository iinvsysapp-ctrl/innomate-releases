import { useTheme } from "@packages/shared";
import { useRef, useState, useCallback, useEffect } from "react";
import { FONT } from "../../config/fontConfig";

const FAN_CONTROL_CONFIG = [25, 50, 75, 100];
const FAN_STEPS = FAN_CONTROL_CONFIG.length;

function mapFanValueToIndex(value) {
	if (value <= 25) return 0;
	if (value <= 50) return 1;
	if (value <= 75) return 2;
	return 3;
}

function getTooltipLabel(isSpeed, value) {
	if (isSpeed) {
		if (value <= 25) return "Low";
		if (value <= 50) return "Medium";
		if (value <= 75) return "High";
		return "Maximum";
	}
	return `${value}%`;
}

// Half-width of the widest label in px — gives track enough inset so
// the first label (left:0%) and last label (left:100%) don't overflow.
// "Maximum" at 11px font ≈ 46px wide → half = 23px.  Use 28 for safety.
const LABEL_HALF_W = 28;

function DimmerSlider({ value, onChange, onChangeComplete, disabled, label }) {
	const isSpeed = label === "Speed";
	const { theme } = useTheme();
	const BRAND = theme.colors.primaryBrand;

	const LABELS = isSpeed ? ["Low", "Medium", "High", "Maximum"] : ["25%", "50%", "75%", "100%"];

	const [activeIdx, setActiveIdx] = useState(() => mapFanValueToIndex(value));
	const [isTooltipVisible, setIsTooltipVisible] = useState(false);

	// trackRef sits on the INNER track div (inset by LABEL_HALF_W on each side)
	const trackRef = useRef(null);
	const dragging = useRef(false);
	const tooltipTimer = useRef(null);
	const lastCompletedIdx = useRef(activeIdx);

	useEffect(() => {
		setActiveIdx(mapFanValueToIndex(value));
	}, [value]);

	const showTooltipTemporarily = useCallback(() => {
		setIsTooltipVisible(true);
		if (tooltipTimer.current) clearTimeout(tooltipTimer.current);
		tooltipTimer.current = setTimeout(() => setIsTooltipVisible(false), 1500);
	}, []);

	useEffect(() => () => clearTimeout(tooltipTimer.current), []);

	const pctForIdx = (i) => (i / (FAN_STEPS - 1)) * 100;

	const idxFromClientX = useCallback((clientX) => {
		if (!trackRef.current) return 0;
		const { left, width } = trackRef.current.getBoundingClientRect();
		const rel = Math.max(0, Math.min(1, (clientX - left) / width));
		return Math.round(rel * (FAN_STEPS - 1));
	}, []);

	const commit = useCallback(
		(i, isRelease) => {
			showTooltipTemporarily();
			setActiveIdx(i);
			onChange?.(FAN_CONTROL_CONFIG[i]);
			if (isRelease && FAN_CONTROL_CONFIG[i] !== FAN_CONTROL_CONFIG[lastCompletedIdx.current]) {
				lastCompletedIdx.current = i;
				onChangeComplete?.(FAN_CONTROL_CONFIG[i]);
			} else if (isRelease) {
				lastCompletedIdx.current = i;
			}
		},
		[onChange, onChangeComplete, showTooltipTemporarily],
	);

	const onMouseDown = (e) => {
		if (disabled) return;
		dragging.current = true;
		commit(idxFromClientX(e.clientX), false);
	};
	useEffect(() => {
		const onMove = (e) => {
			if (dragging.current) commit(idxFromClientX(e.clientX), false);
		};
		const onUp = (e) => {
			if (dragging.current) {
				dragging.current = false;
				commit(idxFromClientX(e.clientX), true);
			}
		};
		window.addEventListener("mousemove", onMove);
		window.addEventListener("mouseup", onUp);
		return () => {
			window.removeEventListener("mousemove", onMove);
			window.removeEventListener("mouseup", onUp);
		};
	}, [idxFromClientX, commit]);

	const onTouchStart = (e) => {
		if (disabled) return;
		dragging.current = true;
		commit(idxFromClientX(e.touches[0].clientX), false);
	};
	useEffect(() => {
		const onMove = (e) => {
			if (dragging.current) commit(idxFromClientX(e.touches[0].clientX), false);
		};
		const onEnd = (e) => {
			if (dragging.current) {
				dragging.current = false;
				commit(idxFromClientX(e.changedTouches[0].clientX), true);
			}
		};
		window.addEventListener("touchmove", onMove, { passive: true });
		window.addEventListener("touchend", onEnd);
		return () => {
			window.removeEventListener("touchmove", onMove);
			window.removeEventListener("touchend", onEnd);
		};
	}, [idxFromClientX, commit]);

	const pct = pctForIdx(activeIdx);
	const tooltipLabel = getTooltipLabel(isSpeed, FAN_CONTROL_CONFIG[activeIdx]);

	return (
		/* Outer card — no overflow clipping at all so tooltip and thumb are never hidden */
		<div
			style={{
				borderRadius: 24,
				paddingBlock: 8,
				// horizontal padding = LABEL_HALF_W so first/last label fit inside card
				paddingLeft: LABEL_HALF_W + 12,
				paddingRight: LABEL_HALF_W + 12,
				background: theme.colors.card1,
				width: "100%",
				boxSizing: "border-box",
				minWidth: 0,
			}}
		>
			{/* Header */}
			<div
				style={{
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					marginBottom: 2,
				}}
			>
				<span
					style={{ fontWeight: 600, color: theme.colors.textSecondary, fontSize: FONT.SECONDARY }}
				>
					{label} Adjustment
				</span>
				<span style={{ fontSize: 18, fontWeight: 800, color: BRAND }}>{LABELS[activeIdx]}</span>
			</div>

			{/*
			 * Interaction zone — full card width for easy touch targeting,
			 * but the VISUAL track + labels sit inside trackRef (inset by padding above).
			 * height = track(30) + gap(8) + label(14) = 52, +18 top for tooltip space
			 */}
			<div
				style={{
					position: "relative",
					height: 70,
					cursor: disabled ? "not-allowed" : "pointer",
					opacity: disabled ? 0.5 : 1,
				}}
				onMouseDown={onMouseDown}
				onTouchStart={onTouchStart}
			>
				{/* ── Visual track — this is what trackRef measures ── */}
				<div
					ref={trackRef}
					style={{
						position: "absolute",
						top: 18, // push down so tooltip above thumb has room
						left: 0,
						right: 0,
						height: 30,
						borderRadius: 20,
						background: disabled
							? "linear-gradient(90deg, #D3D3D3, #A8A8A8, #808080)"
							: "linear-gradient(90deg, #E8E0D5, #D4B896, #C9A876)",
					}}
				>
					{/* Tick marks between stops (not at first/last) */}
					{FAN_CONTROL_CONFIG.map((_, i) =>
						i === 0 || i === FAN_STEPS - 1 ? null : (
							<div
								key={i}
								style={{
									position: "absolute",
									left: `${pctForIdx(i)}%`,
									top: (30 - 16) / 2,
									transform: "translateX(-50%)",
									width: 2,
									height: 16,
									borderRadius: 1,
									backgroundColor: "rgba(255,255,255,0.6)",
								}}
							/>
						),
					)}
				</div>

				{/* ── Thumb + tooltip — positioned relative to interaction zone ── */}
				<div
					style={{
						position: "absolute",
						left: `${pct}%`,
						top: 18, // same top as track
						transform: "translateX(-50%)",
						width: 30,
						height: 30,
						zIndex: 2,
						transition: "left 0.18s",
						pointerEvents: "none",
					}}
				>
					{/* Tooltip above thumb */}
					{isTooltipVisible && (
						<div
							style={{
								position: "absolute",
								bottom: "100%",
								left: "50%",
								transform: "translateX(-50%)",
								marginBottom: 4,
								display: "flex",
								flexDirection: "column",
								alignItems: "center",
								pointerEvents: "none",
								zIndex: 10,
							}}
						>
							<div
								style={{
									width: 80,
									paddingTop: 6,
									paddingBottom: 6,
									backgroundColor: "rgba(240,240,240,1)",
									borderRadius: 8,
									display: "flex",
									alignItems: "center",
									justifyContent: "center",
								}}
							>
								<span style={{ fontSize: 14, fontWeight: "600", color: "#333" }}>{tooltipLabel}</span>
							</div>
							<div
								style={{
									width: 0,
									height: 0,
									borderLeft: "6px solid transparent",
									borderRight: "6px solid transparent",
									borderTop: "8px solid rgba(240,240,240,1)",
									marginTop: -1,
								}}
							/>
						</div>
					)}

					{/* Thumb outer */}
					<div
						style={{
							width: 30,
							height: 30,
							borderRadius: "50%",
							backgroundColor: "#FFF",
							display: "flex",
							alignItems: "center",
							justifyContent: "center",
							boxShadow: "0 2px 8px rgba(0,0,0,0.18), 0 1px 3px rgba(0,0,0,0.12)",
						}}
					>
						<div
							style={{ width: 20, height: 20, borderRadius: "50%", backgroundColor: "#F5F5F5" }}
						/>
					</div>
				</div>

				{/* ── Labels below track ── */}
				{LABELS.map((lbl, i) => (
					<span
						key={i}
						style={{
							position: "absolute",
							left: `${pctForIdx(i)}%`,
							top: 18 + 30 + 6, // track top + track height + gap
							transform: "translateX(-50%)",
							fontSize: 11,
							fontWeight: i === activeIdx ? 700 : 500,
							color: i === activeIdx ? BRAND : theme.colors.textTertiary || "#B0AAA0",
							transition: "all 0.15s",
							userSelect: "none",
							whiteSpace: "nowrap",
						}}
					>
						{lbl}
					</span>
				))}
			</div>
		</div>
	);
}

export default DimmerSlider;
