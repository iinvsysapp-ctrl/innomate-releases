import { useRef, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { current } from "@reduxjs/toolkit";
import useBreakpoint from "../../hooks/useBreakpoint";
import { FONT } from "../../config/fontConfig";

const ROW_GAP_MOBILE = 12; // gap on mobile
const ROW_GAP_DESKTOP = 20; // gap on md+
const CONNECTOR_W = 90;

const XIcon = () => (
	<svg
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth={2.5}
		className="w-3.5 h-3.5"
	>
		<line x1="18" y1="6" x2="6" y2="18" />
		<line x1="6" y1="6" x2="18" y2="18" />
	</svg>
);

const HierarchyInputRow = ({
	index,
	item,
	onRemove,
	onChangeText,
	onAdd,
	paddingLeft,
	rowHeight,
}) => {
	const cardRef = useRef(null);
	const [rowGap, setRowGap] = useState(ROW_GAP_DESKTOP);
	const [isRemoving, setIsRemoving] = useState(false);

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
							stroke="#CCBFB2"
							strokeWidth={2}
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
				className="flex items-center gap-3 w-full relative z-1000
             h-[60px] md:h-[72px] 
             rounded-[16px] md:rounded-[20px] lg:rounded-[24px]"
				style={{
					background: "#fff",
					border: "1.5px solid #ede8df",
					boxShadow: "0 2px 20px 0 rgba(0,0,0,0.06)",
					paddingLeft: 16,
					paddingRight: 16,
					marginBottom: 16,
				}}
			>
				{/* Number Badge */}
				<div
					className="hidden lg:flex items-center justify-center rounded-full font-semibold flex-shrink-0
           w-[28px] h-[28px] 
           md:w-[32px] md:h-[32px] 
           lg:w-[36px] lg:h-[36px]"
					style={{
						background: index === 0 ? "transparent" : "#c9a84c",
						color: index === 0 ? "#c9a84c" : "#fff",
						border: index === 0 ? "1.5px solid #c9a84c" : "none",
					}}
				>
					{String(index + 1).padStart(2, "0")}
				</div>

				{/* Text Input */}
				<input
					type="text"
					value={item.value}
					onChange={(e) => onChangeText && onChangeText(e.target.value, index)}
					onKeyDown={handleKeyDown}
					placeholder={`Type name for Level ${index + 1}`}
					maxLength={15}
					className="flex-1 min-w-0 outline-none bg-transparent font-medium"
					style={{ color: "#1C1C1E", fontSize: FONT.BASE, fontFamily: "'DM Sans', sans-serif" }}
				/>

				{/* Remove Button */}
				{index > 0 && (
					<button
						onClick={handleRemoveClick}
						className="flex items-center justify-center rounded-full flex-shrink-0
             w-[24px] h-[24px] md:w-[28px] md:h-[28px]"
						style={{
							background: "rgba(229, 115, 115, 0.08)",
							color: "#E57373",
						}}
					>
						<XIcon />
					</button>
				)}
			</div>
		</motion.div>
	);
};

export default HierarchyInputRow;
