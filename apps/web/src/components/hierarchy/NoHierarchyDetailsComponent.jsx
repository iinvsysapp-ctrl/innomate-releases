import { InfoIcon, DeviceIcon } from "@packages/shared";
import { useTheme } from "@innomate/theme";
import { motion } from "framer-motion";
import { FONT } from "../../config/fontConfig";

const NoHierarchyDetailsComponent = () => {
	const { theme } = useTheme();
	return (
		<div
			className="flex flex-col h-full overflow-hidden "
			style={{ background: theme.colors.card }}
		>
			<div
				className="flex flex-col h-full rounded-3xl overflow-hidden"
				style={{ background: theme.colors.card, margin: "0px" }}
			>
				{/* Header */}
				<div className="px-4 py-3 ">
					<h2 className="font-bold" style={{ fontSize: FONT.SUBTITLE, color: theme.colors.text }}>
						Details
					</h2>
					<div className="mt-4 h-px" style={{ background: theme.colors.divider }} />
				</div>

				{/* Empty state body */}
				<div className="flex flex-col items-center justify-center flex-1 px-6 pb-10">
					{/* Icon circle */}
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
						<DeviceIcon color={theme.colors.textSecondary} height={28} width={28} />
					</motion.div>

					{/* Title */}
					<motion.h3
						initial={{ opacity: 0, y: 8 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.4, delay: 0.12 }}
						className="font-bold mb-2 text-center"
						style={{ color: theme.colors.text, fontSize: FONT.LARGE }}
					>
						No Hierarchy Available
					</motion.h3>

					{/* Subtitle */}
					<motion.p
						initial={{ opacity: 0, y: 6 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.4, delay: 0.2 }}
						className="text-center text-sm mb-10"
						style={{ color: theme.colors.textSecondary, maxWidth: 260 }}
					>
						Add an apartment to create your building hierarchy.
					</motion.p>

					{/* Info banner */}
					<motion.div
						initial={{ opacity: 0, y: 8 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.4, delay: 0.3 }}
						className="w-full flex items-start gap-3 rounded-[36px] py-2"
						style={{ background: theme.colors.primaryHover }}
					>
						<div
							className="flex flex-row justify-center items-center gap-2 px-4 font-semibold"
							style={{ color: theme.colors.primary, fontSize: FONT.SECONDARY }}
						>
							<InfoIcon width={24} height={24} />
							<p className="leading-relaxed">
								Once created, you can select items to view and manage their details.
							</p>
						</div>
					</motion.div>
				</div>
			</div>
		</div>
	);
};

export default NoHierarchyDetailsComponent;
