import HierarchyIllustration from "@packages/shared/src/commonAssets/illustrations/NoHierarchyIllustration";
import { motion } from "framer-motion";
import { InfoIcon, PlusIcon } from "@packages/shared";
import { FONT } from "../../config/fontConfig";
import Button from "../../utils/Button";
import { useTheme } from "@innomate/theme";

const NoHierarchyComponent = ({ onAddHierarchy, levelHierarchy }) => {
	const { theme } = useTheme();

	return (
		<div className="flex flex-col items-center justify-center py-8 sm:py-12 px-6 select-none">
			<HierarchyIllustration />

			<motion.div
				initial={{ opacity: 0, y: 10 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.5, delay: 0.15 }}
				className="text-center my-7"
			>
				<h3 className="font-bold mb-2" style={{ fontSize: FONT.LARGE, color: theme.colors.text }}>
					No Hierarchy Found
				</h3>
				<p
					className="font-normal leading-relaxed"
					style={{ fontSize: FONT.BASE, color: theme.colors.textSecondary }}
				>
					{levelHierarchy[0]?.value
						? `You haven't added any ${levelHierarchy[0].value.toLowerCase()} structures yet. Create your first ${levelHierarchy[0].value.toLowerCase()} to start organizing your smart devices.`
						: "You haven't added any building structures yet. Create your first apartment to start organizing your smart devices."}
				</p>
			</motion.div>

			{/* Add Building button */}
			<motion.div
				initial={{ opacity: 0, y: 8 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.4, delay: 0.28 }}
			>
				<Button Icon={PlusIcon} title={"Add Apartment"} onClick={onAddHierarchy} />
			</motion.div>

			{/* Footer hint */}
			<motion.p
				initial={{ opacity: 0 }}
				animate={{ opacity: 1 }}
				transition={{ duration: 0.4, delay: 0.4 }}
				className="mt-6 flex items-center gap-1.5"
				style={{ fontSize: FONT.SECONDARY, color: theme.colors.textSecondary }}
			>
				<InfoIcon color={theme.colors.textSecondary} />
				Apartments allow you to group floors and units logically.
			</motion.p>
		</div>
	);
};

export default NoHierarchyComponent;
