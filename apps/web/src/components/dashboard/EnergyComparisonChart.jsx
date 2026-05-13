// components/dashboard/EnergyComparisonChart/EnergyComparisonChart.jsx

import React from "react";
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
	Cell,
} from "recharts";

import { elementProps } from "@packages/shared";
import EnergyInsight from "./EnergyComparisonChart/EnergyInsight";

const comparisonData = [
	{ name: "Apartment A", value: 120 },
	{ name: "Apartment B", value: 162 },
];

// ✅ FIX 2: Inline tooltip — avoids the broken import entirely
const ComparisonTooltip = ({ active, payload, label }) => {
	if (!active || !payload?.length) return null;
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
			<p style={{ color: "#C8922A" }}>{payload[0].value} Units</p>
		</div>
	);
};

// ✅ FIX 3: Broadened CSS to cover axis ticks and every focusable SVG element
const chartStyle = `
  .energy-comparison-chart .recharts-wrapper,
  .energy-comparison-chart .recharts-wrapper *,
  .energy-comparison-chart .recharts-wrapper svg,
  .energy-comparison-chart .recharts-wrapper svg * {
    outline: none !important;
    -webkit-tap-highlight-color: transparent;
  }
`;

const EnergyComparisonChart = () => {
	const { theme } = useTheme();
	console.log("primaryBrand:", theme.colors.primaryBrand);
	return (
		<div
			className="energy-comparison-chart rounded-2xl p-4 sm:p-5 mb-4"
			style={{ backgroundColor: theme.colors.card1 }}
			{...elementProps("EnergyComparisonChart_Container")}
		>
			<style>{chartStyle}</style>

			<div className="mb-3">
				<h3
					className="font-semibold mb-0.5"
					style={{
						color: theme.colors.textPrimary,
						fontSize: FONT.LARGE,
					}}
				>
					Energy Consumption Comparison - March
				</h3>

				<p style={{ color: theme.colors.textSecondary, fontSize: FONT.SMALL }}>
					Apartment energy usage comparison (units)
				</p>
			</div>

			<ResponsiveContainer width="100%" height={300}>
				<BarChart
					data={comparisonData}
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
						width={28}
						axisLine={false}
						tickLine={false}
						domain={[0, "dataMax + 20"]}
						tick={{ fontSize: 10, fill: theme.colors.textSecondary }}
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

			<EnergyInsight />
		</div>
	);
};

export default EnergyComparisonChart;
