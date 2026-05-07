import "./EnergyCharts.css";
import { elementProps } from "@packages/shared";
import {
	BarChart,
	Bar,
	XAxis,
	YAxis,
	CartesianGrid,
	Tooltip,
	Cell,
	ResponsiveContainer,
	PieChart,
	Pie,
} from "recharts";
import DownArrowIcon from "./svg/DownArrow";
import BellIcon from "./svg/BellIcon";
import IncreaseIcon from "./svg/IncreaseIcon";
import DecreaseIcon from "./svg/DecreaseIcon";
import { FONT } from "../../../config/fontConfig";

// ─── Data ─────────────────────────────────────────────────────────────────────

const annualData = [
	{ month: "Apr", value: 300 },
	{ month: "May", value: 350 },
	{ month: "Jun", value: 345.6 },
	{ month: "Jul", value: 320.5 },
	{ month: "Aug", value: 250.5 },
	{ month: "Sep", value: 289 },
	{ month: "Oct", value: 331.3 },
	{ month: "Nov", value: 350.2 },
	{ month: "Dec", value: 292.7 },
	{ month: "Jan", value: 210 },
	{ month: "Feb", value: 250 },
	{ month: "Mar", value: 130 },
];

const comparisonData = [
	{ name: "Apartment A", value: 3988.5 },
	{ name: "Apartment B", value: 4540.8 },
];

const costSavings = [
	{ month: "January 2026", amount: "₹285", trend: "+12.4%", trendUp: true }, // depends on Dec data
	{ month: "February 2026", amount: "₹312", trend: "+9.5%", trendUp: true },
	{ month: "March 2026", amount: "₹45", trend: "-85.6%", trendUp: false },
];

// ─── Custom bar value label ────────────────────────────────────────────────────

function BarTopLabel({ x, y, width, value }) {
	if (!value && value !== 0) return null;
	return (
		<text
			x={x + width / 2}
			y={y - 6}
			textAnchor="middle"
			fill="#888"
			fontSize={10}
			fontWeight={500}
		>
			{value}
		</text>
	);
}

// ─── Annual Energy Chart ───────────────────────────────────────────────────────

function AnnualEnergyChart() {
	const rawMax = Math.max(...annualData.map((d) => d.value));

	return (
		<div className="chart-card">
			<div className="chart-header">
				<div>
					<div className="chart-title" style={{ fontSize: FONT.LARGE }}>
						Annual Energy Consumption
					</div>
					<div className="chart-sub">Device Usage (Units Per Year)</div>
				</div>
				<div className="year-select-wrapper">
					<span className="year-select-label">Year:</span>
					<select {...elementProps("EnergyCharts_Select")} className="year-select">
						<option>2025-2026</option>
						<option>2025-2024</option>
						<option>2024-2023</option>
						<option>2023-2022</option>
					</select>
					<span className="year-select-arrow">
						<DownArrowIcon />
					</span>
				</div>
			</div>

			<div className="chart-scroll-wrapper">
				<div className="chart-scroll-inner">
					<ResponsiveContainer width="100%" height={210}>
						<BarChart
							data={annualData}
							margin={{ top: 24, right: 10, left: 10, bottom: 0 }}
							barCategoryGap="35%"
						>
							<CartesianGrid vertical={false} stroke="#f0ece6" strokeDasharray="" />
							<XAxis
								dataKey="month"
								axisLine={false}
								tickLine={false}
								tick={{ fontSize: 11, fill: "rgba(107, 107, 107, 1)" }}
							/>
							<YAxis
								axisLine={false}
								tickLine={false}
								tick={{ fontSize: 11, fill: "rgba(107, 107, 107, 1)" }}
								tickCount={7}
								width={28}
							/>
							<Tooltip
								cursor={{ fill: "rgba(200,169,110,0.08)" }}
								contentStyle={{
									borderRadius: 8,
									border: "1px solid #f0ece6",
									fontSize: 12,
									boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
								}}
								formatter={(v) => [v, "Units"]}
							/>
							<Bar dataKey="value" radius={[4, 4, 0, 0]} label={<BarTopLabel />}>
								{annualData.map((d, i) => (
									<Cell key={i} fill={d.value >= rawMax * 0.55 ? "#c8a96e" : "#c8a96e"} />
								))}
							</Bar>
						</BarChart>
					</ResponsiveContainer>
				</div>
			</div>
		</div>
	);
}

// ─── Device Status Donut ───────────────────────────────────────────────────────

// function DeviceStatusChart() {
//  const onPct = 82;
//  const radius = 42;
//  const strokeWidth = 16;
//  const circumference = 2 * Math.PI * radius;
//  const onDash = (onPct / 100) * circumference;

//  return (
//   <div className="chart-card">
//    <div className="chart-header">
//     <div>
//      <div className="chart-title">Device Status</div>
//      <div className="chart-sub">Device ON vs Device OFF</div>
//     </div>
//    </div>

//    <div className="donut-container">
//     <svg width="130" height="130" viewBox="0 0 110 110">
//      {/* Red (OFF) base ring */}
//      <circle
//       cx="55"
//       cy="55"
//       r={radius}
//       fill="none"
//       stroke="#ef4444"
//       strokeWidth={strokeWidth}
//      />
//      {/* Green (ON) arc on top */}
//      <circle
//       cx="55"
//       cy="55"
//       r={radius}
//       fill="none"
//       stroke="#22c55e"
//       strokeWidth={strokeWidth}
//       strokeDasharray={`${onDash} ${circumference - onDash}`}
//       strokeDashoffset={circumference * 0.25}
//       strokeLinecap="butt"
//      />
//     </svg>

