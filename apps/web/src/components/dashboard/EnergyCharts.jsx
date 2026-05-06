// components/dashboard/EnergyCharts/EnergyCharts.jsx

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
import { FONT } from "../../config/fontConfig";
import theme, { useTheme } from "@innomate/theme";
import { useNavigate } from "react-router-dom";
import { ROUTE_PATHS } from "../../routes/routePaths";
import { elementProps } from "@packages/shared";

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

const pieData = [
	{ name: "Device ON", value: 210, color: "#22c55e" },
	{ name: "Device OFF", value: 40, color: "#ef4444" },
];

// ─── Shared tooltip style ──────────────────────────────────────────────────────

const tooltipWrapStyle = {
	background: "#fff",
	border: "1px solid #f0ece6",
	borderRadius: 8,
	padding: "8px 12px",
	fontSize: 12,
	boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
};

// ─── Custom Tooltips ──────────────────────────────────────────────────────────

const CustomBarTooltip = ({ active, payload, label }) => {
	if (!active || !payload?.length) return null;
	return (
		<div style={tooltipWrapStyle}>
			<p style={{ fontWeight: 600, marginBottom: 2, color: "#1A1A1A" }}>{label}</p>
			<p style={{ color: "#C8922A" }}>
				{payload[0].value} <span style={{ color: "#9CA3AF" }}>Units</span>
			</p>
		</div>
	);
};

const CustomComparisonTooltip = ({ active, payload, label }) => {
	if (!active || !payload?.length) return null;
	return (
		<div style={tooltipWrapStyle}>
			<p style={{ fontWeight: 600, marginBottom: 2, color: "#1A1A1A" }}>{label}</p>
			<p style={{ color: "#C8922A" }}>
				{Number(payload[0].value).toFixed(1)} <span style={{ color: "#9CA3AF" }}>Units</span>
			</p>
		</div>
	);
};

const CustomPieTooltip = ({ active, payload }) => {
	if (!active || !payload?.length) return null;
	const d = payload[0].payload;
	const total = pieData.reduce((s, x) => s + x.value, 0);
	return (
		<div style={tooltipWrapStyle}>
			<p style={{ fontWeight: 600, color: "#1A1A1A", marginBottom: 2 }}>{d.name}</p>
			<p style={{ color: d.color, fontWeight: 600 }}>
				{d.value}{" "}
				<span style={{ color: "#9CA3AF", fontWeight: 400 }}>
					({Math.round((d.value / total) * 100)}%)
				</span>
			</p>
		</div>
	);
};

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

const ChevronRight = () => (
	<svg
		width="13"
		height="13"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2.2"
	>
		<polyline points="9 18 15 12 9 6" />
	</svg>
);

const ArrowUp = () => (
	<svg
		width="10"
		height="10"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2.5"
	>
		<polyline points="18 15 12 9 6 15" />
	</svg>
);

const ArrowDown = () => (
	<svg
		width="10"
		height="10"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2.5"
	>
		<polyline points="6 9 12 15 18 9" />
	</svg>
);

function AnnualEnergyChart() {
	const { theme } = useTheme();

	return (
		<div
			className="rounded-2xl p-4 sm:p-5 flex-1"
			style={{ backgroundColor: theme.colors.card1 }}
			{...elementProps("AnnualEnergyChart_Container")}
		>
			<div className="flex items-center justify-between mb-4">
				<div>
					<h3
						className="font-bold"
						style={{ fontSize: FONT.LARGE, color: theme.colors.textPrimary }}
					>
						Annual Energy Consumption - March
					</h3>
					<p
						className=" mt-0.5"
						style={{ color: theme.colors.textSecondary, fontSize: FONT.SMALL }}
					>
						Device Usage (Units Per Year)
					</p>
				</div>
				<div className="flex items-center gap-1. rounded-[36px] px-2.5 py-1">
					<span
						className={`text-[10px] font-semibold px-2.5 py-1 rounded-full border 
						text-[#C8922A] 
					}`}
						style={{ border: `1px solid ${theme.colors.primaryBrand}` }}
					>
						Coming Soon
					</span>
				</div>
			</div>

			<ResponsiveContainer width="100%" height={280}>
				<BarChart
					data={annualData}
					margin={{ top: 24, right: 10, left: 0, bottom: 0 }}
					barCategoryGap="20%"
				>
					<CartesianGrid vertical={false} stroke={theme.colors.divider1} />
					<XAxis
						dataKey="month"
						axisLine={false}
						tickLine={false}
						tick={{ fontSize: 11, fill: theme.colors.textSecondary }}
					/>
					<YAxis
						axisLine={false}
						tickLine={false}
						tick={{ fontSize: 11, fill: theme.colors.textSecondary }}
						tickCount={6}
						width={32}
					/>
					<Tooltip content={<CustomBarTooltip />} cursor={{ fill: "rgba(200,169,110,0.08)" }} />
					<Bar dataKey="value" radius={[4, 4, 0, 0]} label={<BarTopLabel />}>
						{annualData.map((_, i) => (
							<Cell key={i} fill={theme.colors.primaryBrand} />
						))}
					</Bar>
				</BarChart>
			</ResponsiveContainer>
		</div>
	);
}

