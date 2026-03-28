/**
 * SchedulePopUpComponent.jsx  (Web — React + Tailwind CSS)
 */
import React, { useState, useEffect, useRef, useCallback } from "react";

const ITEM_H = 44;
const DAYS_SHORT = ["S", "M", "T", "W", "T", "F", "S"];

export function pad2(n) {
	return String(n).padStart(2, "0");
}

export function to24(hour, meridiem) {
	let h = Number(hour);
	if (meridiem === "PM" && h !== 12) h += 12;
	if (meridiem === "AM" && h === 12) h = 0;
	return h;
}

export function calcDuration(sh, sm, sa, eh, em, ea) {
	const startMins = to24(sh, sa) * 60 + Number(sm);
	let endMins = to24(eh, ea) * 60 + Number(em);
	if (endMins <= startMins) endMins += 24 * 60;
	const diff = endMins - startMins;
	return { hours: Math.floor(diff / 60), minutes: diff % 60 };
}

// ── Drum Scroll Picker ────────────────────────────────────────────────────────
export const ScrollDrum = ({ items, value, onChange, width = 58, brandColor }) => {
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
			className="relative select-none flex-shrink-0"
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
			<div
				className="pointer-events-none absolute left-0 right-0 z-10"
				style={{
					top: ITEM_H,
					height: ITEM_H,
					borderTop: `1.5px solid ${brandColor}`,
					borderBottom: `1.5px solid ${brandColor}`,
					background: `${brandColor}15`,
					borderRadius: 8,
				}}
			/>
			<div
				className="pointer-events-none absolute top-0 left-0 right-0 z-10"
				style={{ height: ITEM_H, background: "linear-gradient(to bottom,#fff 40%,transparent)" }}
			/>
			<div
				className="pointer-events-none absolute bottom-0 left-0 right-0 z-10"
				style={{ height: ITEM_H, background: "linear-gradient(to top,#fff 40%,transparent)" }}
			/>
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
				style={{
					height: "100%",
					overflowY: "scroll",
					scrollbarWidth: "none",
					msOverflowStyle: "none",
					cursor: "grab",
				}}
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
							className="flex items-center justify-center cursor-pointer"
							style={{
								height: ITEM_H,
								fontSize: sel ? 21 : 16,
								fontWeight: sel ? 700 : 400,
								color: sel ? brandColor : "#C8C3BB",
								transition: "all .1s",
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

// ── Time Picker ───────────────────────────────────────────────────────────────
export const TimePicker = ({ label, h, m, ampm, onChange, brandColor }) => {
	const hours = Array.from({ length: 12 }, (_, i) => i + 1);
	const minutes = Array.from({ length: 60 }, (_, i) => i);
	return (
		<div className="flex flex-col items-center gap-2">
			<span className="text-[13px] font-semibold text-[#8A8A8E]">{label}</span>
			<div className="flex items-center gap-1">
				<ScrollDrum
					items={hours}
					value={h}
					onChange={(v) => onChange(v, m, ampm)}
					brandColor={brandColor}
					width={54}
				/>
				<span className="text-2xl font-bold pb-1" style={{ color: brandColor }}>
					:
				</span>
				<ScrollDrum
					items={minutes}
					value={m}
					onChange={(v) => onChange(h, v, ampm)}
					brandColor={brandColor}
					width={54}
				/>
				<ScrollDrum
					items={["AM", "PM"]}
					value={ampm}
					onChange={(v) => onChange(h, m, v)}
					brandColor={brandColor}
					width={52}
				/>
			</div>
		</div>
	);
};

// ── Main Component ────────────────────────────────────────────────────────────
const SchedulePopUpComponent = ({
	onClose,
	data = {},
	createSchedule = true,
	save,
	todelete,
	CurrentHours = 8,
	currentMinutes = 30,
	currentAMPM = "PM",
	endHours: initEH = 9,
	endMinutes: initEM = 30,
	endAMPM: initEA = "PM",
	brandColor = "#C9A35F",
}) => {
	const [startH, setStartH] = useState(CurrentHours);
	const [startM, setStartM] = useState(currentMinutes);
	const [startAP, setStartAP] = useState(currentAMPM);
	const [endH, setEndH] = useState(initEH);
	const [endM, setEndM] = useState(initEM);
	const [endAP, setEndAP] = useState(initEA);
	const [weekdays, setWeekdays] = useState(data?.weekdays || []);
	const [repeat, setRepeat] = useState(data?.repeat || false);
	const [visible, setVisible] = useState(false);

	useEffect(() => {
		requestAnimationFrame(() => setVisible(true));
	}, []);

	const dur = calcDuration(startH, startM, startAP, endH, endM, endAP);
	const saveDisabled = (dur.hours === 0 && dur.minutes === 0) || weekdays.length === 0;

	const toggleDay = (i) =>
		setWeekdays((p) => (p.includes(i) ? p.filter((d) => d !== i) : [...p, i]));

	const handleClose = () => {
		setVisible(false);
		setTimeout(() => onClose?.(), 280);
	};

	const handleSave = () => {
		if (saveDisabled) return;
		const heatingduration = dur.hours * 60 + dur.minutes;
		save?.(
			{
				...data,
				heatingduration,
				weekdays: [...weekdays],
				repeat: weekdays.length > 0 ? repeat : false,
				synced: false,
				toggle: true,
				enable_disable: 1,
			},
			data?.index,
			data?.id,
		);
	};

	return (
		<>
			<style>{`._drum::-webkit-scrollbar{display:none}`}</style>
			<div
				className="fixed inset-0 z-40 transition-opacity duration-300"
				style={{ backgroundColor: visible ? "rgba(0,0,0,0.35)" : "rgba(0,0,0,0)" }}
				onClick={handleClose}
			/>
			<div
				className="fixed left-0 right-0 bottom-0 z-50 transition-transform duration-300 overflow-y-auto"
				style={{
					transform: visible ? "translateY(0)" : "translateY(100%)",
					borderTopLeftRadius: 28,
					borderTopRightRadius: 28,
					background: "#fff",
					maxHeight: "92vh",
				}}
			>
				<button
					onClick={handleClose}
					className="absolute -top-12 left-1/2 -translate-x-1/2 w-10 h-10 rounded-full flex items-center justify-center shadow-lg z-50 bg-white"
				>
					<svg width="16" height="16" viewBox="0 0 24 24" fill="none">
						<path
							d="M18 6L6 18M6 6l12 12"
							stroke="#1C1C1E"
							strokeWidth="2.2"
							strokeLinecap="round"
						/>
					</svg>
				</button>
				<div className="px-6 pt-6 pb-10">
					<h2 className="text-xl font-extrabold text-center mb-6 text-[#1C1C1E]">
						{createSchedule ? "Add Schedule" : "Edit Schedule"}
					</h2>
					<div className="flex gap-4 justify-around mb-6">
						<TimePicker
							label="Start time"
							h={startH}
							m={startM}
							ampm={startAP}
							onChange={(h, m, a) => {
								setStartH(h);
								setStartM(m);
								setStartAP(a);
							}}
							brandColor={brandColor}
						/>
						<div className="w-px self-stretch bg-[#E0DAD2]" />
						<TimePicker
							label="End time"
							h={endH}
							m={endM}
							ampm={endAP}
							onChange={(h, m, a) => {
								setEndH(h);
								setEndM(m);
								setEndAP(a);
							}}
							brandColor={brandColor}
						/>
					</div>
					<p className="text-[15px] font-bold mb-3 text-[#1C1C1E]">Set Day</p>
					<div className="flex gap-2 flex-wrap mb-5">
						{DAYS_SHORT.map((d, i) => (
							<button
								key={i}
								onClick={() => toggleDay(i)}
								className="w-10 h-10 rounded-full text-[13px] font-bold transition-all duration-150 flex-shrink-0"
								style={{
									background: weekdays.includes(i) ? brandColor : "transparent",
									border: `1.5px solid ${weekdays.includes(i) ? brandColor : "#E0DAD2"}`,
									color: weekdays.includes(i) ? "#fff" : "#1C1C1E",
								}}
							>
								{d}
							</button>
						))}
					</div>
					{weekdays.length > 0 && (
						<label className="flex items-center gap-3 cursor-pointer mb-4">
							<div
								className="w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 transition-all"
								style={{ borderColor: brandColor, background: repeat ? brandColor : "transparent" }}
								onClick={() => setRepeat((r) => !r)}
							>
								{repeat && (
									<svg width="11" height="9" viewBox="0 0 12 10" fill="none">
										<path
											d="M1 5l3.5 3.5L11 1"
											stroke="#fff"
											strokeWidth="2"
											strokeLinecap="round"
											strokeLinejoin="round"
										/>
									</svg>
								)}
							</div>
							<span
								className="text-[14px] font-semibold text-[#1C1C1E]"
								onClick={() => setRepeat((r) => !r)}
							>
								Repeat every week
							</span>
						</label>
					)}
					<div className="flex gap-2 items-baseline mb-7">
						<span className="text-[14px] font-semibold text-[#1C1C1E]">Duration:</span>
						<span className="text-[14px] text-[#8A8A8E]">
							{dur.hours > 0 ? `${dur.hours}hrs ` : ""}
							{dur.minutes > 0 ? `${dur.minutes}min` : ""}
							{dur.hours === 0 && dur.minutes === 0 ? "0min" : ""}
						</span>
					</div>
					<button
						onClick={handleSave}
						disabled={saveDisabled}
						className="w-full py-4 rounded-2xl text-[15px] font-bold mb-3 transition-opacity"
						style={{
							background: saveDisabled ? "#D9C9A8" : brandColor,
							color: "#fff",
							border: "none",
							cursor: saveDisabled ? "not-allowed" : "pointer",
							fontFamily: "inherit",
							opacity: saveDisabled ? 0.7 : 1,
						}}
					>
						Save
					</button>
					{!createSchedule && (
						<button
							onClick={() => {
								todelete?.(data?.index, data?.id);
								handleClose();
							}}
							className="w-full py-4 rounded-2xl text-[15px] font-bold"
							style={{
								background: "transparent",
								color: "#8A8A8E",
								border: "none",
								fontFamily: "inherit",
								cursor: "pointer",
							}}
						>
							Delete
						</button>
					)}
				</div>
			</div>
		</>
	);
};

export default SchedulePopUpComponent;
