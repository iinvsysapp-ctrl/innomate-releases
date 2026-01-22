import React, { useEffect, useMemo, useRef, useState } from "react";
import {
	BarChart,
	Bar,
	XAxis,
	YAxis,
	Tooltip,
	ResponsiveContainer,
	ReferenceLine,
} from "recharts";
import styles from "../styles/DualAxesAnalytics.module.css";

const DualAxesChart = ({ formattedData }) => {
	const chartRef = useRef(null);
	const scrollRef = useRef(null);
	const [containerWidth, setContainerWidth] = useState(0);
	const [visibleSeries, setVisibleSeries] = useState({
		energy_used: true,
		duration: true,
	});
	const [minEnergy, maxEnergy, minDuration, maxDuration] = useMemo(() => {
		const energies = formattedData.map((d) => d.energy_used);
		const durations = formattedData.map((d) => d.duration);
		return [
			Math.min(...energies, 0),
			Math.max(...energies, 10),
			Math.min(...durations, 0),
			Math.max(...durations, 10),
		];
	}, [formattedData]);

	const formatDuration = (seconds, type) => {
		if (type === "Duration") {
			if (seconds < 60) {
				return `${Math.round(seconds)}s`;
			} else if (seconds < 3600) {
				const mins = Math.floor(seconds / 60);
				const sec = Math.round(seconds % 60);
				return sec > 0 ? `${mins}m ${sec}s` : `${mins}m`;
			} else {
				const hrs = Math.floor(seconds / 3600);
				const mins = Math.round((seconds % 3600) / 60);
				return mins > 0 ? `${hrs}h ${mins}m` : `${hrs}h`;
			}
		} else {
			return Math.round(seconds);
		}
	};

	useEffect(() => {
		const scrollContainer = scrollRef.current;
		if (!scrollContainer) return;

		const handleWheel = (e) => {
			// Scroll horizontally instead of vertically
			if (e.deltaY !== 0) {
				e.preventDefault(); // stop page from scrolling vertically
				scrollContainer.scrollLeft += e.deltaY;
			}
		};

		scrollContainer.addEventListener("wheel", handleWheel, { passive: false });
		return () => {
			scrollContainer.removeEventListener("wheel", handleWheel);
		};
	}, []);
	useEffect(() => {
		if (scrollRef.current) {
			setContainerWidth(scrollRef.current.offsetWidth);
		}
	}, [formattedData]);
	const totalEnergy = formattedData.reduce((sum, d) => sum + d.energy_used, 0);
	const totalDuration = formatDuration(
		formattedData.reduce((sum, d) => sum + d.duration, 0),
		"Duration"
	);
	const chartWidth = Math.max(formattedData.length * 80, containerWidth);
	const finalWidth = chartWidth > containerWidth ? chartWidth : containerWidth;
	return (
		<div className={styles.main}>
			<div className={styles.pageWrapper}>
				<div className={styles.chartContainer}>
					<div className={styles.chartOuter}>
						<div className={styles.fixedLeft}>
							<ResponsiveContainer width="100%" height="100%">
								<BarChart data={formattedData} margin={{ top: 11, right: 0, left: 18, bottom: 35 }}>
									<YAxis
										orientation="left"
										stroke="white"
										domain={[minEnergy, maxEnergy]}
										tick={{ fill: "white", fontSize: 12 }}
										label={{
											value: "Energy Consumed (kWh)",
											angle: -90,
											position: "insideLeft",
											fill: "white",
											dx: 7,
											style: { textAnchor: "middle" },
										}}
									/>
								</BarChart>
							</ResponsiveContainer>
						</div>

						{/* Scrollable Center Chart */}
						<div className={styles.scrollArea} ref={scrollRef}>
							<ResponsiveContainer width={finalWidth} height="100%">
								<BarChart data={formattedData} ref={chartRef} barGap={5} barSize={25} maxBarSize={30}>
									{/* Top reference line */}
									<ReferenceLine yAxisId="left" y={maxEnergy} stroke="#fff" strokeDasharray="3 3" />
									<XAxis dataKey="x" stroke="#fff" tick={{ fill: "white", fontSize: 12 }} />
									<YAxis hide yAxisId="left" domain={[minEnergy, maxEnergy]} />
									<YAxis hide yAxisId="right" domain={[minDuration, maxDuration]} />
									<Tooltip
										contentStyle={{
											borderRadius: "10px",
											background: "rgba(16, 22, 39, 1)",
											border: 0,
										}}
										cursor={{ fill: "rgba(104, 107, 115, 0.3)" }}
										formatter={(value, name) => {
											if (name === "Energy Duration") {
												return formatDuration(value, "Duration");
											}
											return `${value} kwh`;
										}}
									/>
									<Bar
										yAxisId="left"
										dataKey="energy_used"
										fill="#3b82f6"
										name="Energy Consumed"
										hide={!visibleSeries.energy_used}
									/>
									<Bar
										yAxisId="right"
										dataKey="duration"
										fill="#10b981"
										name="Energy Duration"
										hide={!visibleSeries.duration}
									/>
								</BarChart>
							</ResponsiveContainer>
						</div>

						{/* Fixed Right Axis */}
						<div className={styles.fixedRight}>
							<ResponsiveContainer width="100%" height="100%">
								<BarChart data={formattedData} margin={{ top: 11, right: 18, bottom: 35 }}>
									<YAxis
										orientation="right"
										stroke="white"
										domain={[minDuration, maxDuration]}
										tick={({ x, y, payload }) => {
											const lines = formatDuration(payload.value, "Duration").split(" "); // split by space
											return (
												<text x={x} y={y} textAnchor="start" fill="white" fontSize={12}>
													{lines.map((line, index) => (
														<tspan key={index} x={x} dy={index === 0 ? 0 : 14}>
															{line}
														</tspan>
													))}
												</text>
											);
										}}
										label={{
											value: "Duration Scaled",
											angle: 90,
											position: "insideRight",
											dx: -1,
											fill: "white",
											style: { textAnchor: "middle" },
										}}
										tickFormatter={(value) => formatDuration(value, "Duration")}
									/>
								</BarChart>
							</ResponsiveContainer>
						</div>
					</div>
				</div>
				<div className={styles.summary}>
					{/* Custom Legend */}
					<div className={styles.customLegend}>
						<div
							style={{
								display: "flex",
								flexDirection: "row",
								alignItems: "center",
								gap: "10px",
								fontSize: "13px",
								cursor: "pointer",
							}}
							onClick={() =>
								setVisibleSeries((prev) => ({ ...prev, energy_used: !prev.energy_used }))
							}
						>
							<span
								style={{
									backgroundColor: "#3b82f6",
									width: "15px",
									height: "15px",
									opacity: visibleSeries.energy_used ? 1 : 0.3, // gray out when hidden
								}}
							></span>
							<p style={{ margin: "0px", opacity: visibleSeries.energy_used ? 1 : 0.3 }}>
								Energy Consumed
							</p>
						</div>

						<div
							style={{
								display: "flex",
								flexDirection: "row",
								alignItems: "center",
								gap: "10px",
								fontSize: "13px",
								cursor: "pointer",
							}}
							onClick={() => setVisibleSeries((prev) => ({ ...prev, duration: !prev.duration }))}
						>
							<span
								style={{
									backgroundColor: "#10b981",
									width: "15px",
									height: "15px",
									opacity: visibleSeries.duration ? 1 : 0.3,
								}}
							></span>
							<p style={{ margin: "0px", opacity: visibleSeries.duration ? 1 : 0.3 }}>
								Energy Duration
							</p>
						</div>
					</div>

					{/* Summary stats */}
					<div
						style={{
							width: "90%",
							display: "flex",
							flexDirection: "column",
							gap: "5px",
							backgroundColor: "rgba(31, 31, 33, 0.77)",
							alignItems: "flex-start",
							justifyContent: "center",
							fontSize: "13px",
							padding: "10px",
							color: "white",
							borderRadius: "10px",
						}}
					>
						<div>
							<span style={{ fontWeight: "500" }}>Total Energy Consumed:</span>
							<br />
							<span style={{ fontWeight: "700" }}>{totalEnergy} kWh</span>
						</div>

						<div>
							<span style={{ fontWeight: "500" }}>Total Duration:</span>
							<br />
							<span style={{ fontWeight: "700" }}>{totalDuration}</span>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
};

export default DualAxesChart;
