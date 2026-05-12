import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ExternalLink, Search, X, Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { ENERGY, getDeviceTimeZone, useTheme, elementProps } from "@packages/shared";
import StatisticsTab from "./statisticsTab";

/* ── Mini Calendar ───────────────────────────────────────── */
function MiniCalendar({ value, onChange, onClose, minDate, maxDate, theme }) {
	const today = new Date();
	const initial = value ? new Date(value) : today;
	const [viewYear, setViewYear] = useState(initial.getFullYear());
	const [viewMonth, setViewMonth] = useState(initial.getMonth());

	const DAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
	const MONTHS = [
		"Jan",
		"Feb",
		"Mar",
		"Apr",
		"May",
		"Jun",
		"Jul",
		"Aug",
		"Sep",
		"Oct",
		"Nov",
		"Dec",
	];

	const firstDay = new Date(viewYear, viewMonth, 1).getDay();
	const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
	const cells = [];
	for (let i = 0; i < firstDay; i++) cells.push(null);
	for (let d = 1; d <= daysInMonth; d++) cells.push(d);

	const selected = value ? new Date(value) : null;
	const isSelected = (d) =>
		selected &&
		selected.getFullYear() === viewYear &&
		selected.getMonth() === viewMonth &&
		selected.getDate() === d;

	const isDisabled = (d) => {
		if (!d) return true;
		const date = new Date(viewYear, viewMonth, d);
		if (minDate && date < minDate) return true;
		if (maxDate && date > maxDate) return true;
		return false;
	};

	const prevMonth = () => {
		if (viewMonth === 0) {
			setViewMonth(11);
			setViewYear((y) => y - 1);
		} else setViewMonth((m) => m - 1);
	};
	const nextMonth = () => {
		if (viewMonth === 11) {
			setViewMonth(0);
			setViewYear((y) => y + 1);
		} else setViewMonth((m) => m + 1);
	};

	return (
		<motion.div
			initial={{ opacity: 0, y: -8, scale: 0.97 }}
			animate={{ opacity: 1, y: 0, scale: 1 }}
			exit={{ opacity: 0, y: -8, scale: 0.97 }}
			transition={{ duration: 0.18 }}
			className="absolute z-50 bg-white rounded-2xl shadow-2xl border  p-3 w-64 top-full mt-1 left-0"
			style={{ boxShadow: "0 8px 32px rgba(0,0,0,0.13)", borderColor: theme.colors.divider1 }}
		>
			<div
				{...elementProps("exportStatistics_Container")}
				className="flex items-center justify-between mb-2"
			>
				<button
					{...elementProps("ExportStatistics_PrevMonth_Button")}
					onClick={prevMonth}
					className="p-1 rounded-full hover:bg-stone-100 transition-colors"
				>
					<ChevronLeft size={15} className="text-stone-500" />
				</button>
				<span className="text-sm font-bold text-stone-800">
					{MONTHS[viewMonth]} {viewYear}
				</span>
				<button
					{...elementProps("ExportStatistics_NextMonth_Button")}
					onClick={nextMonth}
					className="p-1 rounded-full hover:bg-stone-100 transition-colors"
				>
					<ChevronRight size={15} className="text-stone-500" />
				</button>
			</div>
			<div className="grid grid-cols-7 mb-1">
				{DAYS.map((d) => (
					<div key={d} className="text-center text-[10px] font-semibold text-stone-400 py-1">
						{d}
					</div>
				))}
			</div>
			<div className="grid grid-cols-7 gap-y-0.5">
				{cells.map((d, i) => (
					<button
						{...elementProps("ExportStatistics_Button3")}
						key={i}
						disabled={!d || isDisabled(d)}
						onClick={() => {
							if (d && !isDisabled(d)) {
								onChange(new Date(viewYear, viewMonth, d));
								onClose();
							}
						}}
						className={`w-8 h-8 mx-auto flex items-center justify-center rounded-full text-xs font-medium transition-all duration-150
							${!d ? "" : isDisabled(d) ? "text-stone-300 cursor-not-allowed" : isSelected(d) ? "text-white shadow-md" : "text-stone-700 hover:bg-amber-50 cursor-pointer"}`}
						style={isSelected(d) ? { backgroundColor: theme.colors.primaryBrand } : {}}
					>
						{d || ""}
					</button>
				))}
			</div>
			<div
				className="mt-2 pt-2 border-t flex justify-center"
				style={{ borderColor: theme.colors.divider1 }}
			>
				<button
					{...elementProps("ExportStatistics_Button4")}
					onClick={() => {
						onChange(today);
						onClose();
					}}
					className="text-xs font-semibold"
					style={{ color: theme.colors.primaryBrand }}
				>
					Today
				</button>
			</div>
		</motion.div>
	);
}

