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
			display: "flex",
			flexDirection: "column",
			alignItems: "center",
			justifyContent: "center",
			height: 220,
			gap: 12,
		}}
	>
		<svg
			width="48"
			height="48"
			viewBox="0 0 48 48"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			style={{ opacity: 0.25 }}
		>
			<path
				d="M28 4L10 28H22L20 44L38 20H26L28 4Z"
				stroke={theme.colors.textSecondary}
				strokeWidth="2.5"
				strokeLinecap="round"
				strokeLinejoin="round"
				fill="none"
			/>
		</svg>
		<p
			style={{
				color: theme.colors.textSecondary,
				fontSize: FONT.SMALL,
				textAlign: "center",
				maxWidth: 220,
				lineHeight: 1.5,
				margin: 0,
			}}
		>
			{message}
		</p>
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

// ─── Main Component ───────────────────────────────────────────────────────────

/**
 * Props
 * ─────
 * data       — normalised energyComparison slice from useDashboardData / dashboardDomain:
 *              {
 *                locations   : [{ locationId, name, energy: { value, unit, magnitude }, deviceIds }],
 *                hasData     : boolean,
 *                totalEnergy : number,
 *                unit        : string,
 *              }
 *
 * isLoading  — show shimmer skeleton while the section is fetching
 * title      — optional heading override
 * subtitle   — optional sub-heading override
 */
const EnergyComparisonChart = ({
	data,
	isLoading = false,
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

	const hasLocations = chartData.length > 0;
	const hasData = data?.hasData === true;

	const emptyMessage = !hasLocations
		? "No location hierarchy found. Add locations to start comparing energy usage."
		: "No energy data recorded for these locations yet.";

	return (
		<div
			className="energy-comparison-chart rounded-2xl p-4 sm:p-5 mb-4"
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

			{/* ── Empty state ── */}
			{!isLoading && (!hasLocations || !hasData) && (
				<EmptyState theme={theme} message={emptyMessage} />
			)}

			{/* ── Chart ── */}
			{!isLoading && hasLocations && hasData && (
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

					<ResponsiveContainer width="100%" height={280}>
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
								domain={[0, "dataMax + 20"]}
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
