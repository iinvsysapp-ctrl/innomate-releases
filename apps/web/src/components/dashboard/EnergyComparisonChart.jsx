// components/dashboard/EnergyComparisonChart/EnergyComparisonChart.jsx

import React, { useMemo } from "react";
import { useTheme } from "@innomate/theme";
import { FONT } from "../../config/fontConfig";
import {
	ResponsiveContainer,
	BarChart,
	Bar,
	XAxis,
	YAxis,
	CartesianGrid,
	Tooltip,
} from "recharts";
import { elementProps } from "@packages/shared";
import EnergyInsight from "./EnergyComparisonChart/EnergyInsight";

// ─── Tooltip ──────────────────────────────────────────────────────────────────

const ComparisonTooltip = ({ active, payload, label }) => {
	if (!active || !payload?.length) return null;
	const { value, unit } = payload[0].payload;
	return (
		<div
			style={{
				background: "#fff",
				border: "1px solid #f0ece6",
				borderRadius: 8,
				padding: "8px 12px",
				fontSize: 12,
				boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
			}}
		>
			<p style={{ fontWeight: 600, marginBottom: 2, color: "#1A1A1A" }}>{label}</p>
			<p style={{ color: "#C8922A" }}>
				{value} {unit || "Units"}
			</p>
		</div>
	);
};

// ─── Empty State ──────────────────────────────────────────────────────────────

const EmptyState = ({ theme, message }) => (
	<div
		style={{
			position: "relative",
			flex: 1,
			minHeight: 280,
			width: "100%",
			display: "flex",
			flexDirection: "column",
			alignItems: "center",
			justifyContent: "center",
			overflow: "hidden",
		}}
	>
		{/* Ghost bar chart backdrop */}
		<svg
			style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
			viewBox="0 0 480 300"
			preserveAspectRatio="none"
		>
			<defs>
				<linearGradient id="barFade" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0%" stopColor={theme.colors.card2} stopOpacity="0.9" />
					<stop offset="100%" stopColor={theme.colors.card2} stopOpacity="0.2" />
				</linearGradient>
				<linearGradient id="floorLine" x1="0" y1="0" x2="1" y2="0">
					<stop offset="0%" stopColor={theme.colors.divider1} stopOpacity="0" />
					<stop offset="20%" stopColor={theme.colors.divider1} stopOpacity="1" />
					<stop offset="80%" stopColor={theme.colors.divider1} stopOpacity="1" />
					<stop offset="100%" stopColor={theme.colors.divider1} stopOpacity="0" />
				</linearGradient>
			</defs>

			{/* Grid lines */}
			{[50, 100, 150, 200].map((y) => (
				<line
					key={y}
					x1="60"
					y1={y}
					x2="440"
					y2={y}
					stroke={theme.colors.divider1}
					strokeWidth="1"
				/>
			))}
			<line x1="60" y1="250" x2="440" y2="250" stroke="url(#floorLine)" strokeWidth="1.5" />

			{/* Y-axis placeholder pills */}
			{[46, 96, 146, 196].map((y, i) => (
				<rect
					key={y}
					x="20"
					y={y}
					width={[28, 22, 26, 18][i]}
					height="8"
					rx="3"
					fill={theme.colors.card2}
				/>
			))}

			{/* Ghost bars */}
			{[
				[80, 130, 120],
				[160, 90, 160],
				[240, 160, 90],
				[320, 110, 140],
				[400, 70, 180],
			].map(([x, y, h]) => (
				<rect key={x} x={x} y={y} width="44" height={h} rx="5" fill={theme.colors.primaryActive} />
			))}

			{/* X-axis placeholder pills */}
			{[80, 160, 240, 320, 400].map((x) => (
				<rect key={x} x={x} y="260" width="44" height="8" rx="3" fill={theme.colors.card2} />
			))}
		</svg>

		{/* Frosted radial overlay */}
		<div
			style={{
				position: "absolute",
				inset: 0,
				background: `radial-gradient(ellipse 65% 55% at 50% 50%, ${theme.colors.card1}99 0%, ${theme.colors.card1}ee 80%)`,
			}}
		/>

		{/* Center content */}
		<div
			style={{
				position: "relative",
				zIndex: 2,
				display: "flex",
				flexDirection: "column",
				alignItems: "center",
				gap: 14,
			}}
		>
			{/* Icon */}
			<div
				style={{
					width: 64,
					height: 64,
					borderRadius: "50%",
					backgroundColor: theme.colors.card2,
					border: "1px solid rgba(200,146,42,0.22)",
					display: "flex",
					alignItems: "center",
					justifyContent: "center",
					boxShadow: "0 0 0 10px rgba(200,146,42,0.04), 0 0 0 20px rgba(200,146,42,0.02)",
				}}
			>
				<svg width="28" height="28" viewBox="0 0 24 24" fill="none">
					<path
						d="M13 3L4.5 13.5H11L10 21L19.5 10H13L13 3Z"
						stroke="#C8922A"
						strokeWidth="1.5"
						strokeLinecap="round"
						strokeLinejoin="round"
					/>
				</svg>
			</div>

			<div style={{ textAlign: "center" }}>
				<p
					style={{
						fontSize: FONT.MEDIUM,
						fontWeight: 700,
						color: theme.colors.textPrimary,
						margin: "0 0 7px",
					}}
				>
					No energy data yet
				</p>
				<p
					style={{
						fontSize: FONT.SMALL,
						color: theme.colors.textSecondary,
						margin: 0,
						maxWidth: 220,
						lineHeight: 1.65,
					}}
				>
					{message}
				</p>
			</div>
		</div>
	</div>
);

