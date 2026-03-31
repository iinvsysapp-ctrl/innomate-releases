import { displayValue, ENERGY } from "@packages/shared";
import { useTheme } from "@innomate/theme";
import React, { useEffect, useMemo, useState, useRef } from "react";

const BAR_GAP = 10;

const AnimatedBar = ({ heightPx, delay = 0, barWidth }) => {
	const [h, setH] = useState(0);
	const { theme } = useTheme();

	useEffect(() => {
		const t = setTimeout(() => setH(heightPx), delay + 40);
		return () => clearTimeout(t);
	}, [heightPx, delay]);

	return (
		<div
			style={{
				width: Math.round(barWidth * 0.55),
				height: h,
				backgroundColor: theme.colors.primaryBrand,
				borderRadius: "15px 15px 0 0",
				transition: "height 0.55s cubic-bezier(0.34, 1.3, 0.64, 1)",
				transitionDelay: `${delay}ms`,
				flexShrink: 0,
			}}
		/>
	);
};

// Fixed bar widths per breakpoint — not data-driven
const getBarWidth = (containerWidth) => {
	if (containerWidth < 360) return 44; // very small mobile
	if (containerWidth < 480) return 52; // mobile
	if (containerWidth < 640) return 60; // large mobile
	if (containerWidth < 900) return 90; // tablet
	return 90; // laptop / desktop
};

const getChartHeight = (containerWidth) => {
	if (containerWidth < 400) return 220;
	if (containerWidth < 640) return 280;
	return 400;
};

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

	// Fixed bar width based on screen breakpoint only
	const BAR_WIDTH = useMemo(() => getBarWidth(containerWidth), [containerWidth]);
	const CHART_HEIGHT = useMemo(() => getChartHeight(containerWidth), [containerWidth]);

	const LABEL_H = 24;
	const XAXIS_H = 28;
	const BAR_AREA = CHART_HEIGHT - LABEL_H;

	const maxVal = useMemo(() => {
		if (!data.length) return 1;
		return Math.max(...data.map((d) => parseFloat(d.y) || 0), 1);
	}, [data]);

	if (!data || data.length === 0) {
		return (
			<div
				style={{
					height: 350,
					display: "flex",
					alignItems: "center",
					justifyContent: "center",
				}}
			>
				<p style={{ fontSize: 13, color: theme.colors.textSecondary }}>No data available.</p>
			</div>
		);
	}

	// Total content width — always scroll when bars overflow the container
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
			{/* Always left-aligned, fixed-width bars, scrolls horizontally when needed */}
			<div
				style={{
					display: "flex",
					flexDirection: "column",
					width: totalContentWidth,
					minWidth: totalContentWidth,
				}}
			>
				{/* Bar rows */}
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
						const pct = (parseFloat(d.y) || 0) / maxVal;
						const barPx = Math.round(pct * BAR_AREA);
						const displayText = displayValue(d.value);
						const label =
							d.y > 0
								? selectedUsageTab === ENERGY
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

								<AnimatedBar heightPx={barPx} delay={i * 55} barWidth={BAR_WIDTH} />
							</div>
						);
					})}
				</div>

				{/* X-axis labels */}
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
