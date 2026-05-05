import {
	TotalDeviceIcon,
	PowerOnIcon,
	PowerOffIcon,
	EnergyIcon,
	ConnectivityIcon,
	useTheme,
} from "@packages/shared";

import { FONT } from "../../config/fontConfig";

const ArrowUp = () => (
	<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
		<polyline points="18 15 12 9 6 15" />
	</svg>
);

const ArrowDown = () => (
	<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
		<polyline points="6 9 12 15 18 9" />
	</svg>
);

const cards = [
	{
		icon: <TotalDeviceIcon height={28} />,
		iconBg: "primaryActive",
		label: "Total Devices",
		value: "84",
		sub: "Across all apartments",
	},
	{
		icon: <PowerOnIcon height={25} />,
		iconBg: "greenHierarchy1",
		label: "Power ON Appliances",
		value: "61",
		sub: "Devices running",
		badge: { text: "72%", color: "green", bg: "greenHierarchy1", up: true },
	},
	{
		icon: <PowerOffIcon height={25} />,
		iconBg: "redSubtleBg",
		label: "Power OFF Appliances",
		value: "3",
		sub: "Needs attention",
		badge: { text: "2", color: "red", bg: "redSubtleBg", up: false },
	},
	{
		icon: <ConnectivityIcon height={23} />,
		iconBg: "primaryActive",
		label: "Connectivity",
		value: "234",
		sub: "Connected Devices",
		badge: { text: "70%", color: "green", bg: "greenHierarchy1", up: true },
	},
	{
		icon: <EnergyIcon height={25} />,
		iconBg: "primaryActive",
		label: "Energy Today",
		value: "94.2",
		valueSuffix: " kWh",
		sub: "From yesterday",
		badge: { text: "8.4%", color: "green", bg: "greenHierarchy1", up: true },
	},

];

const StatCard = ({ card }) => {
	const { theme } = useTheme();

	return (
		<div
			className="rounded-2xl p-5 hover:shadow-sm transition-shadow"
			style={{ backgroundColor: theme.colors.card1 }}
		>
			<div className="flex gap-3">
				
				{/* Icon */}
				<div className="flex flex-col justify-between">
					<div
						className="w-12 h-12 rounded-full flex items-center justify-center"
						style={{ backgroundColor: theme.colors[card.iconBg] }}
					>
						{card.icon}
					</div>

					{card.badge && (
						<span
							className="flex items-center gap-1 text-[11px] font-semibold px-1.5 py-0.5 rounded-md"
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

				{/* Content */}
				<div className="flex flex-col flex-1 justify-between">
					
					<span
						className="font-bold mb-1"
						style={{ fontSize: FONT.BASE, color: theme.colors.textPrimary }}
					>
						{card.label}
					</span>

					<p
						className="font-bold"
						style={{ fontSize: FONT.SUBTITLE, color: theme.colors.textPrimary }}
					>
						{card.value}
						{card.valueSuffix && (
							<span
								className="ml-1"
								style={{ fontSize: FONT.SECONDARY, color: theme.colors.textSecondary }}
							>
								{card.valueSuffix}
							</span>
						)}
					</p>

					<span
						style={{ color: theme.colors.textSecondary, fontSize: FONT.SECONDARY }}
					>
						{card.sub}
					</span>
				</div>
			</div>
		</div>
	);
};

const BMSStats = () => {
	const { theme } = useTheme();

	return (
		<div className="mb-6">
			{/* Grid */}
			<div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-5">
				{cards.map((card, i) => (
					<StatCard key={i} card={card} />
				))}
			</div>
		</div>
	);
};

export default BMSStats;