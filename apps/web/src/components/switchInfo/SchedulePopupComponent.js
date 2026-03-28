// /**
//  * SchedulePopUpComponent.jsx  (Web — React + Tailwind CSS)
//  *
//  * Matches the mobile SchedulePopUpComponent exactly:
//  *  • Scrollable drum-roll time pickers (Hours / Minutes / AM-PM) for Start & End time
//  *  • Day-of-week selector circles
//  *  • Repeat every week checkbox
//  *  • Duration auto-calculated from start → end time
//  *  • Save / Delete buttons
//  *  • Slide-up animation, backdrop dismiss
//  *
//  * Theme: theme.colors from useTheme()
//  */

// import React, { useState, useEffect, useRef, useCallback } from "react";
// import { useTheme } from "@packages/shared";

// // ─── helpers ─────────────────────────────────────────────────────────────────
// const generate_Hours = () =>
// 	Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, "0"));

// const generate_Minutes = () =>
// 	Array.from({ length: 60 }, (_, i) => String(i).padStart(2, "0"));

// const AMPM_LIST = ["AM", "PM"];
// const DAYS = ["S", "M", "T", "W", "T", "F", "S"];
// const DAY_FULL = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// function to24(hour, minute, meridiem) {
// 	let h = Number(hour);
// 	if (meridiem === "PM" && h !== 12) h += 12;
// 	if (meridiem === "AM" && h === 12) h = 0;
// 	return h * 60 + Number(minute);
// }

// function calcDuration(sh, sm, sa, eh, em, ea) {
// 	const startMins = to24(sh, sm, sa);
// 	let endMins = to24(eh, em, ea);
// 	if (endMins <= startMins) endMins += 12 * 60; // cross midnight / same = wrap
// 	const diff = endMins - startMins;
// 	return { hours: Math.floor(diff / 60), minutes: diff % 60 };
// }

// // ─── Drum-Roll Scroll Picker ──────────────────────────────────────────────────
// const ITEM_H = 44; // px per item
// const VISIBLE = 3; // items visible at once

// const ScrollDrum = ({ items, value, onChange, colors, width = 64 }) => {
// 	const listRef = useRef(null);
// 	const isDragging = useRef(false);
// 	const startY = useRef(0);
// 	const startScrollTop = useRef(0);

// 	const selectedIdx = items.indexOf(value);

// 	// Scroll to selected on mount / value change (if not user-dragging)
// 	useEffect(() => {
// 		if (!isDragging.current && listRef.current) {
// 			listRef.current.scrollTop = selectedIdx * ITEM_H;
// 		}
// 	}, [selectedIdx]);

// 	const snapToNearest = useCallback(() => {
// 		if (!listRef.current) return;
// 		const idx = Math.round(listRef.current.scrollTop / ITEM_H);
// 		const clamped = Math.max(0, Math.min(items.length - 1, idx));
// 		listRef.current.scrollTop = clamped * ITEM_H;
// 		onChange(items[clamped]);
// 	}, [items, onChange]);

// 	const handleScroll = () => {
// 		// debounce snap
// 		clearTimeout(listRef.current._snap);
// 		listRef.current._snap = setTimeout(snapToNearest, 120);
// 	};

// 	// touch drag
// 	const onTouchStart = (e) => {
// 		isDragging.current = true;
// 		startY.current = e.touches[0].clientY;
// 		startScrollTop.current = listRef.current.scrollTop;
// 	};
// 	const onTouchMove = (e) => {
// 		const dy = startY.current - e.touches[0].clientY;
// 		listRef.current.scrollTop = startScrollTop.current + dy;
// 	};
// 	const onTouchEnd = () => {
// 		isDragging.current = false;
// 		snapToNearest();
// 	};

// 	// mouse drag
// 	const onMouseDown = (e) => {
// 		isDragging.current = true;
// 		startY.current = e.clientY;
// 		startScrollTop.current = listRef.current.scrollTop;
// 	};
// 	const onMouseMove = (e) => {
// 		if (!isDragging.current) return;
// 		const dy = startY.current - e.clientY;
// 		listRef.current.scrollTop = startScrollTop.current + dy;
// 	};
// 	const onMouseUp = () => {
// 		isDragging.current = false;
// 		snapToNearest();
// 	};

// 	const containerH = ITEM_H * VISIBLE;
// 	const paddingItems = Math.floor(VISIBLE / 2);