/* ── MonthYearPicker ─────────────────────────────────────── */
function MonthYearPicker({ value, onChange, onClose, minDate, maxDate, theme }) {
	const initial = value ? new Date(value) : new Date();
	const [viewYear, setViewYear] = useState(initial.getFullYear());
	const MONTHS = [
		"Jan",
		"Feb",
		"Mar",
		"Apr",
		"May",
		"Jun",
		"Jul",
		"Aug",
		"Sep",
		"Oct",
		"Nov",
		"Dec",
	];
	const selected = value ? new Date(value) : null;

	const isSelected = (m) =>
		selected && selected.getFullYear() === viewYear && selected.getMonth() === m;
	const isDisabled = (m) => {
		const date = new Date(viewYear, m, 1);
		if (minDate && date < new Date(minDate.getFullYear(), minDate.getMonth(), 1)) return true;
		if (maxDate && date > new Date(maxDate.getFullYear(), maxDate.getMonth(), 1)) return true;
		return false;
	};

	return (
		<motion.div
			initial={{ opacity: 0, y: -8, scale: 0.97 }}
			animate={{ opacity: 1, y: 0, scale: 1 }}
			exit={{ opacity: 0, y: -8, scale: 0.97 }}
			transition={{ duration: 0.18 }}
			className="absolute z-50 bg-white rounded-2xl shadow-2xl border  p-3 w-56 top-full mt-1 left-0"
			style={{ boxShadow: "0 8px 32px rgba(0,0,0,0.13)", borderColor: theme.colors.divider1 }}
		>
			<div className="flex items-center justify-between mb-3">
				<button
					{...elementProps("ExportStatistics_Button5")}
					onClick={() => setViewYear((y) => y - 1)}
					className="p-1 rounded-full hover:bg-stone-100 transition-colors"
				>
					<ChevronLeft size={15} className="text-stone-500" />
				</button>
				<span className="text-sm font-bold text-stone-800">{viewYear}</span>
				<button
					{...elementProps("ExportStatistics_Button6")}
					onClick={() => setViewYear((y) => y + 1)}
					className="p-1 rounded-full hover:bg-stone-100 transition-colors"
				>
					<ChevronRight size={15} className="text-stone-500" />
				</button>
			</div>
			<div className="grid grid-cols-3 gap-1">
				{MONTHS.map((m, i) => (
					<button
						{...elementProps("ExportStatistics_Button7")}
						key={m}
						disabled={isDisabled(i)}
						onClick={() => {
							if (!isDisabled(i)) {
								onChange(new Date(viewYear, i, 1));
								onClose();
							}
						}}
						className={`py-1.5 px-1 rounded-xl text-xs font-semibold transition-all duration-150
							${isDisabled(i) ? "text-stone-300 cursor-not-allowed" : isSelected(i) ? "text-white shadow-md" : "text-stone-700 hover:bg-amber-50 cursor-pointer"}`}
						style={isSelected(i) ? { backgroundColor: theme.colors.primaryBrand } : {}}
					>
						{m}
					</button>
				))}
			</div>
		</motion.div>
	);
}

