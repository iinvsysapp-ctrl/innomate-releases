// components/dashboard/DashboardOverview/DashboardOverview.jsx

import { ConnectivityIcon, CostIcon, EnergyIcon, PowerOffIcon, PowerOnIcon, RefreshIcon, TotalDeviceIcon, useTheme, elementProps } from "@packages/shared";
import { FONT } from "../../config/fontConfig";

const ArrowUp = () => (
	<svg
		width="11"
		height="11"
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
		width="11"
		height="11"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2.5"
	>
		<polyline points="6 9 12 15 18 9" />
	</svg>
);

const cards = [
	{
		icon: <TotalDeviceIcon height={30} />,
		iconBg: "primaryActive",
		label: "Total Devices",
		value: "248",
		sub: "Across all locations",
		badge: null,
	},
	{
		icon: <PowerOnIcon height={25} />,
		iconBg: "greenHierarchy1",
		label: "Powered ON Appliances",
		value: "186",
		sub: "Currently running",
		badge: { text: "4.2%", color: "green", bg: "greenHierarchy1", up: true },
	},
	{
		icon: <PowerOffIcon height={25} />,
		iconBg: "redSubtleBg",
		label: "Powered OFF Appliances",
		value: "62",
		sub: "Not currently running",
		badge: { text: "2%", color: "red", bg: "redSubtleBg", up: false },
	},
	{
		icon: <ConnectivityIcon height={23} />,
		iconBg: "greenHierarchy1",
		label: "Connectivity",
		value: "234",
		valueSuffix: " Devices",
		sub: "Connected devices",
		badge: { text: "94.2%", color: "green", bg: "greenHierarchy1", up: true },
	},
	{
		icon: <EnergyIcon height={25} />,
		iconBg: "primaryActive",
		label: "Energy Consumed",
		value: "240kWh",
		sub: "Increased from last month",
		badge: { text: "8.4%", color: "green", bg: "greenHierarchy1", up: true },
	},
	{
		icon: <CostIcon height={23} />,
		iconBg: "greenHierarchy1",
		label: "Energy Cost",
		value: "₹8,340",
		sub: "From last month spend",
		badge: { text: "5.2%", color: "green", bg: "greenHierarchy1", up: true },
	},
];

const StatCard = ({ card }) => {
	const { theme } = useTheme();

	return (
		<div
			className="rounded-2xl p-5 hover:shadow-sm transition-shadow"
			style={{ backgroundColor: theme.colors.card1 }}
			{...elementProps("StatCard_Container")}
		>
			<div className="flex gap-3">
				{/* Column 1 → Icon */}
				<div className="flex justify-between flex-col">
					<div
						className="w-12 h-12 rounded-full flex items-center justify-center shrink-0"
						style={{ backgroundColor: theme.colors[card.iconBg] }}
					>
						{card.icon}
					</div>
					{card.badge && (
						<span
							className={
								"flex items-center gap-0.5 text-[11px] font-semibold px-1.5 py-0.5 rounded-md"
							}
							style={{
								color: theme.colors[card.badge.color],
								backgroundColor: theme.colors[card.badge.bg],
							}}
						>
							{card.badge.up ? <ArrowUp /> : <ArrowDown />}
							{card.badge.text}
						</span>
					)}
				</div>

				{/* Column 2 → Content */}
				<div className="flex flex-col flex-1 justify-between ">
					{/* Label */}
					<span
						className="font-bold leading-tight mb-2"
						style={{ fontSize: FONT.BASE, color: theme.colors.textPrimary }}
					>
						{card.label}
					</span>

					{/* Value */}
					<p
						className="font-bold leading-tight"
						style={{ fontSize: FONT.SUBTITLE, color: theme.colors.textPrimary }}
					>
						{card.value}
						{card.valueSuffix && (
							<span
								className="font-normal ml-1"
								style={{ color: theme.colors.textSecondary, fontSize: FONT.SECONDARY }}
							>
								{card.valueSuffix}
							</span>
						)}
					</p>

					{/* Bottom Row */}
					<div className="flex items-center justify-between mt-1.5">
						<span style={{ color: theme.colors.textSecondary, fontSize: FONT.SECONDARY }}>
							{card.sub}
						</span>
					</div>
				</div>
			</div>
		</div>
	);
};

const DashboardOverview = () => {
	const { theme } = useTheme();

	return (
		<div className="mb-6" {...elementProps("DashboardOverview_Container")}>
			<div className="flex items-center justify-between mb-3">
				<div className="flex items-center gap-2 sm:gap-3 flex-wrap">
					<h2
						className="font-semibold"
						style={{ fontSize: FONT.LARGE, color: theme.colors.textPrimary }}
					>
						Dashboard Overview
					</h2>
				</div>
				<div className="flex items-center gap-2">
					{/* <span
						className="flex items-center gap-1.5 text-[11px]"
						style={{ color: theme.colors.green }}
					>
						<span
							className="w-1.5 h-1.5 rounded-full inline-block"
							style={{ backgroundColor: theme.colors.green }}
						/>
						Auto Sync · 5s
					</span> */}
					{/* <button
						className="flex items-center gap-1.5 text-[12px] font-medium text-white px-3 py-1.5 rounded-[36px] transition-colors"
						style={{ backgroundColor: theme.colors.primaryBrand }}
						{...elementProps("DashboardOverview_RefreshButton")}
					>
						<RefreshIcon /> Refresh
					</button> */}
				</div>
			</div>
			{/* Mobile: 2 cols, sm+: 3 cols */}
			{/* <div className="grid grid-cols-2 sm:grid-cols-3 gap-5">
				{cards.map((card, i) => (
					<StatCard key={i} card={card} />
				))}
			</div> */}
		</div>
	);
};

export default DashboardOverview;