// 	return (
// 		<div
// 			style={{ width, position: "relative", height: containerH, flexShrink: 0 }}
// 			className="select-none"
// 		>
// 			<div
// 				className="pointer-events-none absolute left-0 right-0 z-10"
// 				style={{
// 					top: paddingItems * ITEM_H,
// 					height: ITEM_H,
// 					borderTop: `1.5px solid ${colors.divider1}`,
// 					borderBottom: `1.5px solid ${colors.divider1}`,
// 				}}
// 			/>
// 			<div
// 				ref={listRef}
// 				onScroll={handleScroll}
// 				onMouseDown={onMouseDown}
// 				onMouseMove={onMouseMove}
// 				onMouseUp={onMouseUp}
// 				onMouseLeave={onMouseUp}
// 				onTouchStart={onTouchStart}
// 				onTouchMove={onTouchMove}
// 				onTouchEnd={onTouchEnd}
// 				className="overflow-y-scroll hide-scrollbar"
// 				style={{
// 					height: containerH,
// 					scrollbarWidth: "none",
// 					msOverflowStyle: "none",
// 					cursor: "grab",
// 				}}
// 			>
// 				{/* top padding */}
// 				{Array.from({ length: paddingItems }).map((_, i) => (
// 					<div key={`pt${i}`} style={{ height: ITEM_H }} />
// 				))}
// 				{items.map((item, i) => {
// 					const isSel = item === value;
// 					return (
// 						<div
// 							key={item}
// 							onClick={() => {
// 								listRef.current.scrollTop = i * ITEM_H;
// 								onChange(item);
// 							}}
// 							className="flex items-center justify-center cursor-pointer transition-all duration-150"
// 							style={{
// 								height: ITEM_H,
// 								fontSize: isSel ? 20 : 16,
// 								fontWeight: isSel ? 700 : 400,
// 								color: isSel ? colors.textPrimary : colors.textSecondary,
// 								opacity: isSel ? 1 : 0.45,
// 							}}
// 						>
// 							{item}
// 						</div>
// 					);
// 				})}
// 				{/* bottom padding */}
// 				{Array.from({ length: paddingItems }).map((_, i) => (
// 					<div key={`pb${i}`} style={{ height: ITEM_H }} />
// 				))}
// 			</div>
// 		</div>
// 	);
// };

// // ─── Time Picker Row (Label + H : M + AMPM) ───────────────────────────────────
// const TimePicker = ({ label, hours, minutes, ampm, onHours, onMinutes, onAMPM, colors }) => (
// 	<div className="flex flex-col gap-1">
// 		<p className="text-[13px] font-bold mb-1" style={{ color: colors.textSecondary }}>
// 			{label}
// 		</p>
// 		<div className="flex items-center gap-1">
// 			<ScrollDrum
// 				items={generate_Hours()}
// 				value={hours}
// 				onChange={onHours}
// 				colors={colors}
// 				width={52}
// 			/>
// 			<span className="text-xl font-bold pb-0.5" style={{ color: colors.textPrimary }}>
// 				:
// 			</span>
// 			<ScrollDrum
// 				items={generate_Minutes()}
// 				value={minutes}
// 				onChange={onMinutes}
// 				colors={colors}
// 				width={52}
// 			/>
// 			<ScrollDrum items={AMPM_LIST} value={ampm} onChange={onAMPM} colors={colors} width={48} />
// 		</div>
// 	</div>
// );

// // ─── Day Circle ───────────────────────────────────────────────────────────────
// const DayCircle = ({ label, selected, onClick, colors }) => (
// 	<button
// 		type="button"
// 		onClick={onClick}
// 		className="w-10 h-10 rounded-full flex items-center justify-center text-[13px] font-bold transition-all duration-150 flex-shrink-0"
// 		style={{
// 			backgroundColor: selected ? colors.primaryBrand : "transparent",
// 			border: `1.5px solid ${selected ? colors.primaryBrand : colors.border}`,
// 			color: selected ? "#fff" : colors.textSecondary,
// 		}}
// 	>
// 		{label}
// 	</button>
// );

// // ─── MAIN COMPONENT ───────────────────────────────────────────────────────────
// const SchedulePopUpComponent = ({
// 	onClose,
// 	data = {},
// 	scheduledata = [],
// 	appid,
// 	save,
// 	todelete,
// 	createSchedule = true,
// 	max_alaram = 10,
// 	CurrentHours = 8,
// 	currentMinutes = 30,
// 	currentAMPM = "PM",
// 	endHours: initEndH = 8,
// 	endMinutes: initEndM = 30,
// 	endAMPM: initEndAMPM = "PM",
// }) => {
// 	const { theme } = useTheme();
// 	const colors = theme.colors;

