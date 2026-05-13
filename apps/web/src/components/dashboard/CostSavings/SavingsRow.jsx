import { TrendDownIcon, TrendUpIcon } from "@packages/shared";

export default function SavingsRow({ item, theme }) {
	const pos = item.trendUp;
	const isDark = theme.mode === "dark";

	const colors = pos
		? {
				bg: isDark ? "rgba(20,83,45,0.55)" : "#F0FDF4",
				border: isDark ? "rgba(34,197,94,0.2)" : "#BBF7D0",
				accent: "linear-gradient(180deg, #22c55e, #16a34a)",
				month: isDark ? "#4ade80" : "#15803d",
				pillBg: isDark ? "rgba(34,197,94,0.15)" : "#dcfce7",
				pillText: isDark ? "#4ade80" : "#15803d",
				amount: isDark ? "#4ade80" : "#15803d",
				label: isDark ? "#86efac" : "#16a34a",
				vs: isDark ? "rgba(255,255,255,0.3)" : "#9ca3af",
			}
		: {
				bg: isDark ? "rgba(127,29,29,0.45)" : "#FFF5F5",
				border: isDark ? "rgba(239,68,68,0.2)" : "#FECACA",
				accent: "linear-gradient(180deg, #f87171, #dc2626)",
				month: isDark ? "#fca5a5" : "#b91c1c",
				pillBg: isDark ? "rgba(239,68,68,0.15)" : "#fee2e2",
				pillText: isDark ? "#fca5a5" : "#b91c1c",
				amount: isDark ? "#fca5a5" : "#b91c1c",
				label: isDark ? "#fca5a5" : "#dc2626",
				vs: isDark ? "rgba(255,255,255,0.3)" : "#9ca3af",
			};

	return (
		<div
			className="relative rounded-xl px-3.5 py-3 overflow-hidden transition-all duration-200 hover:-translate-y-px"
			style={{
				background: colors.bg,
				border: `0.5px solid ${colors.border}`,
			}}
		>
			{/* Left accent bar */}
			<div
				className="absolute top-0 left-0 bottom-0 w-[3px] rounded-l-xl"
				style={{ background: colors.accent }}
			/>

			{/* Top row */}
			<div className="flex items-center justify-between mb-2 pl-2">
				<span
					className="font-medium uppercase"
					style={{ fontSize: 10, color: colors.month, letterSpacing: "0.4px" }}
				>
					{item.month}
				</span>
				<div
					className="flex items-center gap-1 px-2 py-0.5 rounded-full"
					style={{
						fontSize: 10,
						fontWeight: 500,
						background: colors.pillBg,
						color: colors.pillText,
					}}
				>
					{pos ? (
						<TrendUpIcon size={10} color={colors.pillText} />
					) : (
						<TrendDownIcon size={10} color={colors.pillText} />
					)}
					{item.trend}
				</div>
			</div>

			{/* Bottom row */}
			<div className="flex items-end justify-between pl-2">
				<div className="flex items-baseline gap-1.5">
					<span
						className="font-bold leading-none"
						style={{
							fontSize: 21,
							color: colors.amount,
							fontVariantNumeric: "tabular-nums",
							letterSpacing: "-0.5px",
						}}
					>
						{item.amount}
					</span>
					<span style={{ fontSize: 11, color: colors.label }}>{item.label}</span>
				</div>
				<span style={{ fontSize: 9, color: colors.vs }}>{item.vs}</span>
			</div>
		</div>
	);
}