// ─── Device Status Donut ───────────────────────────────────────────────────────

function DeviceStatusChart() {
	const { theme } = useTheme();

	return (
		<div
			className="rounded-2xl relative p-4 h-full sm:p-5 flex-1"
			style={{ backgroundColor: theme.colors.card1 }}
			{...elementProps("DeviceStatusChart_Container")}
		>
			<h3
				className="font-bold   mb-0.5"
				style={{ color: theme.colors.textPrimary, fontSize: FONT.LARGE }}
			>
				Appliances Status
				<span
					className={`text-[10px] absolute right-5 font-semibold px-2.5 py-1 rounded-full border 
						text-[#C8922A] 
					}`}
					style={{ border: `1px solid ${theme.colors.primaryBrand}` }}
				>
					Coming Soon
				</span>
			</h3>
			<p
				className="text-[11px] mb-3"
				style={{ color: theme.colors.textSecondary, fontSize: FONT.SMALL }}
			>
				Appliances ON vs Appliances OFF
			</p>

			<div className="flex sm:flex-col items-center sm:items-center gap-4 sm:gap-0 h-full">
				<PieChart width={160} height={230}>
					<Pie
						data={pieData}
						cx={75}
						cy={100}
						innerRadius={48}
						outerRadius={68}
						startAngle={90}
						endAngle={-270}
						dataKey="value"
						strokeWidth={0}
						paddingAngle={2}
					>
						{pieData.map((entry, i) => (
							<Cell key={i} fill={entry.color} />
						))}
					</Pie>
					<Tooltip content={<CustomPieTooltip />} />
				</PieChart>

				<div className="space-y-2 w-full mt-1" style={{ color: theme.colors.textPrimary }}>
					<div className="flex items-center justify-between">
						<div className="flex items-center gap-1.5">
							<span className="w-2.5 h-2.5 rounded-full bg-[#22c55e]" />
							<span className="text-[11px] font-semibold">Appliances ON</span>
						</div>
						<span className="text-[11px] font-semibold ">
							210 <span className="font-normal">(84%)</span>
						</span>
					</div>
					<div className="flex items-center justify-between">
						<div className="flex items-center gap-1.5">
							<span className="w-2.5 h-2.5 rounded-full bg-[#ef4444]" />
							<span className="text-[11px] font-semibold">Appliances OFF</span>
						</div>
						<span className="text-[11px] font-semibold">
							40 <span className="font-normal">(16%)</span>
						</span>
					</div>
				</div>
			</div>
		</div>
	);
}

// ─── Energy Comparison Chart ───────────────────────────────────────────────────

function EnergyComparisonChart() {
	const { theme } = useTheme();

	return (
		<div
			className="rounded-2xl relative p-4 sm:p-5 flex-1"
			style={{ backgroundColor: theme.colors.card1 }}
			{...elementProps("EnergyComparisonChart_Container")}
		>
			<h3
				className=" font-semibold mb-0.5"
				style={{ color: theme.colors.textPrimary, fontSize: FONT.LARGE }}
			>
				Energy Consumption Comparison
				<span
					className={`text-[10px] absolute right-5 font-semibold px-2.5 py-1 rounded-full border 
						text-[#C8922A] 
					}`}
					style={{ border: `1px solid ${theme.colors.primaryBrand}` }}
				>
					Coming Soon
				</span>
			</h3>
			<p className="mb-4" style={{ color: theme.colors.textSecondary, fontSize: FONT.SMALL }}>
				Apartment energy usage comparison (units)
			</p>

			<ResponsiveContainer width="100%" height={300}>
				<BarChart
					data={comparisonData}
					margin={{ top: 24, right: 30, left: 0, bottom: 0 }}
					barCategoryGap="55%"
				>
					<CartesianGrid vertical={false} stroke={theme.colors.divider1} />
					<XAxis
						dataKey="name"
						axisLine={false}
						tickLine={false}
						tick={{ fontSize: 11, fill: theme.colors.textSecondary }}
					/>
					<YAxis
						axisLine={false}
						tickLine={false}
						tick={{ fontSize: 11, fill: theme.colors.textSecondary }}
						width={40}
					/>
					<Tooltip
						content={<CustomComparisonTooltip />}
						cursor={{ fill: "rgba(200,169,110,0.08)" }}
					/>
					<Bar
						dataKey="value"
						radius={[4, 4, 0, 0]}
						fill={theme.colors.primaryBrand}
						label={<BarTopLabel />}
					/>
				</BarChart>
			</ResponsiveContainer>

			<div className="flex items-start gap-2 bg-[#FFFBF0] border border-[#FDE68A] rounded-lg px-3 py-2 mt-2">
				<span className="text-sm flex-shrink-0">💡</span>
				<span className="text-[11px] leading-relaxed">
					Apartment B consumed about 13.84% more energy than Apartment A this month.
				</span>
			</div>
		</div>
	);
}

