// components/dashboard/DeviceHealth/components/HealthCard.jsx
import { elementProps } from "@packages/shared";
import TooltipShell from "./TooltipShell";
import useTooltipState from "../../../hooks/useTooltipState";
import InfoButton from "./InfoButton";

const CARD_SHADOW = "0 4px 16px rgba(0,0,0,0.08), 0 1px 4px rgba(0,0,0,0.05)";
const CARD_SHADOW_HOVER = "0 8px 28px rgba(0,0,0,0.13), 0 2px 8px rgba(0,0,0,0.07)";

const HealthCard = ({ item, theme, palette, tooltipData, compact = false }) => {
	const tooltip = useTooltipState();

	const color =
		typeof item.color === "string" && item.color.startsWith("#")
			? item.color
			: theme.colors[item.color];

	const bg = item.bgOverride ?? theme.colors[item.bg];

	return (
		<div
			ref={tooltip.ref}
			className="relative cursor-default h-full"
			style={{ overflow: "visible" }}
			{...tooltip.bind}
			{...elementProps(`DeviceHealth_${item.key}`)}
		>
			<TooltipShell visible={tooltip.visible} palette={palette}>
				<item.Tooltip palette={palette} data={tooltipData} />
			</TooltipShell>

			<div
				className="rounded-2xl relative flex flex-col h-full"
				style={{
					backgroundColor: theme.colors.card1,
					boxShadow: tooltip.visible ? CARD_SHADOW_HOVER : CARD_SHADOW,
					transform: tooltip.visible ? "translateY(-2px)" : "translateY(0)",
					transition: "all 0.22s ease",
					overflow: "hidden",
					padding: compact ? "12px 16px" : "18px",
					minHeight: compact ? 100 : 170,
				}}
			>
				{/* Top accent stripe */}
				<div
					style={{
						position: "absolute",
						top: 0,
						left: 0,
						right: 0,
						height: 3,
						backgroundColor: color,
						opacity: 0.9,
					}}
				/>

				{/* Icon + count row */}
				<div className={`flex items-center justify-between gap-3 ${compact ? "mb-2" : "mb-4"}`}>
					<div
						className="rounded-2xl flex items-center justify-center flex-shrink-0"
						style={{
							width: compact ? 36 : 48,
							height: compact ? 36 : 48,
							backgroundColor: bg,
							boxShadow: "0 2px 10px rgba(0,0,0,0.06)",
						}}
					>
						<item.Icon size={compact ? 18 : 22} color={color} />
					</div>

					<div className="flex flex-col items-end text-right min-w-0">
						<p
							className="font-bold leading-none"
							style={{ fontSize: compact ? 26 : 34, color, letterSpacing: "-1.2px" }}
						>
							{item.count}
						</p>
						<p
							className="font-medium mt-1"
							style={{ fontSize: 10, color: theme.colors.textSecondary }}
						>
							{item.monthNote}
						</p>
					</div>
				</div>

				{/* Label + sub */}
				<div className="flex flex-col justify-between flex-1">
					<div>
						<div className="flex items-center gap-1.5">
							<p
								className="font-bold leading-snug"
								style={{ fontSize: 14, color: theme.colors.textPrimary }}
							>
								{item.label}
							</p>
							<InfoButton onClick={tooltip.toggleTap} theme={theme} />
						</div>

						<p
							className="mt-1"
							style={{
								fontSize: 11,
								lineHeight: "16px",
								color: theme.colors.textSecondary,
							}}
						>
							{item.sub}
						</p>
					</div>
				</div>
			</div>
		</div>
	);
};

export default HealthCard;
