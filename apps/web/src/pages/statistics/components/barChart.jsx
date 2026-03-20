import { displayValue } from "@packages/shared";
import { useTheme } from "@innomate/theme";
import React, { useEffect, useMemo, useState } from "react";

const PRIMARY_COLOR = "#CBAF87";
const BAR_WIDTH = 80;
const BAR_GAP = 12;

const AnimatedBar = ({ heightPx, delay = 0 }) => {
	const [h, setH] = useState(0);

	useEffect(() => {
		const t = setTimeout(() => setH(heightPx), delay + 40);
		return () => clearTimeout(t);
	}, [heightPx, delay]);

	return (
		<div
			style={{
				width: "50%",
				height: h,
				backgroundColor: PRIMARY_COLOR,
				borderRadius: "15px 15px 0 0",
				transition: "height 0.55s cubic-bezier(0.34, 1.3, 0.64, 1)",
				transitionDelay: `${delay}ms`,
			}}
		/>
	);
};

const BarChart = ({ data = [], selectedUsageTab = "energy" }) => {
	const { theme } = useTheme();

	const CHART_HEIGHT = 400;
	const LABEL_H = 24;
	const XAXIS_H = 32;
	const BAR_AREA = CHART_HEIGHT - LABEL_H;

	const maxVal = useMemo(() => {
		if (!data.length) return 1;
		return Math.max(...data.map((d) => parseFloat(d.y) || 0), 1);
	}, [data]);

	if (!data || data.length === 0) {
		return (
			<div
				style={{
					height: CHART_HEIGHT + XAXIS_H + 8,
					display: "flex",
					alignItems: "center",
					justifyContent: "center",
				}}
			>
				<p style={{ fontSize: 13, color: "#797979" }}>No data available.</p>
			</div>
		);
	}

	return (
		<div style={{ width: "100%", overflowX: "auto" }}>
			<div
				style={{
					display: "inline-flex",
					flexDirection: "column",
					minWidth: "100%",
				}}
			>
				{/* Bar rows */}
				<div
					style={{
						display: "flex",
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
								? selectedUsageTab === "energy"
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
								<div
									style={{
										height: LABEL_H,
										display: "flex",
										alignItems: "flex-end",
										justifyContent: "center",
										paddingBottom: 4,
									}}
								>
									<span
										style={{
											fontSize: 10,
											color: "#797979",
											whiteSpace: "nowrap",
											lineHeight: 1,
										}}
									>
										{label}
									</span>
								</div>
								<AnimatedBar heightPx={barPx} delay={i * 55} />
							</div>
						);
					})}
				</div>

				{/* X-axis labels */}
				<div
					style={{
						display: "flex",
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
								fontSize: 11,
								color: "#797979",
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