// 	const pad2 = (n) => String(n).padStart(2, "0");

// 	// ── Time state ──────────────────────────────────────────────────────────
// 	const [startH, setStartH] = useState(pad2(CurrentHours));
// 	const [startM, setStartM] = useState(pad2(currentMinutes));
// 	const [startAP, setStartAP] = useState(currentAMPM);

// 	const [endH, setEndH] = useState(pad2(initEndH));
// 	const [endM, setEndM] = useState(pad2(initEndM));
// 	const [endAP, setEndAP] = useState(initEndAMPM);

// 	// ── Day / Repeat / Duration ─────────────────────────────────────────────
// 	const [weekdays, setWeekdays] = useState(data?.weekdays || []);
// 	const [repeat, setRepeat] = useState(data?.repeat || false);
// 	const [dur, setDur] = useState({ hours: 0, minutes: 0 });

// 	const [visible, setVisible] = useState(false);

// 	// slide-in
// 	useEffect(() => {
// 		requestAnimationFrame(() => setVisible(true));
// 	}, []);

// 	// recalc duration whenever times change
// 	useEffect(() => {
// 		const d = calcDuration(startH, startM, startAP, endH, endM, endAP);
// 		setDur(d);
// 	}, [startH, startM, startAP, endH, endM, endAP]);

// 	const toggleDay = (i) => {
// 		setWeekdays((prev) => (prev.includes(i) ? prev.filter((d) => d !== i) : [...prev, i]));
// 	};

// 	const handleClose = () => {
// 		setVisible(false);
// 		setTimeout(() => onClose?.(), 280);
// 	};

// 	const handleSave = () => {
// 		if (dur.hours === 0 && dur.minutes === 0) return;
// 		if (weekdays.length === 0) return;

// 		const heatingduration = dur.hours * 60 + dur.minutes;
// 		const updated = {
// 			...data,
// 			heatingduration,
// 			weekdays: [...weekdays],
// 			repeat: weekdays.length > 0 ? repeat : false,
// 			synced: false,
// 			toggle: true,
// 			enable_disable: 1,
// 		};
// 		save?.(updated, data?.index, updated?.id);
// 	};

// 	const handleDelete = () => todelete?.(data?.index, data?.id);

// 	const saveDisabled = (dur.hours === 0 && dur.minutes === 0) || weekdays.length === 0;

// 	return (
// 		<>
// 			{/* Hide scrollbar globally for drum pickers */}
// 			<style>{`.hide-scrollbar::-webkit-scrollbar{display:none}`}</style>

// 			{/* Backdrop */}
// 			<div
// 				className="fixed inset-0 z-40 transition-opacity duration-300"
// 				style={{
// 					backgroundColor: visible ? "rgba(0,0,0,0.35)" : "rgba(0,0,0,0)",
// 				}}
// 				onClick={handleClose}
// 			/>

// 			{/* Sheet */}
// 			<div
// 				className="fixed left-0 right-0 bottom-0 z-50 transition-transform duration-300"
// 				style={{
// 					transform: visible ? "translateY(0)" : "translateY(100%)",
// 					borderTopLeftRadius: 28,
// 					borderTopRightRadius: 28,
// 					background: colors.secondary,
// 					maxHeight: "92vh",
// 					overflowY: "auto",
// 				}}
// 			>
// 				{/* Close button */}
// 				<button
// 					onClick={handleClose}
// 					className="absolute -top-12 left-1/2 -translate-x-1/2 w-10 h-10 rounded-full flex items-center justify-center shadow-lg z-50"
// 					style={{ background: colors.secondary }}
// 				>
// 					<svg width="18" height="18" viewBox="0 0 24 24" fill="none">
// 						<path
// 							d="M18 6L6 18M6 6l12 12"
// 							stroke={colors.textPrimary}
// 							strokeWidth="2.2"
// 							strokeLinecap="round"
// 						/>
// 					</svg>
// 				</button>

// 				<div className="px-6 pt-6 pb-10">
// 					{/* Title */}
// 					<h2
// 						className="text-xl font-extrabold text-center mb-6"
// 						style={{ color: colors.textPrimary }}
// 					>
// 						{createSchedule ? "Add Schedule" : "Edit Schedule"}
// 					</h2>

