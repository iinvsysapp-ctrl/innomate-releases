import { useRef, useState, useEffect } from "react";
import { useTheme } from "@innomate/theme";
import { motion } from "framer-motion";
import { FONT } from "../../config/fontConfig";
import { px } from "../../utils/uiUtils";
import { elementProps } from "@packages/shared";

const EmptyDetailsStateComponent = ({
	header = "Details",
	Icon,
	title,
	description,
	infoText,
	InfoIcon,
}) => {
	const { theme } = useTheme();
	const containerRef = useRef(null);
	const [cs, setCs] = useState({ width: 0, height: 0 });

	useEffect(() => {
		if (!containerRef.current) return;
		const observer = new ResizeObserver(([entry]) => {
			setCs({ width: entry.contentRect.width, height: entry.contentRect.height });
		});
		observer.observe(containerRef.current);
		return () => observer.disconnect();
	}, []);

	const iconSize = cs.width ? Math.min(68, Math.max(40, Math.floor(cs.width * 0.13))) : 56;
	const iconInnerSize = Math.floor(iconSize * 0.48);
	const titleSize = cs.width
		? Math.min(px(FONT.LARGE, 18), Math.max(13, cs.width * 0.046))
		: px(FONT.BASE, 15);
	const bodySize = cs.width
		? Math.min(px(FONT.BASE, 15), Math.max(11, cs.width * 0.034))
		: px(FONT.SECONDARY, 12);
	const gap = cs.height ? Math.min(20, Math.max(8, Math.floor(cs.height * 0.025))) : 14;
	const padding = cs.width ? Math.min(32, Math.max(12, cs.width * 0.07)) : 20;

	return (
		<div
          {...elementProps("EmptyDetailsStateComponent_Container")}
			ref={containerRef}
			className="flex flex-col h-full w-full overflow-hidden"
			style={{ background: theme.colors.card1 }}
		>
			<div
				className="shrink-0 flex items-center py-3 px-3 xl:py-2.5"
				style={{ borderBottom: `1px solid ${theme.colors.divider1}` }}
			>
				<h2
					className="font-bold text-left"
					style={{ fontSize: FONT.SUBTITLE, color: theme.colors.text }}
				>
					{header}
				</h2>
			</div>

			<div
				className="flex flex-col items-center justify-center flex-1 overflow-y-auto overflow-x-hidden"
				style={{ padding, gap }}
			>
				{Icon && (
					<motion.div
						initial={{ opacity: 0, scale: 0.85 }}
						animate={{ opacity: 1, scale: 1 }}
						transition={{ duration: 0.45, ease: "easeOut" }}
						className="flex items-center justify-center rounded-full"
						style={{
							width: iconSize,
							height: iconSize,
							background: theme.colors.card2,
							flexShrink: 0,
						}}
					>
						<Icon color={theme.colors.textSecondary} height={iconInnerSize} width={iconInnerSize} />
					</motion.div>
				)}

				{title && (
					<motion.h3
						initial={{ opacity: 0, y: 8 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.4, delay: 0.12 }}
						className="font-bold text-center"
						style={{ color: theme.colors.text, fontSize: titleSize, flexShrink: 0 }}
					>
						{title}
					</motion.h3>
				)}

				{description && (
					<motion.p
						initial={{ opacity: 0, y: 6 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.4, delay: 0.2 }}
						className="text-center"
						style={{
							color: theme.colors.textSecondary,
							fontSize: bodySize,
							maxWidth: 280,
							lineHeight: 1.6,
							flexShrink: 0,
						}}
					>
						{description}
					</motion.p>
				)}

				{infoText && (
					<motion.div
						initial={{ opacity: 0, y: 8 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.4, delay: 0.3 }}
						className="w-full flex items-start gap-2 rounded-3xl"
						style={{
							background: theme.colors.primaryHover,
							padding: "10px 16px",
							flexShrink: 0,
						}}
					>
						{InfoIcon && (
							<span className="shrink-0 flex items-center pt-1">
								<InfoIcon width={15} height={15} color={theme.colors.primaryBrand} />
							</span>
						)}
						<p
							className="leading-relaxed font-semibold"
							style={{ color: theme.colors.primaryBrand, fontSize: bodySize }}
						>
							{infoText}
						</p>
					</motion.div>
				)}
			</div>
		</div>
	);
};

export default EmptyDetailsStateComponent;
