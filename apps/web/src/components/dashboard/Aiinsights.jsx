// components/dashboard/AIInsights/AIInsights.jsx

import { useTheme } from "@innomate/theme";
import { AiEfficiencyicon, AiForeCastIcon, HighPowerInsight, elementProps } from "@packages/shared";
import { color } from "framer-motion";

const ComingSoon = ({ yellow = false }) => (
	<span
		className={`text-[10px] font-semibold px-2.5 py-1 rounded-full border ${
			yellow ? "border-[#C8922A] text-[#C8922A] " : "border-[#D1D5DB] text-[#6B7280] "
		}`}
	>
		Coming Soon
	</span>
);

const ForecastLine = () => (
	<svg width="96" height="36" viewBox="0 0 96 36">
		<polyline
			points="0,32 12,24 24,18 36,22 50,10 64,15 80,6 96,3"
			fill="none"
			stroke="#3B82F6"
			strokeWidth="1.8"
			strokeLinecap="round"
			strokeLinejoin="round"
			strokeDasharray="5 3"
		/>
		{[0, 12, 24, 36, 50, 64, 80, 96].map((x, i) => {
			const ys = [32, 24, 18, 22, 10, 15, 6, 3];
			return <circle key={i} cx={x} cy={ys[i]} r="2" fill="#3B82F6" />;
		})}
	</svg>
);

const GaugeArc = () => (
	<svg width="72" height="44" viewBox="0 0 72 44">
		<path
			d="M8 40 A28 28 0 0 1 64 40"
			fill="none"
			stroke="#E5E7EB"
			strokeWidth="7"
			strokeLinecap="round"
		/>
		<path
			d="M8 40 A28 28 0 0 1 36 12"
			fill="none"
			stroke="#22C55E"
			strokeWidth="7"
			strokeLinecap="round"
		/>
	</svg>
);

const FireIcon = () => (
	<svg
		width="20"
		height="20"
		viewBox="0 0 24 24"
		fill="none"
		stroke="#EA580C"
		strokeWidth="1.8"
	>
		<path d="M12 2c0 0-4 4-4 9a4 4 0 004 4 4 4 0 004-4c0-5-4-9-4-9z" />
		<path
			d="M12 15c0 0-2-2-2-4a2 2 0 012-2 2 2 0 012 2c0 2-2 4-2 4z"
			fill="#EA580C"
			fillOpacity="0.3"
		/>
	</svg>
);

const EfficiencyIcon = () => (
	<svg
		width="20"
		height="20"
		viewBox="0 0 24 24"
		fill="none"
		stroke="#22C55E"
		strokeWidth="1.8"
	>
		<circle cx="12" cy="12" r="10" />
		<path
			d="M12 6l2 4h4l-3.3 2.4 1.3 4-4-2.7-4 2.7 1.3-4L6 10h4z"
			fill="#22C55E"
			fillOpacity="0.25"
		/>
	</svg>
);

