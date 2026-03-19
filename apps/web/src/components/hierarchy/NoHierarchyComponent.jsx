import { useRef, useState, useEffect } from "react";
import HierarchyIllustration from "@packages/shared/src/commonAssets/illustrations/NoHierarchyIllustration";
import { motion } from "framer-motion";
import { InfoIcon, PlusIcon } from "@packages/shared";
import { FONT } from "../../config/fontConfig";
import Button from "../../utils/Button";
import { useTheme } from "@innomate/theme";
import { px } from "../../utils/uiUtils";

const NoHierarchyComponent = ({ onAddHierarchy, levelHierarchy }) => {
	const { theme } = useTheme();
	const containerRef = useRef(null);
	const [size, setSize] = useState({ width: 0, height: 0 });
	const firstLevel = levelHierarchy[0]?.value ?? "Apartment";
	const isNoLevel = levelHierarchy.length === 0;

	useEffect(() => {
		if (!containerRef.current) return;
		const observer = new ResizeObserver(([entry]) => {
			setSize({ width: entry.contentRect.width, height: entry.contentRect.height });
		});
		observer.observe(containerRef.current);
		return () => observer.disconnect();
	}, []);

	// Everything scales from container — no hiding, no breakpoint cuts
	const illustrationSize = size.height
		? Math.min(200, Math.max(80, Math.floor(Math.min(size.height * 0.35, size.width * 0.55))))
		: 140;
	const gap = size.height ? Math.min(20, Math.max(8, Math.floor(size.height * 0.025))) : 14;
	const titleSize = size.width
		? Math.min(px(FONT.LARGE, 18), Math.max(13, size.width * 0.048))
		: px(FONT.BASE, 15);
	const bodySize = size.width
		? Math.min(px(FONT.BASE, 15), Math.max(11, size.width * 0.036))
		: px(FONT.SECONDARY, 12);
	const padding = size.width ? Math.min(24, Math.max(10, size.width * 0.06)) : 16;

	return (
		<div
			ref={containerRef}
			className="w-full h-full flex items-center justify-center select-none overflow-hidden"
		>
			<div
				className="flex flex-col items-center text-center overflow-y-hidden overflow-x-hidden w-full h-full"
				style={{ padding, gap, justifyContent: "center" }}
			>
				<div
					style={{ flexShrink: 0, overflow: "visible", display: "flex", justifyContent: "center" }}
				>
					<HierarchyIllustration size={illustrationSize} />
				</div>

				<motion.div
					initial={{ opacity: 0, y: 8 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.5, delay: 0.15 }}
					style={{ flexShrink: 0 }}
				>
					<h3
						className="font-bold"
						style={{ fontSize: titleSize, color: theme.colors.text, marginBottom: 5 }}
					>
						{isNoLevel ? "No Structure Added Yet" : "No Hierarchy Found"}
					</h3>
					<p
						className="font-normal leading-relaxed"
						style={{ fontSize: bodySize, color: theme.colors.textSecondary }}
					>
						{isNoLevel
							? "Nothing here yet. Start building your structure to organize devices."
							: `You haven't added any ${firstLevel.toLowerCase()} structures yet. Create your first ${firstLevel.toLowerCase()} to start organizing your smart devices.`}
					</p>
				</motion.div>

				<motion.div
					initial={{ opacity: 0, y: 6 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.4, delay: 0.28 }}
					style={{ flexShrink: 0 }}
				>
					<Button
						Icon={PlusIcon}
						title={`Add ${levelHierarchy.length ? firstLevel : "Structure"}`}
						onClick={onAddHierarchy}
					/>
				</motion.div>

				<motion.p
					initial={{ opacity: 0 }}
					animate={{ opacity: 1 }}
					transition={{ duration: 0.4, delay: 0.4 }}
					className="flex items-center justify-center"
					style={{
						fontSize: bodySize,
						color: theme.colors.textSecondary,
						flexShrink: 0,
						margin: 0,
					}}
				>
					{/* <span className="flex items-center shrink-0 mr-1">
						<InfoIcon color={theme.colors.textSecondary} width={13} height={13} />
					</span>
					<span>{`${firstLevel}s allow you to group floors and units logically.`}</span> */}
				</motion.p>
			</div>
		</div>
	);
};

export default NoHierarchyComponent;