/* ── DatePickerInput ─────────────────────────────────────── */
function DatePickerInput({
	value,
	onChange,
	placeholder,
	intervalMode,
	minDate,
	maxDate,
	theme,
}) {
	const [open, setOpen] = useState(false);
	const ref = useRef(null);

	useEffect(() => {
		const handler = (e) => {
			if (ref.current && !ref.current.contains(e.target)) setOpen(false);
		};
		document.addEventListener("mousedown", handler);
		return () => document.removeEventListener("mousedown", handler);
	}, []);

	const formatDate = (date) => {
		if (!date) return "";
		if (intervalMode === "month")
			return date.toLocaleDateString("en-GB", { month: "short", year: "numeric" });
		return date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
	};

	return (
		<div ref={ref} className="relative flex-1">
			<button
				{...elementProps("ExportStatistics_Button_Button")}
				type="button"
				onClick={() => setOpen((o) => !o)}
				className="w-full flex items-center gap-2 px-3 py-3 rounded-xl border transition-all duration-200 text-left"
				style={{
					borderColor: open ? theme.colors.primaryBrand : theme.colors.divider1,
					backgroundColor: open ? "#FFF8EE" : theme.colors.card2,
					boxShadow: open ? "0 0 0 2px #C9973A33" : "none",
				}}
			>
				<Calendar size={14} style={{ color: theme.colors.primaryBrand, flexShrink: 0 }} />
				<span
					className={`text-xs font-medium flex-1 truncate`}
					style={{ color: value ? theme.colors.textPrimary : theme.colors.textSecondary }}
				>
					{value ? formatDate(value) : placeholder}
				</span>
			</button>
			<AnimatePresence>
				{open &&
					(intervalMode === "month" ? (
						<MonthYearPicker
							value={value}
							onChange={onChange}
							onClose={() => setOpen(false)}
							minDate={minDate}
							maxDate={maxDate}
							theme={theme}
						/>
					) : (
						<MiniCalendar
							value={value}
							onChange={onChange}
							onClose={() => setOpen(false)}
							minDate={minDate}
							maxDate={maxDate}
							theme={theme}
						/>
					))}
			</AnimatePresence>
		</div>
	);
}

