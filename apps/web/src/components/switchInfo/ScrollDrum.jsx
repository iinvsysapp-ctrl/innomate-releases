import { pad2, useTheme, elementProps } from "@packages/shared";
import { useCallback, useEffect, useRef } from "react";
const ITEM_H = 44;
const ScrollDrum = ({ items, value, onChange, width = 58, brandColor = "#C9A35F" }) => {
	const { theme } = useTheme();
	const listRef = useRef(null);
	const isDragging = useRef(false);
	const startY = useRef(0);
	const startTop = useRef(0);
	const snapTimer = useRef(null);
	const selectedIdx = items.indexOf(value);

	useEffect(() => {
		if (!isDragging.current && listRef.current) {
			listRef.current.scrollTop = selectedIdx * ITEM_H;
		}
	}, [selectedIdx]);

	const snapToNearest = useCallback(() => {
		if (!listRef.current) return;
		const idx = Math.round(listRef.current.scrollTop / ITEM_H);
		const clamped = Math.max(0, Math.min(items.length - 1, idx));
		listRef.current.scrollTop = clamped * ITEM_H;
		if (items[clamped] !== value) onChange(items[clamped]);
	}, [items, value, onChange]);

	const scheduleSnap = () => {
		clearTimeout(snapTimer.current);
		snapTimer.current = setTimeout(snapToNearest, 100);
	};

	return (
		<div
          {...elementProps("ScrollDrum_Container")}
			className="relative select-none shrink-0"
			style={{ width, height: ITEM_H * 3 }}
			onMouseMove={(e) => {
				if (isDragging.current)
					listRef.current.scrollTop = startTop.current + (startY.current - e.clientY);
			}}
			onMouseUp={() => {
				isDragging.current = false;
				snapToNearest();
			}}
			onMouseLeave={() => {
				if (isDragging.current) {
					isDragging.current = false;
					snapToNearest();
				}
			}}
		>
			{/* Selection highlight */}
			<div
				className="pointer-events-none absolute left-0 right-0 z-10 rounded-lg"
				style={{
					top: ITEM_H,
					height: ITEM_H,
					borderTop: `1.5px solid ${brandColor}`,
					borderBottom: `1.5px solid ${brandColor}`,
					background: `${brandColor}18`,
				}}
			/>
			{/* Top fade */}
			{/* <div
				className="pointer-events-none absolute top-0 left-0 right-0 z-10"
				style={{ height: ITEM_H, background: "linear-gradient(to bottom,#fff 40%,transparent)" }}
			/> */}
			{/* Bottom fade */}
			{/* <div
				className="pointer-events-none absolute bottom-0 left-0 right-0 z-10"
				style={{ height: ITEM_H, background: "linear-gradient(to top,#fff 40%,transparent)" }}
			/> */}
			<div
				ref={listRef}
				onScroll={scheduleSnap}
				onMouseDown={(e) => {
					isDragging.current = true;
					startY.current = e.clientY;
					startTop.current = listRef.current.scrollTop;
					e.preventDefault();
				}}
				onTouchStart={(e) => {
					isDragging.current = true;
					startY.current = e.touches[0].clientY;
					startTop.current = listRef.current.scrollTop;
				}}
				onTouchMove={(e) => {
					listRef.current.scrollTop = startTop.current + (startY.current - e.touches[0].clientY);
				}}
				onTouchEnd={() => {
					isDragging.current = false;
					snapToNearest();
				}}
				className="h-full cursor-grab"
				style={{ overflowY: "scroll", scrollbarWidth: "none", msOverflowStyle: "none" }}
			>
				<div style={{ height: ITEM_H }} />
				{items.map((item, i) => {
					const sel = item === value;
					return (
						<div
							key={i}
							onClick={() => {
								listRef.current.scrollTop = i * ITEM_H;
								onChange(item);
							}}
							className="flex items-center justify-center cursor-pointer transition-all duration-100"
							style={{
								height: ITEM_H,
								fontSize: sel ? 21 : 16,
								fontWeight: sel ? 700 : 400,
								color: sel ? brandColor : theme.colors.textPrimary,
							}}
						>
							{typeof item === "number" ? pad2(item) : item}
						</div>
					);
				})}
				<div style={{ height: ITEM_H }} />
			</div>
		</div>
	);
};

export default ScrollDrum;