const costSavings = [
	{
		month: "March 2024",
		amount: "₹45,600",
		label: "Saved",
		trend: "+12.5%",
		trendUp: true,
		vs: "vs February 2024",
	},
	{
		month: "February 2024",
		amount: "₹38,200",
		label: "Overspent",
		trend: "-12.5%",
		trendUp: false,
		vs: "vs January 2024",
	},
	{
		month: "January 2024",
		amount: "₹45,600",
		label: "Saved",
		trend: "+12.5%",
		trendUp: true,
		vs: "vs December 2024",
	},
];

const TrendArrowUp = () => (
	<svg
		width="18"
		height="18"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2.5"
		strokeLinecap="round"
		strokeLinejoin="round"
	>
		<polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
		<polyline points="17 6 23 6 23 12" />
	</svg>
);

const TrendArrowDown = () => (
	<svg
		width="18"
		height="18"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2.5"
		strokeLinecap="round"
		strokeLinejoin="round"
	>
		<polyline points="23 18 13.5 8.5 8.5 13.5 1 6" />
		<polyline points="17 18 23 18 23 12" />
	</svg>
);

function CostSavings() {
	const { theme } = useTheme();
	const navigate = useNavigate();

	return (
		<div
			className="rounded-2xl relative p-4 sm:p-5 flex-1"
			style={{ backgroundColor: theme.colors.card1 }}
			{...elementProps("CostSavings_Container")}
		>
			{/* Header */}
			<div className="flex items-center justify-between mb-4">
				<div>
					<h3
						className="font-bold"
						style={{ fontSize: FONT.LARGE, color: theme.colors.textPrimary }}
					>
						Cost Savings
						<span
							className={`text-[10px] absolute right-5  font-semibold px-2.5 py-1 rounded-full border 
						text-[#C8922A] 
					}`}
							style={{ border: `1px solid ${theme.colors.primaryBrand}` }}
						>
							Coming Soon
						</span>
					</h3>
					<p className="mt-0.5" style={{ fontSize: FONT.SMALL, color: theme.colors.textSecondary }}>
						Monthly overview
					</p>
				</div>
				<button
					style={{ color: theme.colors.primaryBrand }}
					onClick={() => {
						navigate(ROUTE_PATHS.COST_SAVINGS);
					}}
					className="flex items-center gap-1 text-[12px] font-medium cursor-pointer hover:opacity-80"
					{...elementProps("CostSavings_ViewMoreButton")}
				>
					View More <ChevronRight />
				</button>
			</div>

			{/* Cards */}
			<div className="space-y-3">
				{costSavings.map((item, i) => (
					<div
						key={i}
						className={`rounded-2xl px-4 py-3 `}
						style={{
							backgroundColor: item.trendUp ? theme.colors.greenLight : theme.colors.redSubtleBg,
						}}
					>
						{/* Month label + trend badge row */}
						<div className="flex items-center justify-between mb-1">
							<span
								className={`text-[11px] font-bold tracking-widest uppercase`}
								style={{
									color: item.trendUp ? theme.colors.green : theme.colors.red,
								}}
							>
								{item.month}
							</span>
							<div className="flex flex-col items-end gap-0.5">
								<div className="flex items-center gap-1.5">
									<span className={item.trendUp ? "text-[#16A34A]" : "text-[#DC2626]"}>
										{item.trendUp ? <TrendArrowUp /> : <TrendArrowDown />}
									</span>
									<span
										className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
											item.trendUp ? " text-[#16A34A]" : "text-[#DC2626]"
										}`}
										style={{
											backgroundColor: item.trendUp ? theme.colors.greenHierarchy1 : theme.colors.redFade,
										}}
									>
										{item.trend}
									</span>
								</div>
								<span className="text-[10px] text-[#9CA3AF]">{item.vs}</span>
							</div>
						</div>

						{/* Amount + label */}
						<div className="flex items-baseline gap-2">
							<span
								className={`text-[22px] sm:text-[26px] font-bold ${
									item.trendUp ? "text-[#16A34A]" : "text-[#DC2626]"
								}`}
							>
								{item.amount}
							</span>
							<span
								className={`text-[13px] font-medium ${
									item.trendUp ? "text-[#16A34A]" : "text-[#DC2626]"
								}`}
							>
								{item.label}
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
		<div className="space-y-4 mb-5" {...elementProps("EnergyCharts_Container")}>
			{/* Row 1: Annual bar + Device donut — stack on mobile */}
			<div className="flex flex-col sm:flex-row gap-4">
				<div className="flex-[2]">
					<AnnualEnergyChart />
				</div>
				<div className="flex-1">
					<DeviceStatusChart />
				</div>
			</div>
			{/* Row 2: Comparison bar + Cost savings — stack on mobile */}
			<div className="flex flex-col sm:flex-row gap-4">
				<div className="flex-[2]">
					<EnergyComparisonChart />
				</div>
				<div className="flex-1">
					<CostSavings />
				</div>
			</div>
		</div>
	);
}

export default EnergyCharts;
