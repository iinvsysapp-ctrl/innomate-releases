// components/dashboard/DashboardSections/DashboardSections.jsx

import {
	AreaChart,
	Area,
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
import { useTheme } from "@innomate/theme";
import { FONT } from "../../config/fontConfig";
import { TimerIcon, WaveIcon, WarningIcon, elementProps } from "@packages/shared";
import { useNavigate } from "react-router-dom";
import { ROUTE_PATHS } from "../../routes/routePaths";
import RecentAlerts from "./RecentAlerts";
import CostSavings from "./CostSavings";
import VoltageMonitoring from "./VoltageMonitoring";
import { useState } from "react";
import DeviceHealth from "./DeviceHealth";
import OverallEnergyChart from "./OverallEnergyChart";
import DeviceMonitoring from "./DeviceMonitoring";
import EnergyComparisonChart from "./EnergyComparisonChart";

// ─── Icons ────────────────────────────────────────────────────────────────────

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

const ClockIcon = ({ color = "#9CA3AF" }) => (
	<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
		<circle cx="12" cy="12" r="10" />
		<polyline points="12 6 12 12 16 14" />
	</svg>
);

// ─── Shared tooltip style ─────────────────────────────────────────────────────

const tooltipWrapStyle = {
	background: "#fff",
	border: "1px solid #f0ece6",
	borderRadius: 8,
	padding: "8px 12px",
	fontSize: 12,
	boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
};

// ─── Data ─────────────────────────────────────────────────────────────────────

const overallEnergyData = [
	{ month: "Jan", value: 480 },
	{ month: "Feb", value: 430 },
	{ month: "Mar", value: 390 },
	{ month: "Apr", value: 300 },
	{ month: "May", value: 350 },
	{ month: "Jun", value: 345 },
	{ month: "Jul", value: 320 },
	{ month: "Aug", value: 250 },
	{ month: "Sep", value: 289 },
	{ month: "Oct", value: 331 },
	{ month: "Nov", value: 350 },
	{ month: "Dec", value: 292 },
];

const pieData = [
	{ name: "Appliances ON", value: 18, color: "#22c55e" },
	{ name: "Appliances OFF", value: 4, color: "#ef4444" },
];

const devices = [
	{
		id: "AC",
		name: "Server Unit",
		location: "Apartment 3 > Floor 5 > Home 1",
		status: "ON",
		energy: "120KWh",
		runtime: "168h 12m",
		overtimeWarn: true,
	},
	{
		id: "TV",
		name: "Office Unit",
		location: "Apartment 3 > Floor 2 > Home 1",
		status: "ON",
		energy: "70KWh",
		runtime: "80h 12m",
	},
	{
		id: "light",
		name: "Office Unit",
		location: "Apartment 3 > Floor 2 > Home 1",
		status: "ON",
		energy: "70KWh",
		runtime: "80h 12m",
	},
];

// ─── Tooltips ─────────────────────────────────────────────────────────────────

const AreaTooltip = ({ active, payload, label }) => {
	if (!active || !payload?.length) return null;
	return (
		<div style={tooltipWrapStyle}>
			<p style={{ fontWeight: 600, marginBottom: 2, color: "#1A1A1A" }}>Month: {label}</p>
			<p style={{ color: "#C8922A" }}>Energy consume: {payload[0].value}kWh</p>
		</div>
	);
};

const ComparisonTooltip = ({ active, payload, label }) => {
	if (!active || !payload?.length) return null;
	return (
		<div style={tooltipWrapStyle}>
			<p style={{ fontWeight: 600, marginBottom: 2, color: "#1A1A1A" }}>{label}</p>
			<p style={{ color: "#C8922A" }}>{payload[0].value} Units</p>
		</div>
	);
};

const PieTooltip = ({ active, payload }) => {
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

// ─── Appliances Status ────────────────────────────────────────────────────────

function AppliancesStatus() {
	const { theme } = useTheme();
	const total = pieData.reduce((s, x) => s + x.value, 0);
	return (
		<div
			className="rounded-2xl p-4 sm:p-5 mb-4"
			style={{ backgroundColor: theme.colors.card1 }}
			{...elementProps("AppliancesStatus_Container")}
		>
			<h3
				className="font-bold mb-0.5"
				style={{ color: theme.colors.textPrimary, fontSize: FONT.LARGE }}
			>
				Appliances Status
			</h3>
			<p className="mb-2" style={{ color: theme.colors.textSecondary, fontSize: FONT.SMALL }}>
				Appliances ON vs Appliances OFF
			</p>
			<div className="flex flex-row items-center gap-4">
				<PieChart width={130} height={130}>
					<Pie
						data={pieData}
						cx={60}
						cy={60}
						innerRadius={38}
						outerRadius={54}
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
					<Tooltip content={<PieTooltip />} />
				</PieChart>
				<div className="flex-1 space-y-2">
					{pieData.map((item) => (
						<div key={item.name} className="flex items-center justify-between">
							<div className="flex items-center gap-1.5">
								<span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
								<span
									className="text-[11px] font-semibold"
									style={{ color: theme.colors.textPrimary }}
								>
									{item.name}
								</span>
							</div>
							<span className="text-[11px] font-semibold" style={{ color: theme.colors.textPrimary }}>
								{item.value}{" "}
								<span className="font-normal" style={{ color: theme.colors.textSecondary }}>
									({Math.round((item.value / total) * 100)}%)
								</span>
							</span>
						</div>
					))}
				</div>
			</div>
		</div>
	);
}

// ─── Root ─────────────────────────────────────────────────────────────────────

const DashboardSections = ({
	data,
	loading,
	onAcknowledge,
	acknowledging,
	acknowledgedIds,
}) => {
	return (
		<div
			className="flex flex-col lg:flex-row lg:items-stretch gap-4"
			{...elementProps("DashboardSections_Container")}
		>
			{/* ── LEFT COLUMN ── */}
			<div className="flex-[1.6] min-w-0 flex flex-col">
				<RecentAlerts
					alertsData={data?.alerts}
					onAcknowledge={onAcknowledge}
					acknowledging={acknowledging}
					acknowledgedIds={acknowledgedIds}
					loading={loading}
				/>
				<OverallEnergyChart data={data?.energy} loading={loading} />
				<VoltageMonitoring data={data?.powerChart} loading={loading} />
				<DeviceMonitoring stretch data={data?.deviceMonitoring} loading={loading} />
			</div>

			{/* ── RIGHT SIDEBAR ── */}
			<div className="flex-1 min-w-0 lg:max-w-100 flex flex-col">
				<div className="flex flex-col cost-energy-row">
					<div className="flex-1 min-w-0">
						<CostSavings data={data?.costSavings} loading={loading} />
					</div>
					<div className="flex-1 min-w-0">
						<EnergyComparisonChart data={data?.energyComparison} isLoading={loading} />
					</div>
				</div>
				<DeviceHealth data={data} stretch loading={loading} />
			</div>
		</div>
	);
};

export default DashboardSections;
