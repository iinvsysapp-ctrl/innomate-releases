import { useRef, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { current } from "@reduxjs/toolkit";
import useBreakpoint from "../../hooks/useBreakpoint";
import { FONT } from "../../config/fontConfig";
import { useTheme } from "@innomate/theme";
import { CircleCancelIcon } from "@packages/shared";

const ROW_GAP_MOBILE = 12; // gap on mobile
const ROW_GAP_DESKTOP = 20; // gap on md+
const CONNECTOR_W = 90;

const HierarchyInputRow = ({
	index,
	item,
	onRemove,
	onChangeText,
	onAdd,
	paddingLeft,
	rowHeight,
	autoFocus,
}) => {
	const cardRef = useRef(null);
	const [rowGap, setRowGap] = useState(ROW_GAP_DESKTOP);
	const [isRemoving, setIsRemoving] = useState(false);
	const { theme } = useTheme();
	const [isFocused, setIsFocused] = useState(false);
	const inputRef = useRef(null);
	const handleRemoveClick = () => {
		setIsRemoving(true);

		onRemove(item.id);
	};
	useEffect(() => {
		const measure = () => {
			if (cardRef.current) {
				setRowGap(window.innerWidth >= 768 ? ROW_GAP_DESKTOP : ROW_GAP_MOBILE);
			}
		};
		measure();
		window.addEventListener("resize", measure);
		return () => window.removeEventListener("resize", measure);
	}, []);
	const [height, setHeight] = useState(rowHeight);
	useEffect(() => {
		if (autoFocus && inputRef.current) {
			inputRef.current.focus();
		}
	}, [autoFocus]);
	useEffect(() => {
		const measure = () => {
			if (cardRef.current) {
				setHeight(cardRef.current.offsetHeight);
			}
		};

		measure();

		const resizeObserver = new ResizeObserver(measure);
		if (cardRef.current) resizeObserver.observe(cardRef.current);

		return () => resizeObserver.disconnect();
	}, []);
	const width = useBreakpoint();

	let connectorLeft;
	let RADIUS = 20;

	if (width < 640) {
		// small screens
		connectorLeft = index > 0 ? paddingLeft - height * 1 : 0;
		RADIUS = 10;
	} else if (width < 1024) {
		// medium screens
		connectorLeft = index > 0 ? paddingLeft - height * 1 : 0;
		RADIUS = 10;
	} else {
		// large screens
		connectorLeft = index > 0 ? paddingLeft - height * 1 : 0;
		RADIUS = 20;
	}

	// SVG recalculates from actual measured values
	const TOTAL_H = height + rowGap;
	const VERT_STOP = TOTAL_H - RADIUS;
	const PATH_START_X = CONNECTOR_W / 2;
	const PATH_END_X = CONNECTOR_W;
	const SVG_PATH = `M${PATH_START_X} 0 V${VERT_STOP} A${RADIUS} ${RADIUS} 0 0 0 ${PATH_START_X + RADIUS} ${TOTAL_H} H${PATH_END_X}`;

	const connectorTop = -(rowGap + height / 2);

	const handleKeyDown = (e) => {
		if (e.key === "Enter" && onAdd) onAdd(index);
	};
	const cardBg = isFocused
		? `linear-gradient(${theme.colors.activeCard}, ${theme.colors.activeCard}), ${theme.colors.card}`
		: theme.colors.card;
	return (
		<motion.div
			initial={{ opacity: 0, y: -20, scale: 0.95 }}
			animate={isRemoving ? { opacity: 0, y: -20, scale: 0.95 } : { opacity: 1, y: 0, scale: 1 }}
			transition={{ duration: 0.25 }}
			style={{
				position: "relative",
				paddingLeft,
			}}
		>
			{/* ── SVG Connector ────────────────────────────────────────────────── */}
			{index > 0 && (
				<motion.div
					initial={{ opacity: 0 }}
					animate={{ opacity: isRemoving ? 0 : 1 }}
					transition={{ duration: 0.25 }}
					style={{
						position: "absolute",
						left: connectorLeft,
						top: connectorTop,
						width: CONNECTOR_W,
						height: TOTAL_H,
						pointerEvents: "none",
						zIndex: 0,
					}}
				>
					<svg width={CONNECTOR_W} height={TOTAL_H} style={{ overflow: "visible" }}>
						<path
							d={SVG_PATH}
							stroke={isFocused ? theme.colors.primary : theme.colors.divider}
							strokeWidth={2.5}
							fill="none"
							strokeLinecap="round"
							strokeLinejoin="round"
						/>
					</svg>
				</motion.div>
			)}

			{/* ── Input Card — height via Tailwind responsive classes ───────────── */}

			<div
				ref={cardRef}
				className="flex items-center gap-3 w-full relative
   h-15 md:h-18 caret-black dark:caret-white
   rounded-2xl md:rounded-[20px] lg:rounded-3xl"
				style={{
					background: cardBg, // ✅ activeCard blended ON TOP of solid card
					backgroundBlendMode: "normal",
					boxShadow: "0 2px 20px 0 rgba(0,0,0,0.06)",
					paddingLeft: 16,
					paddingRight: 16,
					marginBottom: 16,
					position: "relative",
					zIndex: 1,
				}}
			>
				{/* Number Badge */}
				<div
					className="hidden lg:flex items-center justify-center rounded-full font-semibold shrink-0
             w-7 h-7 md:w-8 md:h-8 lg:w-9 lg:h-9"
					style={{
						background: isFocused ? theme.colors.avatarActive : theme.colors.avatarInactive,
						color: isFocused ? theme.colors.textOnPrimary : theme.colors.primary,
						transition: "background 0.2s ease",
					}}
				>
					{String(index + 1).padStart(2, "0")}
				</div>

				{/* Text Input */}
				<input
					type="text"
					ref={inputRef}
					value={item.value}
					onChange={(e) => onChangeText && onChangeText(e.target.value, index)}
					onKeyDown={handleKeyDown}
					placeholder={`Type name for Level ${index + 1}`}
					maxLength={15}
					onFocus={() => setIsFocused(true)}
					onBlur={() => setIsFocused(false)}
					className="flex-1 min-w-0 bg-transparent font-medium"
					style={{
						color: theme.colors.text,
						fontSize: FONT.BASE,
						border: "none",
						"--placeholder-color": theme.colors.textSecondary,
					}}
				/>

				{/* Remove Button */}
				{index > 0 && (
					<button
						onClick={handleRemoveClick}
						className="flex items-center justify-center rounded-full shrink-0
             w-6 h-6 md:w-7 md:h-7 cursor-pointer"
					>
						<CircleCancelIcon
							size={25}
							bgColor={theme.colors.icon.cancelIconbg}
							iconColor={theme.colors.icon.cancelIconColor}
						/>
					</button>
				)}
			</div>
		</motion.div>
	);
};

export default HierarchyInputRow;
