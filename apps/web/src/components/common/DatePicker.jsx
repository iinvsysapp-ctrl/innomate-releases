import { useState, useRef, useEffect } from "react";
import { elementProps } from "@packages/shared";
import { motion, AnimatePresence } from "framer-motion";

// ─── Constants ────────────────────────────────────────────────────────────────
const MONTHS = [
	"January",
	"February",
	"March",
	"April",
	"May",
	"June",
	"July",
	"August",
	"September",
	"October",
	"November",
	"December",
];
const DAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const MONTH_ABBR = MONTHS.map((m) => m.slice(0, 3));

// ─── Helpers ──────────────────────────────────────────────────────────────────
const pad = (n) => String(n).padStart(2, "0");
const isValidDate = (d) => d instanceof Date && !Number.isNaN(d.getTime());

const parseYmd = (value) => {
	const match = /^(\d{4})-(\d{2})-(\d{2})(?:$|[T\s])/.exec(value);
	if (!match) return null;
	const y = Number(match[1]);
	const m = Number(match[2]);
	const d = Number(match[3]);
	const parsed = new Date(y, m - 1, d);
	if (!isValidDate(parsed)) return null;
	if (parsed.getFullYear() !== y || parsed.getMonth() !== m - 1 || parsed.getDate() !== d) {
		return null;
	}
	return parsed;
};

const parseDmy = (value) => {
	const match = /^(\d{2})-(\d{2})-(\d{4})$/.exec(value);
	if (!match) return null;
	const d = Number(match[1]);
	const m = Number(match[2]);
	const y = Number(match[3]);
	const parsed = new Date(y, m - 1, d);
	if (!isValidDate(parsed)) return null;
	if (parsed.getFullYear() !== y || parsed.getMonth() !== m - 1 || parsed.getDate() !== d) {
		return null;
	}
	return parsed;
};

const toDate = (raw) => {
	if (!raw) return null;
	if (raw instanceof Date) return isValidDate(raw) ? raw : null;
	if (typeof raw === "string") {
		const fromKnownFormat = parseYmd(raw) || parseDmy(raw);
		if (fromKnownFormat) return fromKnownFormat;
		const parsed = new Date(raw);
		return isValidDate(parsed) ? parsed : null;
	}
	if (typeof raw === "number") {
		const parsed = new Date(raw);
		return isValidDate(parsed) ? parsed : null;
	}
	return null;
};

const formatDmy = (date) =>
	`${pad(date.getDate())}-${pad(date.getMonth() + 1)}-${date.getFullYear()}`;

const daysInMonth = (y, m) => new Date(y, m + 1, 0).getDate();
const firstDayOfMonth = (y, m) => {
	const d = new Date(y, m, 1).getDay();
	return d === 0 ? 6 : d - 1; // Monday = 0
};
const isSameDay = (a, b) =>
	isValidDate(a) &&
	isValidDate(b) &&
	a.getFullYear() === b.getFullYear() &&
	a.getMonth() === b.getMonth() &&
	a.getDate() === b.getDate();

const todayMidnight = () => {
	const t = new Date();
	t.setHours(0, 0, 0, 0);
	return t;
};

// ─── DatePickerModal ──────────────────────────────────────────────────────────
/**
 * @param {Object}    props
 * @param {boolean}   props.open        - Whether the modal is visible
 * @param {Date|null} props.value       - Controlled selected date
 * @param {Function}  props.onChange    - Callback: (Date | null) => void
 * @param {Function}  props.onClose     - Called when modal should close
 */
