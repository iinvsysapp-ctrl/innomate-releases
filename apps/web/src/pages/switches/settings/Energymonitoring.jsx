import React, { useState } from "react";
import { elementProps } from "@packages/shared";

const DAILY_DATA = [
	{ day: "Mon", kwh: 1.2 },
	{ day: "Tue", kwh: 0.8 },
	{ day: "Wed", kwh: 1.5 },
	{ day: "Thu", kwh: 2.1 },
	{ day: "Fri", kwh: 1.8 },
	{ day: "Sat", kwh: 0.6 },
	{ day: "Sun", kwh: 0.9 },
];

const STATS = [
	{ icon: "⚡", label: "Today", val: "1.8 kWh", sub: "+0.3 from yesterday" },
	{ icon: "📅", label: "This Week", val: "8.9 kWh", sub: "Avg 1.27/day" },
	{ icon: "💰", label: "Est. Cost", val: "₹ 62", sub: "Based on ₹7/unit" },
];

const EnergyMonitoring = ({ switchData, colors, onBack }) => {
	const [period, setPeriod] = useState("Week"); // Day | Week | Month
	const maxKwh = Math.max(...DAILY_DATA.map((d) => d.kwh));

	return (
		<div {...elementProps("EnergyMonitoring_Container")} className="min-h-screen flex flex-col" style={{ background: colors.background }}>
			<Header
				title="Energy Monitoring"
				subtitle="Track power consumption for this switch"
				onBack={onBack}
				colors={colors}
			/>

			<div className="flex-1 px-4 sm:px-6 py-5 flex flex-col gap-5 max-w-lg overflow-y-auto">
				{/* Period toggle */}
				<div className="flex rounded-xl p-1 gap-1" style={{ background: colors.card2 }}>
					{["Day", "Week", "Month"].map((p) => (
						<button
							key={p}
							{...elementProps(`EnergyMonitoring_PeriodButton_${p}`)}
							onClick={() => setPeriod(p)}
							className="flex-1 py-2 rounded-[10px] text-[13px] font-semibold transition-all"
							style={{
								background: period === p ? colors.primaryBrand : "transparent",
								color: period === p ? "#fff" : colors.textSecondary,
								border: "none",
								cursor: "pointer",
							}}
						>
							{p}
						</button>
					))}
				</div>

				{/* Stat cards */}
				<div className="grid grid-cols-3 gap-3">
					{STATS.map((s) => (
						<div
							key={s.label}
							className="rounded-2xl p-3 border flex flex-col gap-1"
							style={{ background: colors.secondary, borderColor: colors.border }}
						>
							<span className="text-xl">{s.icon}</span>
							<p className="text-[10px]" style={{ color: colors.textSecondary }}>
								{s.label}
							</p>
							<p className="text-[15px] font-extrabold" style={{ color: colors.textPrimary }}>
								{s.val}
							</p>
							<p className="text-[9px]" style={{ color: colors.textSecondary }}>
								{s.sub}
							</p>
						</div>
					))}
				</div>

				{/* Bar chart */}
				<div
					className="rounded-2xl p-5 border"
					style={{ background: colors.secondary, borderColor: colors.border }}
				>
					<p className="text-[13px] font-bold mb-4" style={{ color: colors.textPrimary }}>
						Daily Consumption (kWh)
					</p>
					<div className="flex items-end justify-between gap-2 h-28">
						{DAILY_DATA.map((d) => {
							const h = (d.kwh / maxKwh) * 100;
							return (
								<div key={d.day} className="flex-1 flex flex-col items-center gap-1.5">
									<span className="text-[9px] font-bold" style={{ color: colors.primaryBrand }}>
										{d.kwh}
									</span>
									<div
										className="w-full rounded-t-lg"
										style={{
											height: `${h}%`,
											minHeight: 6,
											background: `linear-gradient(180deg, ${colors.primaryBrand}, ${colors.primaryBrand}80)`,
										}}
									/>
									<span className="text-[9px]" style={{ color: colors.textSecondary }}>
										{d.day}
									</span>
								</div>
							);
						})}
					</div>
				</div>

				{/* Live metrics */}
				<div
					className="rounded-2xl p-5 border flex flex-col gap-4"
					style={{ background: colors.secondary, borderColor: colors.border }}
				>
					<p className="text-[13px] font-bold" style={{ color: colors.textPrimary }}>
						Live Readings
					</p>
					<div className="flex flex-col gap-3">
						{[
							{ label: "Voltage", val: "230V", icon: "〜" },
							{ label: "Current", val: "2.4A", icon: "⚡" },
							{ label: "Power", val: "552W", icon: "⏻" },
							{ label: "Power Factor", val: "0.98", icon: "📊" },
						].map((m) => (
							<div key={m.label} className="flex items-center justify-between">
								<div className="flex items-center gap-2">
									<span className="text-base">{m.icon}</span>
									<span className="text-[13px]" style={{ color: colors.textSecondary }}>
										{m.label}
									</span>
								</div>
								<span className="text-[14px] font-bold" style={{ color: colors.textPrimary }}>
									{m.val}
								</span>
							</div>
						))}
					</div>
				</div>

				{/* Export */}
				<button
					{...elementProps("EnergyMonitoring_ExportButton")}
					className="w-full py-3.5 rounded-xl text-sm font-bold border-[1.5px] transition-opacity hover:opacity-80"
					style={{
						borderColor: colors.primaryBrand,
						color: colors.primaryBrand,
						background: colors.primaryLight,
					}}
					onClick={() => {}}
				>
					📥 Export Report
				</button>
			</div>
		</div>
	);
};

export default EnergyMonitoring;

// ── local helpers ─────────────────────────────────────────────────────────────
const Header = ({ title, subtitle, onBack, colors }) => (
	<div
		className="flex items-center gap-3 px-4 sm:px-6 pt-5 pb-4 border-b"
		style={{ borderColor: colors.border }}
	>
		<button
			{...elementProps("Energymonitoring_Back_Button")}
			onClick={onBack}
			className="w-9 h-9 rounded-xl border flex items-center justify-center text-lg hover:opacity-70"
			style={{ borderColor: colors.border, background: colors.card2, color: colors.textPrimary }}
		>
			←
		</button>
		<div>
			<h2 className="text-xl font-extrabold" style={{ color: colors.textPrimary }}>
				{title}
			</h2>
			{subtitle && (
				<p className="text-xs mt-0.5" style={{ color: colors.textSecondary }}>
					{subtitle}
				</p>
			)}
		</div>
	</div>
);
