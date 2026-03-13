import { useTheme } from "@innomate/theme";
import { motion } from "framer-motion";
import { FONT } from "../../config/fontConfig";

const EmptyDetailsStateComponent = ({
	header = "Details",
	Icon,
	title,
	description,
	infoText,
	InfoIcon,
}) => {
	const { theme } = useTheme();

	return (
		<div
			className="flex flex-col h-full w-full overflow-hidden"
			style={{ background: theme.colors.card }}
		>
			<div
				className="flex flex-col h-full w-full overflow-hidden"
				style={{ background: theme.colors.card }}
			>
				{/* Header */}
				<div className="px-2 py-3">
					<h2
						className="font-bold text-left"
						style={{ fontSize: FONT.SUBTITLE, color: theme.colors.text }}
					>
						{header}
					</h2>

					<div className="mt-4 h-px" style={{ background: theme.colors.divider }} />
				</div>

				{/* Body */}
				<div className="flex flex-col items-center justify-center flex-1 px-6 pb-10">
					{/* Icon */}
					{Icon && (
						<motion.div
							initial={{ opacity: 0, scale: 0.85 }}
							animate={{ opacity: 1, scale: 1 }}
							transition={{ duration: 0.45, ease: "easeOut" }}
							className="mb-6 flex items-center justify-center rounded-full"
							style={{
								width: 60,
								height: 60,
								background: theme.colors.cardSecondary,
							}}
						>
							<Icon color={theme.colors.textSecondary} height={28} width={28} />
						</motion.div>
					)}

					{/* Title */}
					{title && (
						<motion.h3
							initial={{ opacity: 0, y: 8 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ duration: 0.4, delay: 0.12 }}
							className="font-bold mb-2 text-center"
							style={{ color: theme.colors.text, fontSize: FONT.LARGE }}
						>
							{title}
						</motion.h3>
					)}

					{/* Description */}
					{description && (
						<motion.p
							initial={{ opacity: 0, y: 6 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ duration: 0.4, delay: 0.2 }}
							className="text-center text-sm mb-10"
							style={{ color: theme.colors.textSecondary, maxWidth: 260 }}
						>
							{description}
						</motion.p>
					)}

					{/* Info banner */}
					{infoText && (
						<motion.div
							initial={{ opacity: 0, y: 8 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ duration: 0.4, delay: 0.3 }}
							className="w-full flex items-start gap-3 rounded-[36px] py-2"
							style={{ background: theme.colors.primaryHover }}
						>
							<div
								className="flex flex-row items-center gap-2 px-4 font-semibold"
								style={{ color: theme.colors.primary, fontSize: FONT.SECONDARY }}
							>
								{InfoIcon && (
									<span className="shrink-0 flex items-center">
										<InfoIcon width={17} height={17} />
									</span>
								)}

								<p className="leading-relaxed">{infoText}</p>
							</div>
						</motion.div>
					)}
				</div>
			</div>
		</div>
	);
};

export default EmptyDetailsStateComponent;
