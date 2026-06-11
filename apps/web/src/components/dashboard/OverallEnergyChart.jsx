// components/dashboard/OverallEnergyChart/OverallEnergyChart.jsx
import React, { useState, useEffect } from "react";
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
	LabelList,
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

	// Ghost area curve — mimics an AreaChart wave
	// viewBox 0 0 400 120, wave stays in upper portion, fill closes to bottom
	const ghostStroke =
		"M0,80 C40,60 80,30 120,45 C160,60 200,20 240,35 C280,50 320,70 360,50 L400,55";
	const ghostFill = `${ghostStroke} L400,120 L0,120 Z`;

	return (
		<div
			className="relative flex flex-col items-center justify-center text-center overflow-hidden"
			style={{ height: 260, padding: "0 24px" }}
		>
			{/* Ghost area chart SVG */}
			<svg
				viewBox="0 0 400 120"
				preserveAspectRatio="none"
				style={{
					position: "absolute",
					inset: 0,
					width: "100%",
					height: "100%",
					pointerEvents: "none",
				}}
				aria-hidden="true"
			>
				<defs>
					<linearGradient id="ghostGrad" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0%" stopColor="#C8922A" stopOpacity={isDark ? 0.13 : 0.1} />
						<stop offset="100%" stopColor="#C8922A" stopOpacity={0} />
					</linearGradient>
				</defs>
				{/* Filled area */}
				<path d={ghostFill} fill="url(#ghostGrad)" />
				{/* Stroke line */}
				<path
					d={ghostStroke}
					fill="none"
					stroke="#C8922A"
					strokeWidth="1.5"
					strokeOpacity={isDark ? 0.18 : 0.14}
					strokeDasharray="5 4"
				/>
				{/* Dot hints on the wave */}
				{[
					[0, 80],
					[120, 45],
					[240, 35],
					[360, 50],
					[400, 55],
				].map(([cx, cy], i) => (
					<circle key={i} cx={cx} cy={cy} r="3" fill="#C8922A" fillOpacity={isDark ? 0.2 : 0.15} />
				))}
			</svg>

			{/* Icon with badge */}
			<div style={{ position: "relative", width: 64, height: 64, marginBottom: 14, zIndex: 1 }}>
				<div
					style={{
						width: 64,
						height: 64,
						borderRadius: "50%",
						background: isDark ? "rgba(200,146,42,0.13)" : "rgba(200,146,42,0.09)",
						border: `1px solid ${isDark ? "rgba(200,146,42,0.28)" : "rgba(200,146,42,0.22)"}`,
						display: "flex",
						alignItems: "center",
						justifyContent: "center",
					}}
				>
					<EnergyIcon height={26} color="#C8922A" />
				</div>
				{/* Pulse ring */}
				<div
					style={{
						position: "absolute",
						inset: -5,
						borderRadius: "50%",
						border: `1px solid ${isDark ? "rgba(200,146,42,0.18)" : "rgba(200,146,42,0.14)"}`,
						pointerEvents: "none",
					}}
				/>
			</div>

			{/* Title */}
			<p
				style={{
					margin: "0 0 5px",
					fontSize: 14,
					fontWeight: 600,
					color: theme.colors.textPrimary,
					letterSpacing: "-0.1px",
					zIndex: 1,
				}}
			>
				No consumption data
			</p>

			{/* Message */}
			<p
				style={{
					margin: "0 0 18px",
					fontSize: 12,
					color: theme.colors.textSecondary,
					maxWidth: 220,
					lineHeight: 1.6,
					zIndex: 1,
				}}
			>
				{message}
			</p>

			{/* Hint pill */}
			{/* <div
				style={{
					display: "inline-flex",
					alignItems: "center",
					gap: 6,
					padding: "6px 14px",
					borderRadius: 999,
					background: isDark ? "rgba(200,146,42,0.10)" : "rgba(200,146,42,0.08)",
					border: `1px solid ${isDark ? "rgba(200,146,42,0.22)" : "rgba(200,146,42,0.18)"}`,
					zIndex: 1,
				}}
			>
				<svg
					width="12"
					height="12"
					viewBox="0 0 24 24"
					fill="none"
					stroke="#C8922A"
					strokeWidth="2.2"
					strokeLinecap="round"
				>
					<rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
					<line x1="16" y1="2" x2="16" y2="6" />
					<line x1="8" y1="2" x2="8" y2="6" />
					<line x1="3" y1="10" x2="21" y2="10" />
				</svg>
				<span
					style={{
						fontSize: 11,
						fontWeight: 500,
						color: isDark ? "rgba(200,146,42,0.85)" : "#92620a",
						letterSpacing: "0.01em",
					}}
				>
					Try adjusting the date range
				</span>
			</div> */}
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

	const [width, setWidth] = useState(typeof window !== "undefined" ? window.innerWidth : 1280);
	useEffect(() => {
		const handler = () => setWidth(window.innerWidth);
		window.addEventListener("resize", handler);
		return () => window.removeEventListener("resize", handler);
	}, []);
	const isMobileOrTablet = width < 1024;

	const series = data?.series ?? [];
	const hasData = data?.hasData;
	const unit = data?.unit ?? "Units";

	const renderBody = () => {
		if (loading && !data) return <ChartSkeleton theme={theme} />;
		if (error && !data) return <ErrorState theme={theme} onRetry={onRetry} />;
		if (!series.length) return <EmptyState theme={theme} />;
		if (!hasData) {
			return <EmptyState theme={theme} message="All readings are 0 for this period." />;
		}

		return (
			<ResponsiveContainer width="100%" height={isMobileOrTablet ? 240 : 220}>
				<AreaChart data={series} margin={{ top: isMobileOrTablet ? 20 : 16, right: 8, left: -30, bottom: 0 }}>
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
					>
						{/* Value labels above dots — tablet/mobile only */}
						{isMobileOrTablet && (
							<LabelList
								dataKey="value"
								position="top"
								formatter={(v) => {
									if (!v || v === 0) return "";
									if (v >= 1000) return `${(v / 1000).toFixed(1)}k`;
									if (v >= 1) return Math.round(v);
									return v.toPrecision(2).replace(/\.?0+$/, "");
								}}
								style={{
									fontSize: 9,
									fontWeight: 700,
									fill: "#C8922A",
								}}
							/>
						)}
					</Area>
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