//     <div className="donut-legend">
//      <div className="legend-item">
//       <span className="legend-dot dot-green" />
//       <span className="legend-text">Device ON</span>
//       <span className="legend-count">
//        18 <span className="legend-pct">(82%)</span>
//       </span>
//      </div>
//      <div className="legend-item">
//       <span className="legend-dot dot-red" />
//       <span className="legend-text">Device OFF</span>
//       <span className="legend-count">
//        4 <span className="legend-pct">(18%)</span>
//       </span>
//      </div>
//     </div>
//    </div>
//   </div>
//  );
// }

function DeviceStatusChart() {
	const data = [
		{ name: "Device ON", value: 210, color: "#22c55e" },
		{ name: "Device OFF", value: 40, color: "#ef4444" },
	];

	return (
		<div className="chart-card">
			<div className="chart-header">
				<div>
					<div className="chart-title">Device Status</div>
					<div className="chart-sub">Device ON vs Device OFF</div>
				</div>
			</div>

			<div className="donut-container">
				<PieChart width={160} height={160}>
					<Pie
						data={data}
						cx={75}
						cy={75}
						innerRadius={48}
						outerRadius={72}
						startAngle={90}
						endAngle={-270}
						dataKey="value"
						strokeWidth={0}
						paddingAngle={3}
					>
						{data.map((entry, i) => (
							<Cell key={i} fill={entry.color} />
						))}
					</Pie>
				</PieChart>

				<div className="donut-legend">
					<div className="legend-item">
						<span className="legend-dot dot-green" />
						<span className="legend-text">Device ON</span>
						<span className="legend-count">
							210 <span className="legend-pct">(84%)</span>
						</span>
					</div>
					<div className="legend-item">
						<span className="legend-dot dot-red" />
						<span className="legend-text">Device OFF</span>
						<span className="legend-count">
							40 <span className="legend-pct">(16%)</span>
						</span>
					</div>
				</div>
			</div>
		</div>
	);
}

// ─── Energy Comparison Chart ───────────────────────────────────────────────────

function EnergyComparisonChart() {
	return (
		<div className="chart-card">
			<div className="chart-header">
				<div>
					<div className="chart-title">Energy Consumption Comparsion</div>
					<div className="chart-sub">Apartment energy usage comparison (units)</div>
				</div>
			</div>

			<ResponsiveContainer width="100%" height={210}>
				<BarChart
					data={comparisonData}
					margin={{ top: 24, right: 30, left: 10, bottom: 0 }}
					barCategoryGap="55%"
				>
					<CartesianGrid vertical={false} stroke="#f0ece6" strokeDasharray="" />
					<XAxis
						dataKey="name"
						axisLine={false}
						tickLine={false}
						tick={{ fontSize: 11, fill: "rgba(107, 107, 107, 1)" }}
					/>
					<YAxis
						axisLine={false}
						tickLine={false}
						tick={{ fontSize: 11, fill: "rgba(107, 107, 107, 1)" }}
						//   ticks={[0, 10, 20, 30, 40, 50]}
						width={28}
					/>
					<Tooltip
						cursor={{ fill: "rgba(200,169,110,0.08)" }}
						contentStyle={{
							borderRadius: 8,
							border: "1px solid #f0ece6",
							fontSize: 12,
							boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
						}}
						formatter={(v) => [v, "Units"]}
					/>
					<Bar dataKey="value" radius={[4, 4, 0, 0]} fill="#c8a96e" label={<BarTopLabel />} />
				</BarChart>
			</ResponsiveContainer>

			<div className="comparison-note">
				<span className="note-bulb">💡</span>
				<span>Apartment B consumed about 13.84% more energy than Apartment A this month.</span>
			</div>
		</div>
	);
}

// ─── Cost Savings ──────────────────────────────────────────────────────────────

function CostSavings() {
	return (
		<div className="chart-card">
			<div className="chart-header">
				<div>
					<div className="chart-title">Cost Savings</div>
					<div className="chart-sub">Monthly overview</div>
				</div>
			</div>

			<div className="insights-banner">
				<span className="insights-bell">
					<BellIcon />
				</span>
			</div>

			<div className="cost-list">
				{costSavings.map((item, i) => (
					<div className="cost-row" key={i}>
						<div className="cost-row-top">
							<span className="cost-month">{item.month}</span>
							<span className={`cost-amount-trend ${item.trendUp ? "up" : "down"}`}>
								{item.trendUp ? <IncreaseIcon /> : <DecreaseIcon />} {item.amount}
							</span>
						</div>
						<div className="cost-row-bottom">
							<span className="cost-vs">vs previous month</span>
							<span className={`cost-badge ${item.trendUp ? "badge-green" : "badge-red"}`}>
								{item.trend}
							</span>
						</div>
					</div>
				))}
			</div>
		</div>
	);
}

// ─── Root ──────────────────────────────────────────────────────────────────────

function EnergyCharts() {
	return (
		<div className="energy-charts">
			<div className="charts-row">
				<AnnualEnergyChart />
				<DeviceStatusChart />
			</div>
			<div className="charts-row">
				<EnergyComparisonChart />
				<CostSavings />
			</div>
		</div>
	);
}

export default EnergyCharts;
