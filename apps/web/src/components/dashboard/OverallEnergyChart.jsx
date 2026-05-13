// components/dashboard/OverallEnergyChart/OverallEnergyChart.jsx

import React from "react";
import { useTheme } from "@innomate/theme";
import { FONT } from "../../config/fontConfig";

import {
	ResponsiveContainer,
	AreaChart,
	Area,
	XAxis,
	YAxis,
	CartesianGrid,
	Tooltip,
} from "recharts";

import { elementProps } from "@packages/shared";

import AreaTooltip from "./OverallEnergyChart/AreaTooltip";
import ChartHeader from "./OverallEnergyChart/ChartHeader";

const overallEnergyData = [
	{
		month: "Jan",
		value: 120,
	},
	{
		month: "Feb",
		value: 140,
	},
	{
		month: "Mar",
		value: 170,
	},
	{
		month: "Apr",
		value: 150,
	},
	{
		month: "May",
		value: 190,
	},
	{
		month: "Jun",
		value: 210,
	},
	{
		month: "Jul",
		value: 180,
	},
];

const OverallEnergyChart = () => {
	const { theme } = useTheme();

	return (
		<div
			className="rounded-2xl p-4 sm:p-5 mb-4"
			style={{
				backgroundColor: theme.colors.card1,
			}}
			{...elementProps("OverallEnergyChart_Container")}
		>
			<ChartHeader />

			<ResponsiveContainer width="100%" height={220}>
				<AreaChart
					data={overallEnergyData}
					margin={{
						top: 16,
						right: 8,
						left: -20,
						bottom: 0,
					}}
				>
					<defs>
						<linearGradient id="energyGrad" x1="0" y1="0" x2="0" y2="1">
							<stop offset="5%" stopColor="#C8922A" stopOpacity={0.3} />

							<stop offset="95%" stopColor="#C8922A" stopOpacity={0.03} />
						</linearGradient>
					</defs>

					<CartesianGrid vertical={false} stroke={theme.colors.divider1} />

					<XAxis
						dataKey="month"
						axisLine={false}
						tickLine={false}
						tick={{
							fontSize: 10,
							fill: theme.colors.textSecondary,
						}}
					/>

					<YAxis
						axisLine={false}
						tickLine={false}
						tick={{
							fontSize: 10,
							fill: theme.colors.textSecondary,
						}}
						tickCount={5}
					/>

					<Tooltip content={<AreaTooltip />} />

					<Area
						type="monotone"
						dataKey="value"
						stroke="#C8922A"
						strokeWidth={2}
						fill="url(#energyGrad)"
						dot={false}
						activeDot={{
							r: 4,
							fill: "#C8922A",
						}}
					/>
				</AreaChart>
			</ResponsiveContainer>
		</div>
	);
};

export default OverallEnergyChart;
