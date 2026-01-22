import React, { useEffect, useRef, useState } from "react";
import { Chart } from "chart.js/auto";
import styles from "../styles/BarGraph.module.css";

const AnimatedGroupChart = ({ data }) => {
	console.log("data in props", data);
	const chartRef = useRef(null);
	const myChart = useRef(null);
	const analyticsData = data.data;
	const containerRef = useRef(null);
	const [yAxisWidth, setYAxisWidth] = useState(50);
	const [rightYAxisWidth, setRightYAxisWidth] = useState(50);
	const [legendWidth] = useState(140);
	const [hiddenDatasets, setHiddenDatasets] = useState(new Set());

	const datasets = [
		{
			label: "Energy Used",
			dataKey: "energy_used",
			backgroundColor: "rgba(16, 185, 129, 1)",
			borderColor: "rgba(16, 185, 129, 1)",
			color: "rgba(16, 185, 129, 1)",
			yAxisID: "y",
		},
		{
			label: "Duration",
			dataKey: "duration",
			backgroundColor: "rgba(59, 130, 246, 1)",
			borderColor: "rgba(59, 130, 246, 1)",
			color: "rgba(59, 130, 246, 1)",
			yAxisID: "y1",
		},
	];

	const toggleDataset = (datasetIndex) => {
		const newHiddenDatasets = new Set(hiddenDatasets);

		if (newHiddenDatasets.has(datasetIndex)) {
			newHiddenDatasets.delete(datasetIndex);
		} else {
			newHiddenDatasets.add(datasetIndex);
		}

		setHiddenDatasets(newHiddenDatasets);

		if (myChart.current) {
			const isHidden = newHiddenDatasets.has(datasetIndex);
			myChart.current.setDatasetVisibility(datasetIndex, !isHidden);
			myChart.current.update();
		}
	};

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

	const calculateChartWidth = (dataLength, containerWidth) => {
		const barGroupWidth = 70;
		const calculatedWidth = dataLength * barGroupWidth;
		return Math.max(calculatedWidth, containerWidth || 0);
	};

	const getLeftYAxisTicks = () => {
		if (!analyticsData || analyticsData.length === 0) return [0, 1, 2, 3, 4, 5];

		const energyValues = analyticsData.map((d) => d.energy_used);
		const maxValue = Math.max(...energyValues);

		const tickCount = 6;
		let step = Math.ceil(maxValue / tickCount);

		if (step === 0) step = 1;

		const ticks = [];
		for (let i = 0; i <= tickCount; i++) {
			ticks.push(i * step);
		}

		return ticks.reverse();
	};

	const getRightYAxisTicks = () => {
		if (!analyticsData || analyticsData.length === 0) return [0, 1, 2, 3, 4, 5];

		const durationValues = analyticsData.map((d) => d.duration);
		let maxValue = Math.max(...durationValues);

		if (maxValue === 0) return [0, 1, 2, 3, 4, 5];

		const maxTicks = 5;
		maxValue = maxValue * 1.05;

		const roughStep = maxValue / maxTicks;

		let step;
		if (roughStep < 30) {
			step = Math.ceil(roughStep / 10) * 10;
		} else if (roughStep < 120) {
			step = Math.ceil(roughStep / 30) * 30;
		} else if (roughStep < 300) {
			step = Math.ceil(roughStep / 60) * 60;
		} else if (roughStep < 900) {
			step = Math.ceil(roughStep / 300) * 300;
		} else if (roughStep < 1800) {
			step = Math.ceil(roughStep / 600) * 600;
		} else if (roughStep < 3600) {
			step = Math.ceil(roughStep / 1800) * 1800;
		} else {
			step = Math.ceil(roughStep / 3600) * 3600;
		}

		const ticks = [];
		for (let i = 0; i <= maxTicks; i++) {
			ticks.push(i * step);
		}

		return ticks.reverse();
	};

	const leftYAxisTicks = getLeftYAxisTicks();
	const rightYAxisTicks = getRightYAxisTicks();

	const leftYAxisMax = leftYAxisTicks.length > 0 ? leftYAxisTicks[0] : 5;
	const rightYAxisMax = rightYAxisTicks.length > 0 ? rightYAxisTicks[0] : 5;

	// Custom plugin to draw the dotted line at the top
	const topLinePlugin = {
		id: "topLinePlugin",
		afterDraw(chart) {
			const {
				ctx,
				chartArea: { left, right, top },
			} = chart;
			ctx.save();
			ctx.strokeStyle = "rgba(200, 200, 200, 0.3)"; // matches grid color
			ctx.lineWidth = 1;
			ctx.setLineDash([3, 3]);
			ctx.beginPath();
			ctx.moveTo(left, top);
			ctx.lineTo(right, top);
			ctx.stroke();
			ctx.restore();
		},
	};

	const dottedXAxisLinePlugin = {
		id: "dottedXAxisLinePlugin",
		afterDraw(chart) {
			const {
				ctx,
				chartArea: { left, right, bottom },
				scales: { x },
			} = chart;
			ctx.save();
			ctx.strokeStyle = "rgba(200, 200, 200, 0.3)"; // color same as grid lines
			ctx.lineWidth = 1;
			ctx.setLineDash([3, 3]);
			ctx.beginPath();
			// Draw line exactly at the x-axis position (bottom of chart area)
			ctx.moveTo(left, bottom);
			ctx.lineTo(right, bottom);
			ctx.stroke();
			ctx.restore();
		},
	};

	useEffect(() => {
		if (!data || !analyticsData || analyticsData.length === 0) return;

		if (myChart.current) {
			myChart.current.destroy();
		}

		const labels = analyticsData.map((d) => d.x);

		const chartDatasets = datasets.map((dataset, index) => ({
			label: dataset.label,
			data: analyticsData.map((d) => d[dataset.dataKey]),
			backgroundColor: dataset.backgroundColor,
			borderColor: dataset.borderColor,
			borderWidth: 1,
			hidden: hiddenDatasets.has(index),
			maxBarThickness: undefined,
			yAxisID: dataset.yAxisID,
		}));

		const ctx = chartRef.current.getContext("2d");

		myChart.current = new Chart(ctx, {
			type: "bar",
			data: {
				labels,
				datasets: chartDatasets,
			},
			options: {
				responsive: true,
				maintainAspectRatio: false,
				aspectRatio: undefined,
				animation: {
					duration: 1000,
					easing: "easeInOutQuart",
				},
				interaction: {
					mode: "index",
					intersect: false,
				},
				plugins: {
					legend: {
						display: false,
					},
					tooltip: {
						mode: "index",
						intersect: false,
						backgroundColor: "rgba(0, 0, 0, 0.9)",
						titleColor: "#fff",
						bodyColor: "#fff",
						borderColor: "rgba(255, 255, 255, 0.3)",
						borderWidth: 1,
						cornerRadius: 8,
						padding: 12,
						displayColors: true,
						callbacks: {
							title: function (tooltipItems) {
								return tooltipItems[0].label;
							},
							label: function (context) {
								return `${context.dataset.label}: ${formatDuration(
									context.parsed.y,
									context.dataset.label
								)}`;
							},
						},
					},
					topLinePlugin: {}, // activate custom plugin
				},
				layout: {
					padding: {
						left: 0,
						right: 0,
						top: 20,
						bottom: 20,
					},
				},
				scales: {
					x: {
						display: true,
						type: "category",
						offset: true,
						grid: {
							display: true,
							drawOnChartArea: true,
							drawTicks: false,
							color: "rgba(200, 200, 200, 0.3)",
							lineWidth: 1,
							drawBorder: false,
							borderDash: [3, 3],
						},
						border: {
							display: false,
						},
						ticks: {
							autoSkip: false,
							maxRotation: 45,
							minRotation: 0,
							color: "#c7c7c7ff",
						},
					},
					y: {
						type: "linear",
						display: false,
						position: "left",
						beginAtZero: true,
						min: 0,
						max: leftYAxisMax,
						ticks: {
							stepSize:
								leftYAxisTicks.length > 1
									? leftYAxisTicks[leftYAxisTicks.length - 1] -
										leftYAxisTicks[leftYAxisTicks.length - 2]
									: 1,
						},
						grid: {
							display: false,
							color: "rgba(200, 200, 200, 0.3)",
							lineWidth: 1,
							drawBorder: false,
							borderDash: [5, 5],
						},
						border: {
							display: false,
						},
					},
					y1: {
						type: "linear",
						display: false,
						position: "right",
						beginAtZero: true,
						min: 0,
						max: rightYAxisMax,
						ticks: {
							stepSize:
								rightYAxisTicks.length > 1
									? rightYAxisTicks[rightYAxisTicks.length - 1] -
										rightYAxisTicks[rightYAxisTicks.length - 2]
									: 1,
						},
						grid: {
							display: false,
						},
						border: {
							display: false,
						},
					},
				},
				onResize: (chart, size) => {
					const yAxis = chart.scales.y;
					const y1Axis = chart.scales.y1;
					if (yAxis) {
						setYAxisWidth(Math.max(60, yAxis.width || 60));
					}
					if (y1Axis) {
						setRightYAxisWidth(Math.max(60, y1Axis.width || 60));
					}
				},
			},
			plugins: [topLinePlugin, dottedXAxisLinePlugin],
		});

		setTimeout(() => {
			if (myChart.current) {
				const ctx = chartRef.current.getContext("2d");

				if (myChart.current.scales.y) {
					const energyValues = analyticsData.map((d) => d.energy_used);
					const maxEnergyValue = Math.max(...energyValues);
					const energyTextWidth = ctx.measureText(maxEnergyValue.toString()).width;
					setYAxisWidth(Math.max(50, energyTextWidth + 20));
				}

				if (myChart.current.scales.y1) {
					const durationValues = analyticsData.map((d) => d.duration);
					const maxDurationValue = Math.max(...durationValues);
					const durationTextWidth = ctx.measureText(
						formatDuration(maxDurationValue, "Duration")
					).width;
					setRightYAxisWidth(Math.max(60, durationTextWidth + 20));
				}
			}
		}, 100);
	}, [analyticsData, hiddenDatasets, leftYAxisMax, rightYAxisMax]);

const availableWidth = (containerRef.current?.offsetWidth || 0) ;

const chartWidth = calculateChartWidth(analyticsData?.length || 0, availableWidth);
	const needsScroll =
		chartWidth >
		(containerRef.current?.offsetWidth || 800) - yAxisWidth - rightYAxisWidth - legendWidth;

	if (!analyticsData || analyticsData.length === 0) {
		return <div style={{ color: "white", padding: "20px" }}>No data available</div>;
	}

	return (
		<div
			style={{
				width: "100%",
				height: "100%",
				position: "relative",
				overflow: "hidden",
			}}
		>
			{/* Left Y-Axis (Energy) */}
			<div
				style={{
					position: "absolute",
					left: 0,
					top: 0,
					width: `${yAxisWidth}px`,
					height: "100%",
					display: "flex",
					flexDirection: "column",
					justifyContent: "space-between",
					padding: "15px 0px 35px 10px",
					boxSizing: "border-box",
				}}
			>
				{leftYAxisTicks.map((tick, index) => (
					<div
						key={index}
						style={{
							display: "flex",
							alignItems: "center",
							justifyContent: "flex-end",
							gap: "0px",
							position: "relative",
						}}
					>
						<span
							style={{
								fontSize: "12px",
								color: "white",
								fontFamily: "Lato, sans-serif",
								lineHeight: "1",
								paddingRight: "3px",
							}}
						>
							{Math.round(tick)}
						</span>
						<span
							style={{
								fontSize: "12px",
								color: "rgba(200, 200, 200, 0.5)",
								fontWeight: "bold",
								position: "absolute",
								right: "-5px",
							}}
						>
							-
						</span>
					</div>
				))}
				<div
					style={{
						position: "absolute",
						left: "-15px",
						top: "45%",
						transform: "rotate(-90deg) translateY(-50%)",
						transformOrigin: "center",
						fontSize: "12px",
						color: "white",
						fontWeight: "500",
						whiteSpace: "nowrap",
					}}
				>
					Energy Used
				</div>
			</div>

			{/* Left Solid Border Line */}
			<div
				style={{
					position: "absolute",
					left: `${yAxisWidth}px`,
					top: "20px",
					bottom: "40px",
					width: "2px",
					backgroundColor: "rgba(200, 200, 200, 0.6)",
				}}
			/>

			{/* Right Y-Axis (Duration) */}
			<div
				style={{
					position: "absolute",
					right: `${legendWidth}px`,
					top: 0,
					width: `${rightYAxisWidth}px`,
					height: "100%",
					display: "flex",
					flexDirection: "column",
					justifyContent: "space-between",
					padding: "15px 0px 35px 10px",
					boxSizing: "border-box",

				}}
			>
				{rightYAxisTicks.map((tick, index) => (
					<div
						key={index}
						style={{
							display: "flex",
							alignItems: "center",
							justifyContent: "flex-start",
							gap: "0px",
							position: "relative",
						}}
					>
						<span
							style={{
								fontSize: "12px",
								color: "rgba(200, 200, 200, 0.5)",
								fontWeight: "bold",
								position: "absolute",
								left: "-11px",
							}}
						>
							-
						</span>
						<span
							style={{
								fontSize: "12px",
								color: "white",
								fontFamily: "Lato, sans-serif",
								lineHeight: "1",
								paddingLeft: "3px",
							}}
						>
							{formatDuration(tick, "Duration")}
						</span>
					</div>
				))}
				<div
					style={{
						position: "absolute",
						right: "-15px",
						top: "35%",
						transform: "rotate(90deg) translateX(50%)",
						transformOrigin: "center",
						fontSize: "12px",
						color: "white",
						fontWeight: "500",
						whiteSpace: "nowrap",
					}}
				>
					Duration
				</div>
			</div>

			{/* Right Solid Border Line */}
			<div
				style={{
					position: "absolute",
					right: `${legendWidth + rightYAxisWidth}px`,
					top: "21px",
					bottom: "40px",
					width: "2px",
					backgroundColor: "rgba(200, 200, 200, 0.6)",
				}}
			/>

			{/* Legend */}
			<div
				style={{
					position: "absolute",
					right: 0,
					top: 0,
					width: `${legendWidth}px`,
					height: "100%",
					padding: "10px",
					boxSizing: "border-box",
					display: "flex",
					flexDirection: "column",
					gap: "15px",
					alignItems: "center",
					justifyContent: "center",
				}}
			>
				{datasets.map((dataset, index) => {
					const isHidden = hiddenDatasets.has(index);
					return (
						<div
							key={index}
							onClick={() => toggleDataset(index)}
							style={{
								display: "flex",
								alignItems: "center",
								gap: "10px",
								borderRadius: "6px",
								cursor: "pointer",
								width: "100%",
								transition: "all 0.2s ease",
								opacity: isHidden ? 0.6 : 1,
							}}
						>
							<div
								style={{
									width: "16px",
									height: "16px",
									backgroundColor: isHidden ? "#ccc" : dataset.color,
									borderRadius: "3px",
									flexShrink: 0,
									border: `1px solid ${isHidden ? "#999" : dataset.color}`,
									position: "relative",
								}}
							>
								{isHidden && (
									<div
										style={{
											position: "absolute",
											top: "50%",
											left: "-2px",
											right: "-2px",
											height: "2px",
											backgroundColor: "#999",
											transform: "translateY(-50%)",
										}}
									/>
								)}
							</div>

							<span
								style={{
									fontSize: "13px",
									color: isHidden ? "#6c757d" : "#c7c7c7ff",
									fontWeight: isHidden ? "400" : "500",
									textDecoration: isHidden ? "line-through" : "none",
									flexGrow: 1,
								}}
							>
								{dataset.label} {dataset.yAxisID === "y" ? "(L)" : "(R)"}
							</span>
						</div>
					);
				})}
				<div
					style={{
						width: "100%",
						padding: "10px",
						backgroundColor: "#2a2a2a",
						borderRadius: "6px",
						marginTop: "10px",
						border: "1px solid #3a3a3a",
					}}
				>
					<div style={{ fontSize: "11px", fontWeight: "600", color: "#c7c7c7ff" }}>
						Total Duration: {data.totalDuration}
					</div>
					<div
						style={{ fontSize: "11px", fontWeight: "600", color: "#c7c7c7ff", marginTop: "5px" }}
					>
						Total Energy: {data.totalEnergy}
					</div>
				</div>
			</div>

			{/* Chart Container */}
			<div
				ref={containerRef}
				style={{
					marginLeft: `${yAxisWidth}px`,
					marginRight: `${rightYAxisWidth + legendWidth}px`,
					width: `calc(100% - ${yAxisWidth + rightYAxisWidth + legendWidth}px)`,
					height: "100%",
					overflowX: needsScroll ? "auto" : "hidden",
					overflowY: "hidden",

					position: "relative",
				}}
				className={styles.container_scroll}
			>
				<div
					style={{
						width: `${chartWidth}px`,
						height: "100%",
						minWidth: "100%",
					}}
				>
					<canvas ref={chartRef} style={{ width: "100%", height: "100%", display: "block" }} />
				</div>
			</div>
		</div>
	);
};

export default AnimatedGroupChart;
