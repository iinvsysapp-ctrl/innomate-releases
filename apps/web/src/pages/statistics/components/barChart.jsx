import { displayValue, ENERGY, WATER, elementProps } from "@packages/shared";
import { useTheme } from "@innomate/theme";
import React, { useEffect, useMemo, useState, useRef } from "react";

const BAR_GAP = 10;

// ─── Magnitude / unit helpers (mirrors RN) ────────────────────────────────────
const magnitudeMultiplier = {
	"": 1,
	K: 1000,
	M: 1000000,
	B: 1000000000,
	T: 1000000000000,
	P: 1000000000000000,
};

const unitToMinutes = {
	sec: 1 / 60,
	min: 1,
	hr: 60,
	day: 60 * 24,
	month: 60 * 24 * 30,
	year: 60 * 24 * 365,
};

/**
 * Mirrors RN's parseYValue:
 *   - ENERGY / WATER → raw numeric value × magnitude multiplier
 *   - everything else → raw numeric value × unit-to-minutes multiplier
 * Used ONLY for computing relative bar heights (visualMaxY + interpolation),
 * NOT for the displayed label text.
 */
const parseYValue = (yObj, selectedUsageTab) => {
	if (selectedUsageTab === ENERGY || selectedUsageTab === WATER) {
		const value = parseFloat(yObj.y || 0);
		const multiplier = magnitudeMultiplier[yObj.magnitude] ?? 1;
		return value * multiplier;
	} else {
		const value = parseFloat(yObj.y || 0);
		const multiplier = unitToMinutes[yObj.unit] ?? 1;
		return value * multiplier;
	}
};

// ─── Animated Bar ─────────────────────────────────────────────────────────────
/**
 * Resets to 0 and animates to heightPx whenever either prop changes —
 * mirrors RN's animatedValues[i].setValue(0) + Animated.timing(...).start()
 */
const AnimatedBar = ({ heightPx, delay = 0, barWidth, theme }) => {
	const [h, setH] = useState(0);

	useEffect(() => {
		setH(0); // reset before animating (mirrors setValue(0))
		const t = setTimeout(() => setH(heightPx), delay + 40);
		return () => clearTimeout(t);
	}, [heightPx, delay]);

	return (
		<div
          {...elementProps("barChart_Container")}
			style={{
				width: Math.round(barWidth * 0.55),
				height: h,
				backgroundColor: theme.colors.primaryBrand,
				borderRadius: "15px 15px 0 0",
				transition: "height 0.6s cubic-bezier(0.34, 1.3, 0.64, 1)",
				transitionDelay: `${delay}ms`,
				flexShrink: 0,
			}}
		/>
	);
};

// ─── Layout helpers ───────────────────────────────────────────────────────────
const getBarWidth = (containerWidth) => {
	if (containerWidth < 360) return 44;
	if (containerWidth < 480) return 52;
	if (containerWidth < 640) return 60;
	if (containerWidth < 900) return 80;
	return 90;
};

/**
 * Mirrors RN's getChartHeight():
 *   Uses window.innerHeight (≈ SCREEN_HEIGHT) with the same 0.28–0.37 ratios,
 *   clamped between 150 and 50vh.
 */
const getChartHeight = (containerWidth) => {
	const vh = typeof window !== "undefined" ? window.innerHeight : 800;
	let h;
	if (containerWidth < 400) {
		h = vh * 0.28;
	} else if (containerWidth < 640) {
		h = vh * 0.32;
	} else {
		h = vh * 0.99;
	}
	return Math.max(150, Math.min(h, vh * 0.5));
};

