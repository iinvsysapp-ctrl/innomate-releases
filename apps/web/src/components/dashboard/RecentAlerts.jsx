// components/dashboard/RecentAlerts/RecentAlerts.jsx

import { useTheme } from "@innomate/theme";
import { FONT } from "../../config/fontConfig";
import { elementProps } from "@packages/shared";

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

const WarningIcon = ({ color }) => (
	<svg width="22" height="22" viewBox="0 0 24 24" fill="none">
		<path
			d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"
			fill={color}
			fillOpacity="0.15"
			stroke={color}
			strokeWidth="1.6"
		/>
		<line
			x1="12"
			y1="9"
			x2="12"
			y2="13"
			stroke={color}
			strokeWidth="1.6"
			strokeLinecap="round"
		/>
		<circle cx="12" cy="16.5" r="0.8" fill={color} />
	</svg>
);

const alerts = [
	{
		type: "CRITICAL",
		title: "Device Downtime",
		time: "05/09/2026 09:11 AM",
		timeAgo: "48 hrs ago",
		desc: "Device offline for 4+ hours on Floor 1, Los Angeles. No heartbeat detected.",
		location: "Los Angeles > Apartment 1 > Floor 1 > Room 3",
		device: "AC-005",
		cardBg: "redSubtleBg",
		border: "red",
		iconColor: "#DC2626",
		acknowledged: false,
		iconBg: "activeCard",
	},
	{
		type: "WARNING",
		title: "Low Voltage",
		time: "03-06-2026 11:14 AM",
		timeAgo: "4 hrs ago",
		desc: "Low Voltage detected in Los Angeles: 50V (limit: 70V)",
		location: "",
		device: "AC-003",
		cardBg: "primaryLight",
		iconColor: "#D97706",
		border: "yellow",
		iconBg: "activeCard",

		acknowledged: false,
	},
	{
		type: "WARNING",
		title: "High Voltage",
		time: "05/09/2026 12:14 PM",
		timeAgo: "3 hrs ago",
		desc: "Voltage exceeds the safe threshold in London: 248V (limit: 240V).",
		location: "London > Apartment 1 > Floor 1 > Room 2",
		device: "AC-016",
		dotColor: "bg-[#D97706]",
		cardBg: "primaryLight",
		border: "yellow",
		iconBg: "activeCard",
		iconColor: "#D97706",
		acknowledged: false,
	},
	{
		type: "WARNING",
		title: "High Voltage",
		time: "05/06/2026 07:11 AM",
		timeAgo: "6 hrs ago",
		desc: "High Current detected in London: 1000Amp",
		location: "London > Apartment 1 > Floor 1 > Room 2",

		device: "AC-026",
		dotColor: "textSecondary",
		cardBg: "card2",
		iconColor: "#9CA3AF",
		border: "card2",
		iconBg: "cancelHover",

		acknowledged: true,
	},
];

const AlertCard = ({ alert }) => {
	const { theme } = useTheme();

	return (
		<div
          {...elementProps("RecentAlerts_Container")}
			className={`rounded-2xl p-4`}
			style={{
				backgroundColor: theme.colors[alert.cardBg],
				border: `1px solid ${theme.colors[alert.border]}`,
			}}
		>
			<div className="flex gap-3">
				<div
					className="flex-shrink-0 mt-0.5 rounded-full h-10 w-10 flex justify-center items-center"
					style={{
						backgroundColor: theme.colors[alert.iconBg],
					}}
				>
					<WarningIcon color={alert.iconColor} />
				</div>
				<div className="flex-1 min-w-0">
					<div className="flex flex-wrap items-center gap-1.5 mb-1.5">
						<span
							className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md`}
							style={{ color: theme.colors.textPrimary, backgroundColor: theme.colors.card1 }}
						>
							{alert.type}
						</span>
						<span
							className="text-[11px] font-semibold px-2 rounded-[5px]"
							style={{ color: theme.colors.textPrimary, backgroundColor: theme.colors.primaryHover }}
						>
							{alert.title}
						</span>
						<div
							className="ml-auto flex flex-col items-end"
							style={{ color: theme.colors.textSecondary }}
						>
							<span className="text-[10px] ">{alert.time}</span>
							<span className="text-[10px] ">{alert.timeAgo}</span>
						</div>
					</div>
					<p
						className="text-[11px] font-semibold leading-relaxed mb-1.5"
						style={{ color: theme.colors.textPrimary }}
					>
						{alert.desc}
					</p>
					{alert.location && (
						<p className="text-[10px] mb-2" style={{ color: theme.colors.textSecondary }}>
							{alert.location}
						</p>
					)}
					<div className="flex items-center justify-between mt-2">
						<div className="flex items-center gap-1.5">
							<span
								className={`w-2 h-2 rounded-full flex-shrink-0 `}
								style={{
									backgroundColor: alert.acknowledged
										? theme.colors[alert.border]
										: theme.colors.textSecondary,
								}}
							/>
							<span
								className="text-[11px] font-semibold"
								style={{ color: theme.colors.textSecondary }}
							>
								{alert.device}
							</span>
						</div>
						{alert.acknowledged ? (
							<span
								className="text-[11px] p-1 px-3  rounded-[36px] text-[#16A34A] font-semibold"
								style={{ backgroundColor: theme.colors.greenLight }}
							>
								Acknowledged
							</span>
						) : (
							<button
								{...elementProps("RecentAlerts_Button1")}
								style={{ backgroundColor: theme.colors.primaryBrand }}
								className="text-[11px] font-semibold text-white px-3 py-1 rounded-[36px] transition-colors"
							>
								Acknowledge
							</button>
						)}
					</div>
				</div>
			</div>
		</div>
	);
};

const RecentAlerts = () => {
	const { theme } = useTheme();

	return (
		<div className="rounded-2xl p-4 sm:p-5 mb-5" style={{ backgroundColor: theme.colors.card1 }}>
			<div className="flex items-start justify-between mb-4">
				<div>
					<h2
						className="font-bold "
						style={{ color: theme.colors.textPrimary, fontSize: FONT.LARGE }}
					>
						Recent Alerts
					</h2>
					<p className="mt-0.5" style={{ color: theme.colors.textSecondary, fontSize: FONT.SMALL }}>
						3 active alerts requiring attention
					</p>
				</div>
				<button {...elementProps("RecentAlerts_Button2")} className="flex items-center gap-1 text-[12px] font-medium text-[#C8922A] hover:opacity-80 transition-opacity">
					View More <ChevronRight />
				</button>
			</div>
			{/* Mobile: 1 col, sm+: 2 cols */}
			<div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
				{alerts.map((alert, i) => (
					<AlertCard key={i} alert={alert} />
				))}
			</div>
		</div>
	);
};

export default RecentAlerts;