// ─── Suppress recharts focus outlines ────────────────────────────────────────

const chartStyle = `
  .energy-comparison-chart .recharts-wrapper,
  .energy-comparison-chart .recharts-wrapper *,
  .energy-comparison-chart .recharts-wrapper svg,
  .energy-comparison-chart .recharts-wrapper svg * {
    outline: none !important;
    -webkit-tap-highlight-color: transparent;
  }
`;

const EnergyComparisonChart = ({
	data,
	isLoading = false,
	stretch = false,
	title = "Energy Consumption Comparison",
	subtitle = "Location-wise energy usage",
}) => {
	const { theme } = useTheme();
	// Map normalised locations → recharts-ready rows
	const chartData = useMemo(() => {
		if (!Array.isArray(data?.locations)) return [];
		return data.locations.map((loc) => ({
			name: loc.name ?? "Unknown",
			value: loc.energy?.value ?? 0,
			unit: loc.energy?.unit || data?.unit || "Units",
		}));
	}, [data]);
	const hasMultipleLocations = chartData.length > 1;
	const hasLocations = chartData.length > 0;
	const hasData = data?.hasData === true;

	const emptyMessage = !hasLocations
		? "No location hierarchy found. Add locations to start comparing energy usage."
		: "No energy data recorded for these locations yet.";

	return (
		<div
			className={`energy-comparison-chart rounded-2xl p-4 sm:p-5 mb-4`}
			style={{ backgroundColor: theme.colors.card1 }}
			{...elementProps("EnergyComparisonChart_Container")}
		>
			<style>{chartStyle}</style>

			{/* ── Header ── */}
			<div className="mb-3">
				<h3
					className="font-semibold mb-0.5"
					style={{ color: theme.colors.textPrimary, fontSize: FONT.LARGE }}
				>
					{title}
				</h3>
				<p style={{ color: theme.colors.textSecondary, fontSize: FONT.SMALL }}>
					{subtitle}
					{data?.unit ? ` (${data.unit})` : ""}
				</p>
			</div>

			{/* ── Shimmer skeleton ── */}
			{isLoading && (
				<>
					<style>{`
						@keyframes shimmer {
							0%   { background-position: 200% 0; }
							100% { background-position: -200% 0; }
						}
					`}</style>
					<div
						style={{
							height: 220,
							borderRadius: 8,
							background: `linear-gradient(90deg, ${theme.colors.divider1} 25%, ${theme.colors.card1} 50%, ${theme.colors.divider1} 75%)`,
							backgroundSize: "200% 100%",
							animation: "shimmer 1.4s infinite",
						}}
					/>
				</>
			)}
			{/* ── No data / no locations ── */}
			{!isLoading && (!hasLocations || !hasData) && (
				<EmptyState
					theme={theme}
					message={!hasLocations ? "No location hierarchy found." : "No energy data recorded yet."}
				/>
			)}

			{/* ── Single location — show summary card instead of comparison ── */}
			{!isLoading &&
				hasLocations &&
				hasData &&
				!hasMultipleLocations &&
				(() => {
					const loc = chartData[0];
					const fmtVal = loc.value >= 1000 ? `${(loc.value / 1000).toFixed(2)}k` : loc.value;
					return (
						<div style={{ padding: "12px 0" }}>
							<div
								style={{
									display: "flex",
									alignItems: "center",
									justifyContent: "space-between",
									marginBottom: 12,
								}}
							>
								<div>
									<p style={{ fontSize: 11, color: theme.colors.textSecondary, marginBottom: 2 }}>
										Location
									</p>
									<p style={{ fontSize: 16, fontWeight: 700, color: theme.colors.textPrimary }}>
										{loc.name}
									</p>
								</div>
								<div style={{ textAlign: "right" }}>
									<p style={{ fontSize: 11, color: theme.colors.textSecondary, marginBottom: 2 }}>
										Energy consumed
									</p>
									<p
										style={{
											fontSize: 28,
											fontWeight: 900,
											color: "#C8922A",
											letterSpacing: "-1px",
											lineHeight: 1,
										}}
									>
										{fmtVal}
									</p>
									<p style={{ fontSize: 11, color: theme.colors.textSecondary }}>{loc.unit}</p>
								</div>
							</div>
							{/* Single bar visual */}
							<div
								style={{
									height: 10,
									borderRadius: 99,
									backgroundColor: theme.colors.divider1,
									overflow: "hidden",
								}}
							>
								<div
									style={{
										height: "100%",
										width: "100%",
										background: "linear-gradient(90deg,#C8922A,#E8B84B)",
										borderRadius: 99,
									}}
								/>
							</div>
							<p style={{ fontSize: 10, color: theme.colors.textSecondary, marginTop: 6 }}>
								Add more locations to compare energy consumption across your hierarchy.
							</p>
						</div>
					);
				})()}

			{/* ── Multi-location comparison chart ── */}
			{!isLoading && hasLocations && hasData && hasMultipleLocations && (
				<>
					{/* Total energy summary pill */}
					{data?.totalEnergy > 0 && (
						<div
							className="mb-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full"
							style={{
								backgroundColor: "rgba(200,146,42,0.1)",
								fontSize: FONT.SMALL,
								color: "#C8922A",
								fontWeight: 600,
							}}
						>
							Total: {data.totalEnergy} {data.unit ?? "Units"}
						</div>
					)}

					<ResponsiveContainer width="100%" height={200}>
						<BarChart
							data={chartData}
							margin={{ top: 16, right: 8, bottom: 0 }}
							barCategoryGap="50%"
						>
							<CartesianGrid vertical={false} stroke={theme.colors.divider1} />

							<XAxis
								dataKey="name"
								axisLine={false}
								tickLine={false}
								tick={{ fontSize: 10, fill: theme.colors.textSecondary }}
							/>

							<YAxis
								width={32}
								axisLine={false}
								tickLine={false}
								domain={[0, (dataMax) => Math.ceil(dataMax * 1.15) || 10]}
								tick={{ fontSize: 10, fill: theme.colors.textSecondary }}
								tickFormatter={(v) => (v === 0 ? "0" : v)}
							/>

							<Tooltip
								content={<ComparisonTooltip />}
								cursor={{ fill: "rgba(200,146,42,0.08)", stroke: "none" }}
							/>

							<Bar
								dataKey="value"
								radius={[6, 6, 0, 0]}
								fill="#C8922A"
								barSize={50}
								isAnimationActive={false}
							/>
						</BarChart>
					</ResponsiveContainer>

					<p
						className="mt-2 text-right"
						style={{ fontSize: FONT.SMALL, color: theme.colors.textSecondary }}
					>
						{chartData.length} location{chartData.length !== 1 ? "s" : ""}
					</p>
				</>
			)}

			<EnergyInsight locations={data?.locations ?? []} />
		</div>
	);
};

export default EnergyComparisonChart;
