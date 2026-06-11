import { motion } from "framer-motion";
import { elementProps } from "@packages/shared";

// Reusable toggle card used by all setting screens
const SettingToggleCard = ({
	label,
	description,
	note,
	isOn,
	onToggle,
	colors,
	disabled,
	theme,
}) => (
	<motion.div
		{...elementProps("SettingToggleCard_Container")}
		initial={{ opacity: 0, y: 10 }}
		animate={{ opacity: 1, y: 0 }}
		className="rounded-4xl p-5  mb-4"
		style={{ background: theme.colors.card1 }}
	>
		<div className="flex items-center justify-between gap-4 mb-3">
			<span className="text-sm font-bold flex-1" style={{ color: theme.colors.textPrimary }}>
				{label}
			</span>

			<button
				{...elementProps("SettingToggleCard_Toggle")}
				type="button"
				role="switch"
				aria-checked={isOn}
				disabled={disabled}
				onClick={() => !disabled && onToggle?.(!isOn)}
				className="relative flex-shrink-0 w-12 h-6 rounded-full transition-colors duration-200 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
				style={{ backgroundColor: isOn ? colors.primaryBrand : "#DADADA" }}
			>
				<span
					className="absolute top-[3px] bg-white rounded-full shadow-md transition-all duration-200"
					style={{
						width: 18,
						height: 18,
						left: isOn ? "calc(100% - 21px)" : 3,
					}}
				/>
			</button>
		</div>

		{description && (
			<p className="text-xs leading-relaxed mb-2" style={{ color: colors.textSecondary }}>
				{description}
			</p>
		)}
		{note && (
			<p className="text-xs leading-relaxed" style={{ color: colors.textSecondary }}>
				<span className="font-bold">Note: </span>
				{note}
			</p>
		)}
	</motion.div>
);

export default SettingToggleCard;