// 					{/* ── Time Pickers ── */}
// 					<div className="flex gap-6 justify-between mb-6">
// 						{/* divider line between the two sections */}
// 						<TimePicker
// 							label="Start time"
// 							hours={startH}
// 							minutes={startM}
// 							ampm={startAP}
// 							onHours={setStartH}
// 							onMinutes={setStartM}
// 							onAMPM={setStartAP}
// 							colors={colors}
// 						/>
// 						<div className="w-px self-stretch" style={{ background: colors.divider1 }} />
// 						<TimePicker
// 							label="End time"
// 							hours={endH}
// 							minutes={endM}
// 							ampm={endAP}
// 							onHours={setEndH}
// 							onMinutes={setEndM}
// 							onAMPM={setEndAP}
// 							colors={colors}
// 						/>
// 					</div>

// 					{/* ── Set Day ── */}
// 					<p className="text-[15px] font-bold mb-3" style={{ color: colors.textPrimary }}>
// 						Set Day
// 					</p>
// 					<div className="flex gap-2 flex-wrap mb-5">
// 						{DAYS.map((d, i) => (
// 							<DayCircle
// 								key={`${d}-${i}`}
// 								label={d}
// 								selected={weekdays.includes(i)}
// 								onClick={() => toggleDay(i)}
// 								colors={colors}
// 							/>
// 						))}
// 					</div>

// 					{/* ── Repeat every week ── */}
// 					{weekdays.length > 0 && (
// 						<label className="flex items-center gap-3 cursor-pointer mb-4">
// 							<div
// 								className="w-5 h-5 rounded flex items-center justify-center border-2 transition-all flex-shrink-0"
// 								style={{
// 									borderColor: colors.primaryBrand,
// 									background: repeat ? colors.primaryBrand : "transparent",
// 								}}
// 								onClick={() => setRepeat(!repeat)}
// 							>
// 								{repeat && (
// 									<svg width="11" height="11" viewBox="0 0 12 12" fill="none">
// 										<path
// 											d="M2 6l3 3 5-5"
// 											stroke="#fff"
// 											strokeWidth="2"
// 											strokeLinecap="round"
// 											strokeLinejoin="round"
// 										/>
// 									</svg>
// 								)}
// 							</div>
// 							<span
// 								className="text-[14px] font-semibold"
// 								style={{ color: colors.textPrimary }}
// 								onClick={() => setRepeat(!repeat)}
// 							>
// 								Repeat every week
// 							</span>
// 						</label>
// 					)}

// 					{/* ── Duration ── */}
// 					<div className="flex gap-2 items-baseline mb-7">
// 						<span className="text-[14px] font-semibold" style={{ color: colors.textPrimary }}>
// 							Duration:
// 						</span>
// 						<span className="text-[14px]" style={{ color: colors.textSecondary }}>
// 							{dur.hours > 0 ? `${dur.hours}hrs ` : ""}
// 							{dur.minutes > 0 ? `${dur.minutes}min` : ""}
// 							{dur.hours === 0 && dur.minutes === 0 ? "0min" : ""}
// 						</span>
// 					</div>

// 					{/* ── Save button ── */}
// 					<button
// 						onClick={handleSave}
// 						disabled={saveDisabled}
// 						className="w-full py-4 rounded-2xl text-[15px] font-bold text-white mb-3 transition-opacity"
// 						style={{
// 							background: saveDisabled ? colors.cardPassive : colors.primaryBrand,
// 							color: saveDisabled ? colors.textSecondary : "#fff",
// 							cursor: saveDisabled ? "not-allowed" : "pointer",
// 							border: "none",
// 							fontFamily: "inherit",
// 						}}
// 					>
// 						Save
// 					</button>

// 					{/* ── Delete button (edit mode only) ── */}
// 					{!createSchedule && (
// 						<button
// 							onClick={handleDelete}
// 							className="w-full py-4 rounded-2xl text-[15px] font-bold transition-opacity"
// 							style={{
// 								background: "transparent",
// 								color: colors.textSecondary,
// 								border: "none",
// 								fontFamily: "inherit",
// 								cursor: "pointer",
// 							}}
// 						>
// 							Delete
// 						</button>
// 					)}
// 				</div>
// 			</div>
// 		</>
// 	);
// };

// export default SchedulePopUpComponent;