const DatePicker = ({ open, value, onChange, onClose }) => {
	const today = todayMidnight();
	const normalizedValue = toDate(value);

	// Internal cursor (month/year being viewed)
	const [cursor, setCursor] = useState(() => {
		const d = normalizedValue || today;
		return { y: d.getFullYear(), m: d.getMonth() };
	});

	// Picker overlay: null | "month" | "year"
	const [pickerTab, setPickerTab] = useState(null);
	const pickerOpen = pickerTab !== null;

	// Typed input
	const [inputVal, setInputVal] = useState(normalizedValue ? formatDmy(normalizedValue) : "");

	// Staged selection (not committed until Save)
	const [staged, setStaged] = useState(normalizedValue || null);

	const yearGridRef = useRef(null);

	// Sync when modal opens with a new external value
	useEffect(() => {
		if (open) {
			const d = normalizedValue || today;
			setCursor({ y: d.getFullYear(), m: d.getMonth() });
			setStaged(normalizedValue || null);
			setInputVal(normalizedValue ? formatDmy(normalizedValue) : "");
			setPickerTab(null);
		}
	}, [open]); // eslint-disable-line

	// Scroll selected year into view when year grid opens
	useEffect(() => {
		if (pickerTab === "year" && yearGridRef.current) {
			const sel = yearGridRef.current.querySelector("[data-selected='true']");
			if (sel) sel.scrollIntoView({ block: "center" });
		}
	}, [pickerTab]);

	// ── Month navigation ──────────────────────────────────────────────────────
	function navigate(delta) {
		setCursor((prev) => {
			let m = prev.m + delta;
			let y = prev.y;
			if (m > 11) {
				m = 0;
				y++;
			}
			if (m < 0) {
				m = 11;
				y--;
			}
			// Block navigating past current month
			const proposed = new Date(y, m, 1);
			const todayFirst = new Date(today.getFullYear(), today.getMonth(), 1);
			if (proposed > todayFirst) return prev;
			return { y, m };
		});
	}

	// ── Day selection ─────────────────────────────────────────────────────────
	function selectDay(day) {
		const d = new Date(cursor.y, cursor.m, day);
		d.setHours(0, 0, 0, 0);
		if (d > today) return;
		setStaged(d);
		setInputVal(formatDmy(d));
	}

	// ── Typed input handler ───────────────────────────────────────────────────
	function handleInput(raw) {
		// Strip non-digits, auto-insert dashes
		const digits = raw.replace(/\D/g, "").slice(0, 8);
		let formatted = digits.slice(0, 2);
		if (digits.length >= 3) formatted += "-" + digits.slice(2, 4);
		if (digits.length >= 5) formatted += "-" + digits.slice(4, 8);
		setInputVal(formatted);

		if (digits.length === 8) {
			const d = parseInt(digits.slice(0, 2), 10);
			const m = parseInt(digits.slice(2, 4), 10);
			const y = parseInt(digits.slice(4, 8), 10);
			const parsed = new Date(y, m - 1, d);
			parsed.setHours(0, 0, 0, 0);
			if (
				parsed.getDate() === d &&
				parsed.getMonth() === m - 1 &&
				parsed.getFullYear() === y &&
				parsed <= today
			) {
				setStaged(parsed);
				setCursor({ y, m: m - 1 });
			}
		}
	}

	// ── Save / Cancel ─────────────────────────────────────────────────────────
	function handleSave() {
		onChange(staged);
		onClose();
	}

	function handleCancel() {
		onClose();
	}

	// ── Month/Year picker ─────────────────────────────────────────────────────
	function selectMonth(idx) {
		// Block future months in the current year
		if (cursor.y === today.getFullYear() && idx > today.getMonth()) return;
		if (cursor.y > today.getFullYear()) return;
		setCursor((c) => ({ ...c, m: idx }));
		setPickerTab(null);
	}

	function selectYear(y) {
		let m = cursor.m;
		// If switching to today's year and current month is future, clamp
		if (y === today.getFullYear() && m > today.getMonth()) {
			m = today.getMonth();
		}
		setCursor({ y, m });
		setPickerTab("month"); // auto-switch to month after year pick
	}

	// ── Calendar grid data ────────────────────────────────────────────────────
	const startPad = firstDayOfMonth(cursor.y, cursor.m);
	const totalDays = daysInMonth(cursor.y, cursor.m);
	const todayObj = today;

	// Year range: 1900 → today's year
	const maxYear = today.getFullYear();
	const years = Array.from({ length: maxYear - 1900 + 1 }, (_, i) => maxYear - i);

	return (
		<AnimatePresence>
			{open && (
				// Backdrop
				<motion.div
					key="backdrop"
					initial={{ opacity: 0 }}
					animate={{ opacity: 1 }}
					exit={{ opacity: 0 }}
					transition={{ duration: 0.2 }}
					className="fixed inset-0 z-50 flex items-center justify-center p-4"
					style={{ background: "rgba(0,0,0,0.65)" }}
				>
					{/* Modal */}
					<motion.div
						{...elementProps("DatePicker_Modal")}
						key="modal"
						initial={{ opacity: 0, y: 20, scale: 0.96 }}
						animate={{ opacity: 1, y: 0, scale: 1 }}
						exit={{ opacity: 0, y: 20, scale: 0.96 }}
						transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
						className="w-full max-w-[360px] bg-[#1c1a18] border border-[#2e2c29]
                       rounded-[20px] overflow-hidden shadow-[0_32px_64px_rgba(0,0,0,0.7)]"
						onClick={(e) => e.stopPropagation()}
					>
						{/* ── Header ─────────────────────────────────────────────────── */}
						<div
							className="flex items-center justify-between px-5 py-5
                            border-b border-[#2e2c29]"
						>
							<span
								className="font-serif text-[20px] font-normal text-[#f0ede8]"
								style={{ fontFamily: "'Georgia', serif" }}
							>
								Select Date of Birth
							</span>
							<button
								{...elementProps("DatePicker_CloseButton")}
								onClick={handleCancel}
								className="w-7 h-7 rounded-full bg-[#2e2c29] flex items-center
                           justify-center text-[#7a7570] hover:bg-[#3a3835]
                           hover:text-[#f0ede8] transition-colors text-[13px]"
							>
								✕
							</button>
						</div>

						{/* ── Input ──────────────────────────────────────────────────── */}
						<div className="px-5 pt-5 pb-3">
							<label
								className="block mb-2 text-[10px] tracking-[0.14em]
                               uppercase text-[#7a7570]"
							>
								Pick a date
							</label>
							<div
								className="flex items-center bg-[#141210] border border-[#2e2c29]
                              rounded-[10px] px-4 py-3 focus-within:border-[#c9a84c]
                              transition-colors"
							>
								<input
									{...elementProps("DatePicker_Input")}
									type="text"
									value={inputVal}
									onChange={(e) => handleInput(e.target.value)}
									placeholder="DD-MM-YYYY"
									maxLength={10}
									className="flex-1 bg-transparent border-none outline-none
                             font-mono text-[14px] tracking-[0.06em] text-[#f0ede8]
                             placeholder-[#4a4744] caret-[#c9a84c]"
								/>
								<CalendarIcon />
							</div>
						</div>

						{/* ── Calendar View ───────────────────────────────────────────── */}
						<AnimatePresence mode="wait">
							{!pickerOpen ? (
								<motion.div
									key="calendar"
									initial={{ opacity: 0 }}
									animate={{ opacity: 1 }}
									exit={{ opacity: 0 }}
									transition={{ duration: 0.15 }}
									className="px-4 pb-2"
								>
									{/* Nav Row */}
									<div className="flex items-center justify-between mb-3">
										<button
											{...elementProps("DatePicker_Button1")}
											onClick={() => setPickerTab("month")}
											className="flex items-center gap-1.5 px-2 py-1 rounded-lg
                                 hover:bg-[#2e2c29] transition-colors"
										>
											<span
												style={{ fontFamily: "'Georgia', serif" }}
												className="text-[17px] text-[#f0ede8]"
											>
												{MONTHS[cursor.m]} {cursor.y}
											</span>
											<svg
												width="13"
												height="13"
												viewBox="0 0 24 24"
												fill="none"
												stroke="#c9a84c"
												strokeWidth="2.2"
												strokeLinecap="round"
											>
												<polyline points="6 9 12 15 18 9" />
											</svg>
										</button>

										<div className="flex gap-1">
											{/* Disable prev if at the very oldest month you want */}
											<NavBtn onClick={() => navigate(-1)}>
												<svg
													width="13"
													height="13"
													viewBox="0 0 24 24"
													fill="none"
													stroke="currentColor"
													strokeWidth="2.2"
													strokeLinecap="round"
												>
													<polyline points="15 18 9 12 15 6" />
												</svg>
											</NavBtn>
											<NavBtn
												onClick={() => navigate(1)}
												disabled={cursor.y === today.getFullYear() && cursor.m === today.getMonth()}
											>
												<svg
													width="13"
													height="13"
													viewBox="0 0 24 24"
													fill="none"
													stroke="currentColor"
													strokeWidth="2.2"
													strokeLinecap="round"
												>
													<polyline points="9 18 15 12 9 6" />
												</svg>
											</NavBtn>
										</div>
									</div>

									{/* Day Headers */}
									<div className="grid grid-cols-7 mb-1">
										{DAYS.map((d) => (
											<div
												key={d}
												className="text-center text-[10px] tracking-[0.1em]
                                      text-[#4a4744] py-1"
											>
												{d}
											</div>
										))}
									</div>

									{/* Day Grid */}
									<AnimatePresence mode="wait">
										<motion.div
											key={`${cursor.y}-${cursor.m}`}
											initial={{ opacity: 0, x: 16 }}
											animate={{ opacity: 1, x: 0 }}
											exit={{ opacity: 0, x: -16 }}
											transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
											className="grid grid-cols-7 gap-0.5"
										>
											{/* Padding cells */}
											{Array.from({ length: startPad }).map((_, i) => (
												<div key={`pad-${i}`} />
											))}

											{/* Day cells */}
											{Array.from({ length: totalDays }).map((_, i) => {
												const day = i + 1;
												const cellDate = new Date(cursor.y, cursor.m, day);
												cellDate.setHours(0, 0, 0, 0);
												const isFuture = cellDate > todayObj;
												const isToday = cellDate.getTime() === todayObj.getTime();
												const isSelected = isSameDay(staged, cellDate);
												return (
													<DayCell
														key={day}
														day={day}
														selected={isSelected}
														today={isToday}
														disabled={isFuture}
														onClick={() => !isFuture && selectDay(day)}
													/>
												);
											})}
										</motion.div>
									</AnimatePresence>
								</motion.div>
							) : (
								/* ── Month / Year Picker ─────────────────────────────────── */
								<motion.div
									key="picker"
									initial={{ opacity: 0, scale: 0.97 }}
									animate={{ opacity: 1, scale: 1 }}
									exit={{ opacity: 0, scale: 0.97 }}
									transition={{ duration: 0.18 }}
									className="px-4 pb-2"
								>
									{/* Tabs */}
									<div className="flex gap-2 mb-3">
										{["month", "year"].map((tab) => (
											<button
												{...elementProps("DatePicker_Button2")}
												key={tab}
												onClick={() => setPickerTab(tab)}
												className={`flex-1 py-2 rounded-lg text-[11px] tracking-[0.06em]
                                   uppercase font-mono font-medium transition-all
                                   ${
																																				pickerTab === tab
																																					? "bg-[#c9a84c] text-[#0f0e0d]"
																																					: "bg-[#242220] border border-[#2e2c29] text-[#7a7570] hover:text-[#f0ede8]"
																																			}`}
											>
												{tab}
											</button>
										))}
									</div>

									{/* Month Grid */}
									{pickerTab === "month" && (
										<div className="grid grid-cols-3 gap-1.5">
											{MONTH_ABBR.map((mo, idx) => {
												const isFuture =
													cursor.y > today.getFullYear() ||
													(cursor.y === today.getFullYear() && idx > today.getMonth());
												return (
													<motion.button
														key={mo}
														whileHover={!isFuture ? { scale: 1.05 } : {}}
														whileTap={!isFuture ? { scale: 0.95 } : {}}
														onClick={() => selectMonth(idx)}
														className={`py-2.5 rounded-lg text-[12px] tracking-[0.04em]
                                        font-mono transition-all
                                        ${
																																									cursor.m === idx && !isFuture
																																										? "bg-[#c9a84c] text-[#0f0e0d] font-medium"
																																										: isFuture
																																											? "bg-[#1c1a18] text-[#3a3835] cursor-not-allowed"
																																											: "bg-[#242220] text-[#f0ede8] hover:bg-[#2e2c29]"
																																								}`}
													>
														{mo}
													</motion.button>
												);
											})}
										</div>
									)}

									{/* Year Grid */}
									{pickerTab === "year" && (
										<div
											ref={yearGridRef}
											className="grid grid-cols-4 gap-1.5 max-h-[168px] overflow-y-auto
                                 scrollbar-thin scrollbar-track-transparent
                                 scrollbar-thumb-[#2e2c29]"
										>
											{years.map((y) => (
												<motion.button
													key={y}
													data-selected={cursor.y === y}
													whileHover={{ scale: 1.05 }}
													whileTap={{ scale: 0.95 }}
													onClick={() => selectYear(y)}
													className={`py-2 rounded-lg text-[12px] tracking-[0.02em]
                                      font-mono transition-all
                                      ${
																																							cursor.y === y
																																								? "bg-[#c9a84c] text-[#0f0e0d] font-medium"
																																								: "bg-[#242220] text-[#f0ede8] hover:bg-[#2e2c29]"
																																						}`}
												>
													{y}
												</motion.button>
											))}
										</div>
									)}

									{/* Back to calendar */}
									<button
										{...elementProps("DatePicker_Button3")}
										onClick={() => setPickerTab(null)}
										className="mt-3 w-full py-2 rounded-lg text-[11px] tracking-[0.06em]
                               uppercase font-mono text-[#7a7570] hover:text-[#f0ede8]
                               border border-[#2e2c29] hover:border-[#4a4744] transition-all"
									>
										← Back to calendar
									</button>
								</motion.div>
							)}
						</AnimatePresence>

						{/* ── Footer ─────────────────────────────────────────────────── */}
						<div className="flex gap-2.5 px-5 pt-3 pb-5 border-t border-[#2e2c29] mt-2">
							<motion.button
								{...elementProps("DatePicker_CancelButton")}
								whileHover={{ scale: 1.02 }}
								whileTap={{ scale: 0.97 }}
								onClick={handleCancel}
								className="flex-1 py-3 rounded-[12px] font-mono text-[13px]
                           tracking-[0.06em] font-medium border border-[#2e2c29]
                           bg-[#242220] text-[#7a7570] hover:bg-[#2e2c29]
                           hover:text-[#f0ede8] transition-all"
							>
								Cancel
							</motion.button>
							<motion.button
								{...elementProps("DatePicker_SaveButton")}
								whileHover={{ scale: 1.02 }}
								whileTap={{ scale: 0.97 }}
								onClick={handleSave}
								disabled={!staged}
								className={`flex-1 py-3 rounded-[12px] font-mono text-[13px]
                           tracking-[0.06em] font-medium transition-all
                           ${
																												staged
																													? "bg-[#c9a84c] text-[#0f0e0d] hover:bg-[#d4b55e]"
																													: "bg-[#2e2c29] text-[#4a4744] cursor-not-allowed"
																											}`}
							>
								Save
							</motion.button>
						</div>
					</motion.div>
				</motion.div>
			)}
		</AnimatePresence>
	);
};

// ─── DayCell ──────────────────────────────────────────────────────────────────
function DayCell({ day, selected, today, disabled, onClick }) {
	return (
		<motion.button
			whileHover={!disabled && !selected ? { scale: 1.15 } : {}}
			whileTap={!disabled ? { scale: 0.88 } : {}}
			onClick={onClick}
			className={`
        aspect-square flex items-center justify-center rounded-full
        text-[13px] font-mono tracking-[0.02em] transition-colors duration-120
        ${
									selected
										? "bg-[#c9a84c] text-[#0f0e0d] font-semibold"
										: today
											? "text-[#f0ede8] font-medium ring-[1.5px] ring-[#c9a84c] ring-inset"
											: disabled
												? "text-[#3a3835] cursor-not-allowed opacity-40"
												: "text-[#f0ede8] hover:bg-[#2e2c29] cursor-pointer"
								}
      `}
		>
			{day}
		</motion.button>
	);
}

// ─── NavBtn ───────────────────────────────────────────────────────────────────
function NavBtn({ onClick, disabled, children }) {
	return (
		<motion.button
			whileHover={!disabled ? { scale: 1.1 } : {}}
			whileTap={!disabled ? { scale: 0.9 } : {}}
			onClick={!disabled ? onClick : undefined}
			className={`w-8 h-8 rounded-lg flex items-center justify-center
                  bg-[#242220] transition-colors
                  ${
																			disabled
																				? "text-[#3a3835] cursor-not-allowed opacity-40"
																				: "text-[#7a7570] hover:bg-[#2e2c29] hover:text-[#f0ede8] cursor-pointer"
																		}`}
		>
			{children}
		</motion.button>
	);
}

// ─── CalendarIcon ─────────────────────────────────────────────────────────────
function CalendarIcon() {
	return (
		<svg
			width="18"
			height="18"
			viewBox="0 0 24 24"
			fill="none"
			stroke="#7a7570"
			strokeWidth="1.6"
			strokeLinecap="round"
			strokeLinejoin="round"
		>
			<rect x="3" y="4" width="18" height="18" rx="3" />
			<line x1="16" y1="2" x2="16" y2="6" />
			<line x1="8" y1="2" x2="8" y2="6" />
			<line x1="3" y1="10" x2="21" y2="10" />
		</svg>
	);
}

export default DatePicker;
