import { useCallback, useEffect, useRef, useState } from "react";
import MonthCard from "./MonthCard";
import { useTheme } from "@innomate/theme";

const MonthList = ({ selected, onSelect, months }) => {
	const { theme } = useTheme();
	const listRef = useRef(null);
	const [atTop, setAtTop] = useState(true);
	const [atBottom, setAtBottom] = useState(false);

	const onScroll = useCallback(() => {
		const el = listRef.current;
		if (!el) return;
		setAtTop(el.scrollTop < 8);
		setAtBottom(el.scrollTop + el.clientHeight >= el.scrollHeight - 8);
	}, []);

	useEffect(() => {
		onScroll();
	}, [onScroll]);

	return (
		/*
		 * This div must be `flex:1` to consume the height left inside the card
		 * after the card header.  The card wrapper is display:flex + column,
		 * so flex:1 here works correctly.
		 *
		 * `minHeight:0` is mandatory — without it the flex child's minimum
		 * height defaults to `auto` (content size) and the list overflows
		 * the card instead of scrolling.
		 *
		 * `position:relative` anchors the absolute fade overlays.
		 * `overflow:hidden` clips those overlays to the card boundary.
		 */
		<div
			style={{
				flex: 1,
				minHeight: 0,
				position: "relative",
				overflow: "hidden",
				display: "flex",
				flexDirection: "column",
			}}
		>
			{/* Top fade */}
			<div
				style={{
					position: "absolute",
					top: 0,
					left: 0,
					right: 0,
					height: 28,
					zIndex: 2,
					pointerEvents: "none",
					background: `linear-gradient(to bottom, ${theme.colors.card1} 0%, transparent 100%)`,
					opacity: atTop ? 0 : 1,
					transition: "opacity 0.2s",
				}}
			/>

			{/*
			 * The ONLY scrollable element — isolated from the parent.
			 * `flex:1 + minHeight:0` makes it fill the remaining space
			 * exactly and scroll its content rather than growing the parent.
			 */}
			<div
				ref={listRef}
				onScroll={onScroll}
				style={{
					flex: 1,
					minHeight: 0,
					overflowY: "auto",
					overflowX: "hidden",
					padding: "10px 12px 12px",
					display: "flex",
					flexDirection: "column",
					gap: 7,
					scrollbarWidth: "thin",
					scrollbarColor: `${theme.colors.primaryBrand}44 transparent`,
				}}
			>
				{months.map((m, i) => (
					<MonthCard key={i} month={m} selected={selected === i} onClick={() => onSelect(i)} />
				))}
			</div>

			{/* Bottom fade */}
			<div
				style={{
					position: "absolute",
					bottom: 0,
					left: 0,
					right: 0,
					height: 32,
					zIndex: 2,
					pointerEvents: "none",
					background: `linear-gradient(to top, ${theme.colors.card1} 0%, transparent 100%)`,
					opacity: atBottom ? 0 : 1,
					transition: "opacity 0.2s",
				}}
			/>
		</div>
	);
};

export default MonthList;
