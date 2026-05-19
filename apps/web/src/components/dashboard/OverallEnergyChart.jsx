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
import { elementProps, EnergyIcon } from "@packages/shared";
import AreaTooltip from "./OverallEnergyChart/AreaTooltip";
import ChartHeader from "./OverallEnergyChart/ChartHeader";

// ─── Loading skeleton ──────────────────────────────────────────────────────
const ChartSkeleton = ({ theme }) => (
	<div
		className="flex items-end gap-1.5 px-2"
		style={{ height: 220, animation: "energyPulse 1.4s ease-in-out infinite" }}
	>
		<style>{`
			@keyframes energyPulse {
				0%, 100% { opacity: 0.5; }
				50% { opacity: 1; }
			}
		`}</style>
		{Array.from({ length: 18 }).map((_, i) => {
			const h = 30 + Math.sin(i * 0.6) * 50 + 30;
			return (
				<div
					key={i}
					style={{
						flex: 1,
						height: `${h}%`,
						background: theme.colors.cardPassive,
						borderRadius: "4px 4px 0 0",
					}}
				/>
			);
		})}
	</div>
);

// ─── Empty state ───────────────────────────────────────────────────────────
const EmptyState = ({ theme, message = "No energy consumption recorded for this period" }) => {
	const isDark = theme.mode === "dark";
	return (
		<div
			className="flex flex-col items-center justify-center text-center"
			style={{ height: 220, padding: "0 24px" }}
		>
			<div
				className="rounded-2xl flex items-center justify-center mb-3"
				style={{
					width: 56,
					height: 56,
					background: isDark ? "rgba(201,146,42,0.12)" : "rgba(201,146,42,0.1)",
					border: `1px dashed ${isDark ? "rgba(201,146,42,0.3)" : "rgba(201,146,42,0.4)"}`,
				}}
			>
				<EnergyIcon height={24} color="#C8922A" />
			</div>
			<p
				className="font-semibold"
				style={{ fontSize: 14, color: theme.colors.textPrimary, marginBottom: 4 }}
			>
				No data to show
			</p>
			<p
				className="font-medium"
				style={{
					fontSize: 12,
					color: theme.colors.textSecondary,
					maxWidth: 260,
					lineHeight: 1.5,
				}}
			>
				{message}
			</p>
		</div>
	);
};

// ─── Error state ───────────────────────────────────────────────────────────
const ErrorState = ({ theme, onRetry }) => (
	<div
		className="flex flex-col items-center justify-center text-center"
		style={{ height: 220, padding: "0 24px" }}
	>
		<p
			className="font-semibold"
			style={{ fontSize: 14, color: theme.colors.red, marginBottom: 4 }}
		>
			Couldn't load energy data
		</p>
		<p
			className="font-medium"
			style={{ fontSize: 12, color: theme.colors.textSecondary, marginBottom: 10 }}
		>
			Check your connection and try again
		</p>
		{onRetry && (
			<button
				onClick={onRetry}
				className="rounded-full font-semibold"
				style={{
					fontSize: 11,
					padding: "5px 14px",
					background: theme.colors.primaryBrand,
					color: "#fff",
					border: "none",
					cursor: "pointer",
				}}
			>
				Retry
			</button>
		)}
	</div>
);

// ─── Main component ────────────────────────────────────────────────────────
const OverallEnergyChart = ({ data, loading, error, onRetry }) => {
	const { theme } = useTheme();

	const series = data?.series ?? [];
	const hasData = data?.hasData;
	const unit = data?.unit ?? "Units";

	const renderBody = () => {
		if (loading && !data) return <ChartSkeleton theme={theme} />;
		if (error && !data) return <ErrorState theme={theme} onRetry={onRetry} />;
		if (!series.length) return <EmptyState theme={theme} />;
		if (!hasData) {
			return (
				<EmptyState
					theme={theme}
					message="All readings are 0 for this period. Try another date range."
				/>
			);
		}

		return (
			<ResponsiveContainer width="100%" height={220}>
				<AreaChart data={series} margin={{ top: 16, right: 8, left: -20, bottom: 0 }}>
					<defs>
						<linearGradient id="energyGrad" x1="0" y1="0" x2="0" y2="1">
							<stop offset="5%" stopColor="#C8922A" stopOpacity={0.3} />
							<stop offset="95%" stopColor="#C8922A" stopOpacity={0.03} />
						</linearGradient>
					</defs>

					<CartesianGrid vertical={false} stroke={theme.colors.divider1} />

					<XAxis
						dataKey="label"
						axisLine={false}
						tickLine={false}
						tick={{ fontSize: 10, fill: theme.colors.textSecondary }}
						interval={0}
						minTickGap={20}
					/>

					<YAxis
						axisLine={false}
						tickLine={false}
						tick={{ fontSize: 10, fill: theme.colors.textSecondary }}
						tickCount={5}
						tickFormatter={(v) => (v >= 1000 ? `${(v / 1000).toFixed(1)}k` : v)}
					/>

					<Tooltip content={<AreaTooltip unit={unit} />} />

					<Area
						type="monotone"
						dataKey="value"
						stroke="#C8922A"
						strokeWidth={2}
						fill="url(#energyGrad)"
						dot={{ r: 3, fill: "#C8922A", strokeWidth: 0 }}
						activeDot={{ r: 4, fill: "#C8922A" }}
					/>
				</AreaChart>
			</ResponsiveContainer>
		);
	};

	return (
		<div
			className="rounded-2xl p-4 sm:p-5 mb-4"
			style={{ backgroundColor: theme.colors.card1 }}
			{...elementProps("OverallEnergyChart_Container")}
		>
			<ChartHeader
				total={data?.total}
				monthlyAvg={data?.monthlyAvg}
				peak={data?.peak}
				unit={unit}
			/>
			{renderBody()}
		</div>
	);
};

export default OverallEnergyChart;