// ── High Power Insights ───────────────────────────────────────────────────────
const HighPowerInsights = () => {
	const { theme } = useTheme();

	return (
		<div
			className="rounded-2xl p-4 sm:p-5  mb-4"
			style={{ backgroundColor: theme.colors.card1 }}
			{...elementProps("HighPowerInsights_Container")}
		>
			<div className="flex items-start justify-between mb-4">
				<div className="flex items-center gap-3 flex-1 min-w-0">
					<div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0">
						<HighPowerInsight />
					</div>
					<div className="min-w-0">
						<h3
							className="text-[13px] sm:text-[14px] font-bold leading-tight"
							style={{ color: theme.colors.textPrimary }}
						>
							High Power Consuming AC Insights
						</h3>
						<span className="inline-block text-[10px] font-medium  text-[#F59E0B] px-2 py-0.5 rounded-full mt-1">
							AI-powered energy insights
						</span>
					</div>
				</div>
				<div className="flex-shrink-0 ml-2">
					<ComingSoon yellow />
				</div>
			</div>

			<div
				className="space-y-0 mb-4 rounded-[20px]"
				style={{ backgroundColor: theme.colors.activeCard, border: `1px solid #F59E0B26` }}
			>
				{[
					{
						icon: "📍",
						label: "Location",
						value: "Building A – Floor 3",
						valueClass: "font-semibold",
						color: "textPrimary",
					},
					{
						icon: "❄️",
						label: "Device",
						value: "AC Unit #AC-203",
						valueClass: "font-semibold",
						color: "textPrimary",
					},
					{
						icon: "⚡",
						label: "Power Consumption",
						value: "Higher than normal",
						valueClass: "font-semibold",
						color: "red",
					},
				].map((row, i, arr) => (
					<div
						key={i}
						className={`flex items-center justify-between px-4 py-2.5 ${i < arr.length - 1 ? "border-b border-[#F59E0B26]" : ""}`}
					>
						<div className="flex items-center gap-2">
							<span className="text-[13px]">{row.icon}</span>
							<span className="text-[12px]" style={{ color: theme.colors.textSecondary }}>
								{row.label}
							</span>
						</div>
						<span
							className={`text-[12px] ${row.valueClass}`}
							style={{ color: theme.colors[row.color] }}
						>
							{row.value}
						</span>
					</div>
				))}
			</div>

			<p className="text-[11px] leading-relaxed" style={{ color: theme.colors.textSecondary }}>
				AI will automatically detect AC units with abnormal energy consumption and provide
				optimisation insights once sufficient data is collected.
			</p>
		</div>
	);
};
// ── AI Usage Forecast ─────────────────────────────────────────────────────────
const AIForecast = () => {
	const { theme } = useTheme();

	return (
		<div className="rounded-2xl p-4 sm:p-5 mb-4" style={{ backgroundColor: theme.colors.card1 }} {...elementProps("AIForecast_Container")}>
			<div className="flex items-start gap-3 sm:gap-4">
				<div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5">
					<AiForeCastIcon />
				</div>
				<div className="flex-1 min-w-0">
					<div className="flex items-center gap-2 mb-1.5 flex-wrap">
						<h3
							className="text-[13px] sm:text-[14px] font-semibold"
							style={{ color: theme.colors.textPrimary }}
						>
							AI Usage Forecast
						</h3>
						<ComingSoon />
					</div>
					<p className="text-[11px] leading-relaxed" style={{ color: theme.colors.textSecondary }}>
						Predict upcoming device activity and energy demand using AI-powered analytics and
						historical performance data.
					</p>
				</div>
				{/* Hide preview on very small screens */}
				<div className="hidden xs:flex flex-shrink-0 text-center flex-col items-center">
					<ForecastLine />
					<p className="text-[10px] text-[#9CA3AF] mt-1">Forecast preview</p>
				</div>
			</div>
		</div>
	);
};

// ── AI Efficiency Score ───────────────────────────────────────────────────────
const AIEfficiencyScore = () => {
	const { theme } = useTheme();

	return (
		<div className="rounded-2xl p-4 sm:p-5" style={{ backgroundColor: theme.colors.card1 }} {...elementProps("AIEfficiencyScore_Container")}>
			<div className="flex items-start gap-3 sm:gap-4">
				<div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5">
					<AiEfficiencyicon />
				</div>
				<div className="flex-1 min-w-0">
					<div className="flex items-center gap-2 mb-1.5 flex-wrap">
						<h3
							className="text-[13px] sm:text-[14px] font-semibold"
							style={{ color: theme.colors.textPrimary }}
						>
							AI Efficiency Score
						</h3>
						<ComingSoon />
					</div>
					<p
						className="text-[11px]  leading-relaxed mb-2"
						style={{ color: theme.colors.textSecondary }}
					>
						Measure how efficiently your devices are operating using AI-driven analysis of energy
						usage, runtime behaviour, and performance patterns.
					</p>
					<p className="text-[11px] leading-relaxed" style={{ color: theme.colors.textSecondary }}>
						Efficiency scoring insights will be available as the AI engine learns from your system
						data.
					</p>
				</div>
				<div className="hidden xs:flex flex-shrink-0 text-center flex-col items-center">
					<GaugeArc />
					<p className="text-[10px] text-[#9CA3AF] mt-1">Score pending</p>
				</div>
			</div>
		</div>
	);
};
// ── Export ────────────────────────────────────────────────────────────────────
const AIInsights = () => (
	<div className="mb-5" {...elementProps("AIInsights_Container")}>
		<HighPowerInsights />
		<AIForecast />
		<AIEfficiencyScore />
	</div>
);

export default AIInsights;