export default function ExportStatisticsRightPanel({
	selectedDevices = [],
	onRemove,
	onShare,
	sharing = false,
	onCancel,
	downloadTab,
}) {
	const deviceInstallation = getDeviceTimeZone();
	console.log("Device Installation Timezone:", deviceInstallation);
	const [showAllDevices, setShowAllDevices] = useState(false);
	const [searchText, setSearchText] = useState("");
	const [activeTab, setActiveTab] = useState(downloadTab[0]?.key);
	const [intervalMode, setIntervalMode] = useState("day"); // "day" | "month"
	const [fromDate, setFromDate] = useState(null);
	const [toDate, setToDate] = useState(null);
	const { theme } = useTheme();

	const themes = {
		colors: {
			primaryBrand: theme.colors.primaryBrand,
			textPrimary: theme.colors.textPrimary,
			textSecondary: theme.colors.textSecondary,
			card2: theme.colors.card2,
		},
		buttons: { borderRadius: "9999px" },
	};

	const filteredAll = useMemo(() => {
		const q = searchText.toLowerCase();
		if (!q) return selectedDevices;
		return selectedDevices.filter(
			(d) =>
				`${d?.name || ""}`.toLowerCase().includes(q) ||
				`${d?.type || ""}`.toLowerCase().includes(q),
		);
	}, [searchText, selectedDevices]);

	const handleIntervalMode = (mode) => {
		setIntervalMode(mode);
		setFromDate(null);
		setToDate(null);
	};

	const toBadge = (device) => {
		const name = device?.name || "";
		const parts = name.trim().split(/\s+/);
		if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
		return name.slice(0, 2).toUpperCase();
	};

	const isDownloadReady = selectedDevices.length > 0 && fromDate && toDate;

	/** Format a Date to "YYYY-MM-DD" — locale/timezone safe */
	const toYMD = (date) => {
		const y = date.getFullYear();
		const m = String(date.getMonth() + 1).padStart(2, "0");
		const d = String(date.getDate()).padStart(2, "0");
		return `${y}-${m}-${d}`;
	};

	/** Collect form state and hand off to parent — parent owns API + file download */
	const onSubmit = () => {
		if (!isDownloadReady || sharing) return;

		let resolvedFrom = fromDate;
		let resolvedTo = toDate;

		if (intervalMode == "month") {
			// First day of the selected from-month
			resolvedFrom = new Date(fromDate.getFullYear(), fromDate.getMonth(), 1);
			// Last day of the selected to-month (day 0 of next month = last day of current month)
			resolvedTo = new Date(toDate.getFullYear(), toDate.getMonth() + 1, 0);
		}

		onShare?.({
			from_formatted: toYMD(resolvedFrom), // "YYYY-MM-DD"
			to_formatted: toYMD(resolvedTo), // "YYYY-MM-DD"
			export_for: activeTab,
			interval: intervalMode, // "day" | "month"
		});
	};

	const durationLabel = useMemo(() => {
		if (!fromDate || !toDate) return null;
		if (intervalMode === "month") {
			const months =
				(toDate.getFullYear() - fromDate.getFullYear()) * 12 +
				(toDate.getMonth() - fromDate.getMonth()) +
				1;
			return `${months} month${months !== 1 ? "s" : ""} selected`;
		}
		const days = Math.round((toDate - fromDate) / (1000 * 60 * 60 * 24)) + 1;
		return `${days} day${days !== 1 ? "s" : ""} selected`;
	}, [fromDate, toDate, intervalMode]);

	return (
		<div
			className="rounded-3xl border bg-white flex flex-col h-[calc(100vh-108px)] overflow-hidden"
			style={{ backgroundColor: theme.colors.card1, borderColor: theme.colors.divider1 }}
		>
			{/* ── Header ── */}
			<div className="px-5 pt-5 pb-4 shrink-0">
				<h3 style={{ color: themes.colors.textPrimary }} className="text-[22px] font-bold">
					Report Configuration
				</h3>
				<div className="mt-2">
					<span
						style={{ color: theme.colors.primaryBrand, backgroundColor: "#FFF5E3" }}
						className="inline-block px-3 py-1 rounded-full text-xs font-semibold"
					>
						{selectedDevices.length} Devices Selected
					</span>
				</div>
			</div>

			<div className="h-px mx-5 shrink-0" style={{ backgroundColor: theme.colors.divider1 }} />

			{/* ── Scrollable body ── */}
			<div className="flex-1 overflow-y-auto min-h-0 px-5 py-4 space-y-5">
				{/* Energy / Water toggle */}

				<StatisticsTab
					tab={downloadTab}
					theme={theme}
					onClick={(type) => setActiveTab(type)}
					selectedType={activeTab}
				/>

				{/* Selected Devices */}
				<section>
					<div className="flex items-center justify-between mb-2">
						<span
							style={{ color: themes.colors.textPrimary }}
							className="text-[11px] font-semibold uppercase"
						>
							Selected Devices ({selectedDevices.length})
						</span>
						{selectedDevices.length > 0 && (
							<button
								{...elementProps("ExportStatistics_Button_Button")}
								type="button"
								onClick={() => setShowAllDevices(true)}
								style={{ color: theme.colors.primaryBrand }}
								className="flex items-center gap-1 text-xs font-semibold"
							>
								View All <ExternalLink color={theme.colors.primaryBrand} size={11} />
							</button>
						)}
					</div>
					<div
						className="rounded-2xl shadow-sm border max-h-44 overflow-y-auto"
						style={{ borderColor: theme.colors.divider1 }}
					>
						{selectedDevices.length === 0 ? (
							<p className="text-xs text-center py-5" style={{ color: theme.colors.textSecondary }}>
								No devices selected yet.
							</p>
						) : (
							selectedDevices.map((device) => (
								<div key={device._id} className="px-3 p-1">
									<div
										style={{ backgroundColor: theme.colors.primaryBrand + "20" }}
										className="w-full flex items-center justify-between gap-3 p-2 rounded-full"
									>
										<div className="flex items-center gap-3 min-w-0">
											<div
												style={{ backgroundColor: theme.colors.primaryBrand, color: "#fff" }}
												className="w-9 h-9 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0"
											>
												{toBadge(device)}
											</div>
											<div className="min-w-0">
												<p
													className="text-sm font-semibold truncate leading-snug"
													style={{ color: theme.colors.textPrimary }}
												>
													{device.name}
												</p>
												<p
													className="text-xs text-stone-500 truncate"
													style={{ color: theme.colors.textSecondary }}
												>
													{device.breadcrumb || device.type}
												</p>
											</div>
										</div>
										<button
											{...elementProps("ExportStatistics_Button_Button")}
											type="button"
											onClick={() => onRemove?.(device)}
											className="hover:text-stone-700 p-1 transition-colors shrink-0"
										>
											<X size={14} color={theme.colors.textPrimary} />
										</button>
									</div>
								</div>
							))
						)}
					</div>
				</section>

				{/* Select Interval */}
				<section>
					<span
						style={{ color: themes.colors.textPrimary }}
						className="text-[11px] font-semibold uppercase block mb-3"
					>
						Select Interval
					</span>

					{/* Day / Month pill toggle */}
					<div
						className="flex gap-1 p-1 rounded-full mb-3"
						style={{ backgroundColor: theme.colors.card2 }}
					>
						{["day", "month"].map((mode) => (
							<button
								{...elementProps("ExportStatistics_Button11")}
								key={mode}
								onClick={() => handleIntervalMode(mode)}
								className="flex-1 py-3 px-3 rounded-full text-xs font-semibold transition-all duration-200 border-none"
								style={
									intervalMode === mode
										? {
												backgroundColor: theme.colors.primaryBrand,
												color: "#FFFFFF",
												boxShadow: "0 1px 4px rgba(0,0,0,0.10)",
											}
										: { backgroundColor: "transparent", color: theme.colors.textSecondary }
								}
							>
								{mode === "day" ? "By Day" : "By Month"}
							</button>
						))}
					</div>

					{/* From / To date pickers */}
					<div className="space-y-2">
						<div className="flex items-center gap-2">
							<span
								className="w-8 text-[10px] font-semibold uppercase shrink-0"
								style={{ color: theme.colors.textPrimary }}
							>
								From
							</span>
							<DatePickerInput
								value={fromDate}
								onChange={(d) => {
									setFromDate(d);
									if (toDate && d > toDate) setToDate(null);
								}}
								placeholder={intervalMode === "month" ? "Start month" : "Start date"}
								intervalMode={intervalMode}
								minDate={new Date(deviceInstallation?.installationEpoch)}
								maxDate={new Date() || undefined}
								theme={theme}
							/>
						</div>
						<div className="flex items-center gap-2">
							<div className="w-8 flex justify-center shrink-0">
								<div className="w-px h-4 bg-stone-200" />
							</div>
						</div>
						<div className="flex items-center gap-2">
							<span
								className="w-8 text-[10px] font-semibold uppercase shrink-0"
								style={{ color: theme.colors.textPrimary }}
							>
								To
							</span>
							<DatePickerInput
								value={toDate}
								onChange={setToDate}
								placeholder={intervalMode === "month" ? "End month" : "End date"}
								intervalMode={intervalMode}
								minDate={fromDate || undefined}
								maxDate={new Date()}
								theme={theme}
							/>
						</div>
					</div>

					{/* Duration summary */}
					<AnimatePresence>
						{durationLabel && (
							<motion.div
								initial={{ opacity: 0, height: 0 }}
								animate={{ opacity: 1, height: "auto" }}
								exit={{ opacity: 0, height: 0 }}
								className="mt-3 overflow-hidden"
							>
								<div
									className="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold"
									style={{ backgroundColor: "#FFF5E3", color: theme.colors.primaryBrand }}
								>
									<span>{durationLabel}</span>
									<button
										{...elementProps("ExportStatistics_Button12")}
										onClick={() => {
											setFromDate(null);
											setToDate(null);
										}}
										className="ml-2 hover:opacity-70 transition-opacity"
									>
										<X size={12} />
									</button>
								</div>
							</motion.div>
						)}
					</AnimatePresence>
				</section>

				{/* File Format */}
				<section>
					<span
						style={{ color: themes.colors.textPrimary }}
						className="text-[11px] font-semibold uppercase block mb-2"
					>
						File Format
					</span>
					<div
						className="flex items-center justify-between px-4 py-3 rounded-2xl border"
						style={{ backgroundColor: theme.colors.card2, borderColor: theme.colors.divider1 }}
					>
						<div className="flex items-center gap-3">
							<div className="bg-green-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
								XLS
							</div>
							<span className="text-sm font-semibold " style={{ color: theme.colors.textPrimary }}>
								Excel (.xlsx)
							</span>
						</div>
						<div
							className="w-4 h-4 rounded-full border-2 flex items-center justify-center"
							style={{ borderColor: theme.colors.primaryBrand }}
						>
							<div
								className="w-2 h-2 rounded-full"
								style={{ backgroundColor: theme.colors.primaryBrand }}
							/>
						</div>
					</div>
				</section>
			</div>

			{/* ── Footer (always visible) ── */}
			<div className="h-px  mx-5 shrink-0" style={{ backgroundColor: theme.colors.divider1 }} />
			<div className="px-5 py-4 flex gap-3 shrink-0 mb-15">
				<button
					{...elementProps("ExportStatistics_Cancel_Button")}
					type="button"
					onClick={onCancel}
					className="flex-1 md:hidden px-5 py-2.5 text-sm font-semibold hover:bg-stone-50 transition-colors"
					style={{
						color: themes.colors.textPrimary,
						border: `1px solid ${theme.colors.divider1}`,
						borderRadius: themes.buttons.borderRadius,
					}}
				>
					Cancel
				</button>
				<motion.button
					type="button"
					onClick={onSubmit}
					disabled={sharing || !isDownloadReady}
					whileTap={isDownloadReady && !sharing ? { scale: 0.97 } : {}}
					className="flex-1 px-5 py-2.5 text-sm font-semibold transition-all flex items-center justify-center gap-2"
					style={{
						backgroundColor: isDownloadReady ? theme.colors.primaryBrand : "#e7e5e4",
						color: isDownloadReady ? "#fff" : "#a8a29e",
						borderRadius: themes.buttons.borderRadius,
						opacity: sharing ? 0.7 : 1,
						transition: "background-color 0.25s ease, opacity 0.25s ease",
					}}
				>
					{sharing && (
						<svg
							className="animate-spin"
							width="14"
							height="14"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							strokeWidth="2.5"
							strokeLinecap="round"
						>
							<path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
						</svg>
					)}
					{sharing ? "Downloading…" : "Download"}
				</motion.button>
			</div>

			{/* ── View All Modal ── */}
			<AnimatePresence>
				{showAllDevices && (
					<>
						<motion.button
							type="button"
							initial={{ opacity: 0 }}
							animate={{ opacity: 1 }}
							exit={{ opacity: 0 }}
							onClick={() => {
								setShowAllDevices(false);
								setSearchText("");
							}}
							className="fixed inset-0 z-80 bg-black/40"
						/>
						<motion.div
							initial={{ x: "100%" }}
							animate={{ x: 0 }}
							exit={{ x: "100%" }}
							transition={{ duration: 0.28, ease: "easeOut" }}
							className="fixed right-0 top-0 z-90 h-screen w-full max-w-lg flex flex-col overflow-hidden shadow-2xl"
							style={{ backgroundColor: theme.colors.card1 }}
						>
							<div className="px-5 py-4 flex items-center justify-between shrink-0">
								<div>
									<h4 className="text-xl font-bold" style={{ color: theme.colors.textPrimary }}>
										Selected Devices ({selectedDevices.length})
									</h4>
									<p className="text-sm mt-0.5" style={{ color: theme.colors.textSecondary }}>
										Device Management
									</p>
								</div>
								<button
									{...elementProps("ExportStatistics_Button_Button")}
									type="button"
									onClick={() => {
										setShowAllDevices(false);
										setSearchText("");
									}}
									className="p-1.5 rounded-full transition-colors"
								>
									<X size={15} color={theme.colors.textPrimary} />
								</button>
							</div>
							<div className="h-px bg-stone-200 mx-5 shrink-0" />
							<div className="px-4 py-4 shrink-0">
								<div
									style={{ backgroundColor: themes.colors.card2 }}
									className="flex items-center gap-2 rounded-full p-4"
								>
									<Search size={20} color={theme.colors.textSecondary} />
									<input
										{...elementProps("ExportStatistics_SearchDevices_Input")}
										type="text"
										value={searchText}
										onChange={(e) => setSearchText(e.target.value)}
										placeholder="Search Devices"
										className="flex-1 bg-transparent border-none outline-none ring-0 text-sm placeholder:text-stone-400"
										style={{ color: theme.colors.textPrimary }}
									/>
								</div>
							</div>
							<div className="overflow-y-auto divide-y px-4 divide-stone-50 flex-1">
								{filteredAll.map((device) => (
									<div
										key={`all-${device._id}`}
										className="flex items-center justify-between px-5 py-3 mt-1 rounded-full"
										style={{ backgroundColor: theme.colors.primaryBrand + "20" }}
									>
										<div className="flex items-center gap-3 min-w-0">
											<div
												style={{ backgroundColor: theme.colors.primaryBrand }}
												className="w-9 h-9 rounded-full text-white text-[11px] font-bold flex items-center justify-center shrink-0"
											>
												{toBadge(device)}
											</div>
											<div className="min-w-0">
												<p
													style={{ color: theme.colors.primaryBrand }}
													className="text-sm font-semibold truncate"
												>
													{device.name}
												</p>
												<p style={{ color: themes.colors.textSecondary }} className="text-xs truncate">
													{device.breadcrumb || device.type}
												</p>
											</div>
										</div>
										<button
											{...elementProps("ExportStatistics_Button_Button")}
											type="button"
											onClick={() => onRemove?.(device)}
											className="text-stone-400 hover:text-stone-700 p-1"
										>
											<X size={14} />
										</button>
									</div>
								))}
								{filteredAll.length === 0 && (
									<p className="text-sm text-stone-500 text-center py-8">No matching devices.</p>
								)}
							</div>
						</motion.div>
					</>
				)}
			</AnimatePresence>
		</div>
	);
}
