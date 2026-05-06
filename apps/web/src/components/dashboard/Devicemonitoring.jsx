// components/dashboard/DeviceMonitoring/DeviceMonitoring.jsx

import { TimerIcon, useTheme, WarningIcon, WaveIcon, elementProps } from "@packages/shared";
import { FONT } from "../../config/fontConfig";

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

const ClockIcon = () => (
	<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="2">
		<circle cx="12" cy="12" r="10" />
		<polyline points="12 6 12 12 16 14" />
	</svg>
);

const devices = [
	{
		id: "AC-009",
		name: "Server Unit",
		location: "Apartment 3 > Floor 5 > Home 1",
		status: "ON",
		runtime: "108hr 12s",
		overtimeWarn: true,
	},
	{
		id: "AC-010",
		name: "Server Unit",
		location: "Apartment 3 > Floor 5 > Home 1",
		status: "ON",
		runtime: "71hr 51m 5s",
	},
	{
		id: "AC-003",
		name: "Office Unit",
		location: "Apartment 1 > Floor 9 > Home 5",
		status: "ON",
		runtime: "123hr 23m 15s",
	},
	{
		id: "AC-007",
		name: "Office Unit",
		location: "Apartment 2 > Floor 8 > Home 7",
		status: "ON",
		runtime: "63hr 22m 2s",
	},
];

const alertStyles = {
	overtime: { pill: "bg-[#FEE2E2] text-[#DC2626]", iconColor: "#DC2626" },
	"high-i": { pill: "bg-[#EDE9FE] text-[#7C3AED]", iconColor: "#7C3AED" },
	"high-v": { pill: "bg-[#FFEDD5] text-[#EA580C]", iconColor: "#EA580C" },
	"low-v": { pill: "bg-[#FEF9C3] text-[#CA8A04]", iconColor: "#CA8A04" },
};

const summaryStats = [
	{ label: "High Voltage", value: "1", color: "red" },
	{ label: "Low Voltage", value: "1", color: "yellow" },
	{ label: "High Current", value: "1", color: "purple" },
	{ label: "Most Running", value: "1", color: "primaryBrand" },
];

// Mobile card view for each device
const DeviceCard = ({ d, i }) => {
	return (
		<div className={`p-3 ${i < devices.length - 1 ? "border-b border-[#F3F4F6]" : ""}`}>
			<div className="flex items-start justify-between mb-2">
				<div className="flex items-center gap-2.5">
					<div className="w-8 h-8 rounded-full bg-[#DCFCE7] flex items-center justify-center flex-shrink-0">
						<WaveIcon color="#16A34A" />
					</div>
					<div>
						<p className="text-[12px] font-semibold text-[#111827]">{d.id}</p>
						<p className="text-[10px] text-[#9CA3AF]">{d.name}</p>
					</div>
				</div>
				<div className="flex items-center gap-2">
					<span className="text-[11px] font-semibold text-[#16A34A] bg-[#DCFCE7] px-2 py-0.5 rounded-md">
						ON
					</span>
				</div>
			</div>
			<p className="text-[10px] text-[#9CA3AF] mb-1.5 truncate">{d.location}</p>
			<div className="flex items-center gap-1.5">
				<ClockIcon />
				<div>
					<span className="text-[11px] text-[#374151]">{d.runtime}</span>
					{d.overtimeWarn && (
						<p className="text-[9px] text-[#DC2626] font-medium">Over time · ↑ Waste+</p>
					)}
				</div>
			</div>
		</div>
	);
};

const DeviceMonitoring = () => {
	const { theme } = useTheme();

	return (
		<div className="rounded-2xl p-4 sm:p-5 mb-5" style={{ backgroundColor: theme.colors.card1 }} {...elementProps("DeviceMonitoring_Container")}>
			{/* Header */}
			<div className="flex items-start justify-between mb-4">
				<div>
					<h2
						className="font-bold"
						style={{ color: theme.colors.textPrimary, fontSize: FONT.LARGE }}
					>
						Device Monitoring & Power Analysis
					</h2>
					<p className="mt-0.5" style={{ color: theme.colors.textSecondary, fontSize: FONT.SMALL }}>
						Real-time status and power surge alerts
					</p>
				</div>
				<button
					style={{ color: theme.colors.primaryBrand }}
					className="flex items-center gap-1 cursor-pointer text-[12px] font-medium hover:opacity-80 flex-shrink-0 ml-3"
					{...elementProps("DeviceMonitoring_ViewMoreButton")}
				>
					View More <ChevronRight />
				</button>
			</div>

			{/* Desktop Table — hidden on mobile */}
			<div className="hidden sm:block w-full">
				<div
					className="grid grid-cols-[2fr_4fr_2fr_1.2fr]  rounded-xl px-4 py-2.5  mb-3"
					style={{ backgroundColor: theme.colors.cardPassive }}
				>
					{["DEVICE", "LOCATION", "STATUS", "LAST RUNTIME"].map((h) => (
						<span
							key={h}
							className="text-[10px] font-bold tracking-wider "
							style={{ color: theme.colors.textSecondary }}
						>
							{h}
						</span>
					))}
				</div>
				{devices.map((d, i) => {
					return (
						<div
							key={i}
							style={{ backgroundColor: theme.colors.cardActive }}
							className={`grid grid-cols-[2fr_4fr_2fr_1.2fr] px-4 py-3 items-center mb-3 rounded-[19px]`}
						>
							<div className="flex items-center gap-2.5">
								<div
									className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
									style={{ backgroundColor: theme.colors.greenHierarchy1 }}
								>
									<WaveIcon color={theme.colors.green} />
								</div>
								<div>
									<p className="text-[12px] font-semibold " style={{ color: theme.colors.textPrimary }}>
										{d.id}
									</p>
									<p className="text-[10px] " style={{ color: theme.colors.textSecondary }}>
										{d.name}
									</p>
								</div>
							</div>
							<span className="text-[11px]" style={{ color: theme.colors.textSecondary }}>
								{d.location}
							</span>
							<span
								className="text-[11px] font-semibold px-2 py-0.5 rounded-md w-fit"
								style={{ color: theme.colors.green }}
							>
								ON
							</span>

							<div className="flex items-center gap-1.5">
								<TimerIcon height={15} />
								<div>
									<span className="text-[11px]" style={{ color: theme.colors.textSecondary }}>
										{d.runtime}
									</span>
									{d.overtimeWarn && (
										<div className="flex flex-row justify-center items-center">
											<WarningIcon size={10} color={theme.colors.red} />
											<p className="ml-1 text-[9px] font-medium" style={{ color: theme.colors.red }}>
												Over time
											</p>
										</div>
									)}
								</div>
							</div>
						</div>
					);
				})}
			</div>

			{/* Mobile Card List — visible only on mobile */}
			<div className="sm:hidden">
				{devices.map((d, i) => (
					<DeviceCard key={i} d={d} i={i} />
				))}
			</div>

			{/* Summary */}
			<div
				className="grid grid-cols-4 gap-2 sm:gap-3 mt-4 pt-4"
				style={{ borderTop: `1px solid ${theme.colors.divider1}` }}
			>
				{summaryStats.map((s, i) => (
					<div key={i} className="text-center">
						<p className="font-bold" style={{ color: theme.colors[s.color], fontSize: FONT.LARGE }}>
							{s.value}
						</p>
						<p
							className=" mt-0.5 leading-tight"
							style={{ color: theme.colors.textSecondary, fontSize: FONT.SMALL }}
						>
							{s.label}
						</p>
					</div>
				))}
			</div>
		</div>
	);
};

export default DeviceMonitoring;