// ─── Main Component ───────────────────────────────────────────────────────────
const BarChart = ({ data = [], selectedUsageTab = ENERGY }) => {
	const containerRef = useRef(null);
	const [containerWidth, setContainerWidth] = useState(0);
	const { theme } = useTheme();

	useEffect(() => {
		if (!containerRef.current) return;
		const ro = new ResizeObserver((entries) => {
			for (const entry of entries) {
				setContainerWidth(entry.contentRect.width);
			}
		});
		ro.observe(containerRef.current);
		return () => ro.disconnect();
	}, []);

	const BAR_WIDTH = useMemo(() => getBarWidth(containerWidth), [containerWidth]);
	const CHART_HEIGHT = useMemo(() => getChartHeight(containerWidth), [containerWidth]);

	const LABEL_H = 24;
	const XAXIS_H = 28;
	const BAR_AREA = CHART_HEIGHT - LABEL_H;

	/**
	 * Parse all data points using tab-aware parseYValue.
	 * Re-runs whenever data OR selectedUsageTab changes —
	 * same trigger as RN's useEffect([data]) + parseYValue inside it.
	 */
	const parsedYValues = useMemo(
		() => data.map((d) => parseYValue(d, selectedUsageTab)),
		[data, selectedUsageTab],
	);

	/**
	 * Mirrors RN's visualMaxY:
	 *   - Near-equal non-zero values (spread < 0.01) get a small buffer
	 *     so bars don't all render at 100% height.
	 *   - Falls back to 1 when no non-zero values exist (avoids divide-by-zero).
	 */
	const visualMaxY = useMemo(() => {
		const nonZero = parsedYValues.filter((v) => v > 0);
		if (!nonZero.length) return 1;
		const maxY = Math.max(...nonZero);
		const minY = Math.min(...nonZero);
		return maxY - minY < 0.01 ? maxY + 0.1 : maxY;
	}, [parsedYValues]);

	// ─── Empty state ──────────────────────────────────────────────────────────
	if (!data || data.length === 0) {
		return (
			<div
				style={{
					height: 450,
					display: "flex",
					alignItems: "center",
					justifyContent: "center",
				}}
			>
				<p style={{ fontSize: 13, color: theme.colors.textSecondary }}>No data available.</p>
			</div>
		);
	}

	const totalContentWidth = data.length * BAR_WIDTH + (data.length - 1) * BAR_GAP;

	return (
		<div
			ref={containerRef}
			style={{
				width: "100%",
				overflowX: "auto",
				WebkitOverflowScrolling: "touch",
				scrollbarWidth: "none",
				msOverflowStyle: "none",
			}}
		>
			<div
				style={{
					display: "flex",
					flexDirection: "column",
					width: totalContentWidth,
					minWidth: totalContentWidth,
				}}
			>
				{/* ── Bars row ── */}
				<div
					style={{
						display: "flex",
						flexDirection: "row",
						alignItems: "flex-end",
						justifyContent: "flex-start",
						gap: BAR_GAP,
						height: CHART_HEIGHT,
					}}
				>
					{data.map((d, i) => {
						/**
						 * Bar pixel height interpolated from parsedYValue against visualMaxY —
						 * mirrors RN's animatedValues[i].interpolate({
						 *   inputRange: [0, visualMaxY],
						 *   outputRange: [0, CHART_HEIGHT],
						 *   extrapolate: "clamp",
						 * })
						 */
						const parsed = parsedYValues[i];
						const pct = Math.min(parsed / visualMaxY, 1); // clamp like RN's extrapolate: "clamp"
						const barPx = Math.round(pct * BAR_AREA);

						// Label text — mirrors RN's valueLabel Text
						const displayText = displayValue(d.value);
						const label =
							d.y > 0
								? selectedUsageTab === ENERGY || selectedUsageTab === WATER
									? `${d.y}${d.magnitude || ""}`
									: `${displayText}`
								: "";

						return (
							<div
								key={i}
								style={{
									width: BAR_WIDTH,
									flexShrink: 0,
									display: "flex",
									flexDirection: "column",
									alignItems: "center",
									justifyContent: "flex-end",
									height: "100%",
								}}
							>
								{/* Value label above bar */}
								<div
									style={{
										height: LABEL_H,
										display: "flex",
										alignItems: "flex-end",
										justifyContent: "center",
										paddingBottom: 4,
										width: "100%",
									}}
								>
									<span
										style={{
											fontSize: containerWidth < 480 ? 9 : 10,
											color: theme.colors.textSecondary,
											whiteSpace: "nowrap",
											lineHeight: 1,
											overflow: "hidden",
											textOverflow: "ellipsis",
											maxWidth: "100%",
											textAlign: "center",
										}}
									>
										{label}
									</span>
								</div>

								{/*
								 * barPx changes whenever data or selectedUsageTab changes,
								 * so AnimatedBar re-runs its effect and re-animates from 0 —
								 * same behaviour as RN's setValue(0) + Animated.timing in useEffect([data]).
								 */}
								<AnimatedBar heightPx={barPx} delay={i * 55} barWidth={BAR_WIDTH} theme={theme} />
							</div>
						);
					})}
				</div>

				{/* ── X-axis labels ── */}
				<div
					style={{
						display: "flex",
						flexDirection: "row",
						justifyContent: "flex-start",
						gap: BAR_GAP,
						marginTop: 8,
						height: XAXIS_H,
					}}
				>
					{data.map((d, i) => (
						<div
							key={i}
							style={{
								width: BAR_WIDTH,
								flexShrink: 0,
								textAlign: "center",
								fontSize: containerWidth < 480 ? 9 : 11,
								color: theme.colors.textSecondary,
								overflow: "hidden",
								textOverflow: "ellipsis",
								whiteSpace: "nowrap",
							}}
						>
							{d.x}
						</div>
					))}
				</div>
			</div>
		</div>
	);
};

export default React.memo(BarChart);
