import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import DeviceRow from "./DeviceRow";
import theme, { useTheme } from "@innomate/theme";
import { FONT } from "../../config/fontConfig";
import { ArrowIcon } from "@packages/shared";

const GOLD = "#C49A1A";
const GOLD_SOFT = "#FFF8E8";
const PAGE_SIZE = 6;

const COLUMNS = [
	{ label: "Appliance", sortKey: null },
	{ label: "Location", sortKey: null },
	{ label: "Status", sortKey: null },
	{ label: "Energy", sortKey: "energy" },
	{ label: "Runtime", sortKey: "runtime" },
];

function parseRuntime(str) {
	if (!str || str === "Inactive") return -1;
	const h = parseInt(str.match(/(\d+)h/)?.[1] ?? 0);
	const m = parseInt(str.match(/(\d+)m/)?.[1] ?? 0);
	return h * 60 + m;
}

function sortDevices(devices, sortKey, sortDir) {
	if (!sortKey) return devices;
	return [...devices].sort((a, b) => {
		let va, vb;
		if (sortKey === "energy") {
			va = a.energy ?? -1;
			vb = b.energy ?? -1;
		}
		if (sortKey === "runtime") {
			va = parseRuntime(a.runtime);
			vb = parseRuntime(b.runtime);
		}
		return sortDir === "asc" ? va - vb : vb - va;
	});
}

// ─── SortIcon ────────────────────────────────────────────────────────────────
const SortIcon = ({ active, dir, color }) => {
	if (!active) {
		return (
			<svg
				width="9"
				height="11"
				viewBox="0 0 10 12"
				fill="none"
				style={{ opacity: 0.35, flexShrink: 0 }}
				aria-hidden="true"
			>
				<path
					d="M5 1v10M2 4l3-3 3 3M2 8l3 3 3-3"
					stroke={color}
					strokeWidth="1.4"
					strokeLinecap="round"
					strokeLinejoin="round"
				/>
			</svg>
		);
	}
	return (
		<svg
			width="9"
			height="11"
			viewBox="0 0 10 12"
			fill="none"
			style={{ flexShrink: 0 }}
			aria-hidden="true"
		>
			{dir === "desc" ? (
				<path
					d="M5 1v10M2 8l3 3 3-3"
					stroke={color}
					strokeWidth="1.8"
					strokeLinecap="round"
					strokeLinejoin="round"
				/>
			) : (
				<path
					d="M5 11V1M2 4l3-3 3 3"
					stroke={color}
					strokeWidth="1.8"
					strokeLinecap="round"
					strokeLinejoin="round"
				/>
			)}
		</svg>
	);
};

// ─── Pagination ───────────────────────────────────────────────────────────────
const Pagination = ({ page, totalPages, onPrev, onNext, onGoto }) => {
	const { theme } = useTheme();
	const [hovered, setHovered] = useState(null);

	const BTN_SIZE = 28;

	const allPages = Array.from({ length: totalPages }, (_, i) => i + 1);
	const visible = allPages.filter(
		(p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1,
	);
	const withGaps = visible.reduce((acc, p, i) => {
		if (i > 0 && p - acc[acc.length - 1] > 1) acc.push(null);
		acc.push(p);
		return acc;
	}, []);

	const baseBtn = {
		width: BTN_SIZE,
		height: BTN_SIZE,
		display: "inline-flex",
		alignItems: "center",
		justifyContent: "center",
		borderRadius: 8,
		fontSize: 11,
		fontWeight: 600,
		padding: 0,
		border: "none",
		outline: "none",
		transition: "background 150ms ease, color 150ms ease, opacity 150ms ease",
	};

	const arrowStyle = (disabled, isHovered) => ({
		...baseBtn,
		background: !disabled && isHovered ? theme.colors.card2 : "transparent",
		color: theme.colors.textSecondary,
		cursor: disabled ? "not-allowed" : "pointer",
		opacity: disabled ? 0.35 : 1,
	});

	const pageStyle = (isActive, isHovered) => ({
		...baseBtn,
		background: isActive
			? theme.colors.primaryBrand
			: isHovered
				? theme.colors.card2
				: "transparent",
		color: isActive ? "#fff" : theme.colors.textSecondary,
		cursor: "pointer",
		boxShadow: isActive ? `0 2px 6px ${theme.colors.primaryBrand}33` : "none",
	});

	return (
		<div
			className="flex items-center justify-center px-4 py-2.5 shrink-0 border-t"
			style={{
				borderColor: theme.colors.divider1,
				backgroundColor: theme.colors.card1,
			}}
		>
			<div className="flex items-center gap-1">
				<button
					onClick={onPrev}
					disabled={page === 1}
					onMouseEnter={() => setHovered("prev")}
					onMouseLeave={() => setHovered(null)}
					style={arrowStyle(page === 1, hovered === "prev")}
					aria-label="Previous page"
				>
					<ArrowIcon direction="left" color={theme.colors.textSecondary} />
				</button>

				{withGaps.map((p, idx) =>
					p === null ? (
						<span
							key={`gap-${idx}`}
							style={{
								width: BTN_SIZE,
								textAlign: "center",
								fontSize: 11,
								fontWeight: 600,
								color: theme.colors.textSecondary,
								opacity: 0.5,
								userSelect: "none",
							}}
						>
							…
						</span>
					) : (
						<button
							key={p}
							onClick={() => onGoto(p)}
							onMouseEnter={() => setHovered(`p-${p}`)}
							onMouseLeave={() => setHovered(null)}
							style={pageStyle(p === page, hovered === `p-${p}`)}
							aria-current={p === page ? "page" : undefined}
						>
							{p}
						</button>
					),
				)}

				<button
					onClick={onNext}
					disabled={page === totalPages}
					onMouseEnter={() => setHovered("next")}
					onMouseLeave={() => setHovered(null)}
					style={arrowStyle(page === totalPages, hovered === "next")}
					aria-label="Next page"
				>
					<ArrowIcon direction="right" color={theme.colors.textSecondary} />
				</button>
			</div>
		</div>
	);
};

// ─── Empty state ──────────────────────────────────────────────────────────────
const EmptyState = () => (
	<div className="flex-1 flex flex-col items-center justify-center gap-2.5 min-h-0 py-8">
		<div className="w-12 h-12 rounded-[14px] bg-[#F0EBE0] flex items-center justify-center">
			<i className="ti ti-device-laptop-off text-[22px] text-[#C4B88A]" aria-hidden="true" />
		</div>
		<span className="text-[12px] font-semibold text-[#B0A880]">No devices found</span>
		{/* <span className="text-[11px] text-[#C4B88A]">Try adjusting your search</span> */}
	</div>
);

// ─── Skeleton loader ──────────────────────────────────────────────────────────
const DeviceListSkeleton = ({ theme, rows = PAGE_SIZE }) => {
	const isDark = theme.mode === "dark";
	const base = isDark ? "#2a2a2a" : "#e5e7eb";
	const shine = isDark ? "#3a3a3a" : "#f3f4f6";
	const bar = (w, h = 11, r = 6) => (
		<div
			style={{
				width: w,
				height: h,
				borderRadius: r,
				background: `linear-gradient(90deg,${base} 25%,${shine} 50%,${base} 75%)`,
				backgroundSize: "200% 100%",
				animation: "skDMLPulse 1.5s ease-in-out infinite",
			}}
		/>
	);
	return (
		<>
			<style>{`@keyframes skDMLPulse{0%,100%{background-position:200% 0}100%{background-position:-200% 0}}`}</style>
			{Array.from({ length: rows }).map((_, i) => (
				<div
					key={i}
					style={{
						display: "grid",
						gridTemplateColumns: "2fr 2.5fr 1fr 1.3fr 1.3fr",
						alignItems: "center",
						padding: "10px 12px",
						borderRadius: 10,
						background: theme.colors.card5,
						marginBottom: 3,
					}}
				>
					{/* Appliance */}
					<div style={{ display: "flex", alignItems: "center", gap: 8 }}>
						{bar(30, 30, 30)}
						<div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
							{bar(80, 11)}
							{bar(54, 9)}
						</div>
					</div>
					{/* Location */}
					{bar("70%", 10)}
					{/* Status */}
					{bar(46, 18, 9)}
					{/* Energy */}
					{bar(50, 11)}
					{/* Runtime */}
					{bar(44, 11)}
				</div>
			))}
		</>
	);
};

// ─── DeviceList ───────────────────────────────────────────────────────────────
const DeviceList = ({ devices, selected, onSelect, loading = false }) => {
	const { theme } = useTheme();
	const listRef = useRef(null);
	const [atTop, setAtTop] = useState(true);
	const [atBottom, setAtBottom] = useState(false);
	const [page, setPage] = useState(1);
	const [sortKey, setSortKey] = useState(null);
	const [sortDir, setSortDir] = useState("desc");
	const [hoveredCol, setHoveredCol] = useState(null);

	const sorted = useMemo(
		() => sortDevices(devices, sortKey, sortDir),
		[devices, sortKey, sortDir],
	);
	const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
	const pageDevices = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
	const globalIndex = (i) => (page - 1) * PAGE_SIZE + i;

	useEffect(() => {
		setPage((p) => Math.min(p, Math.max(1, totalPages)));
	}, [sorted.length, sortKey, totalPages]);

	useEffect(() => {
		if (listRef.current) listRef.current.scrollTop = 0;
	}, [page]);

	const onScroll = useCallback(() => {
		const el = listRef.current;
		if (!el) return;
		setAtTop(el.scrollTop < 8);
		setAtBottom(el.scrollTop + el.clientHeight >= el.scrollHeight - 8);
	}, []);

	useEffect(() => {
		onScroll();
	}, [onScroll, pageDevices]);

	const handleSortKeyToggle = (key) => {
		if (sortKey === key) {
			setSortDir((d) => (d === "desc" ? "asc" : "desc"));
		} else {
			setSortKey(key);
			setSortDir("desc");
			setPage(1);
		}
	};
	return (
		<div
			className="flex flex-col overflow-hidden"
			style={{ flex: 1, minHeight: 0, marginTop: 12 }}
		>
			{/* ── Table header ── */}
			<div
				className="grid shrink-0 relative"
				style={{
					gridTemplateColumns: "2fr 2.5fr 1fr 1.3fr 1.3fr",
					padding: "0 20px",
					backgroundColor: theme.colors.card1,
					borderTopLeftRadius: 16,
					borderTopRightRadius: 16,
					// borderBottom: `1px solid ${theme.colors.divider1}`,
					// boxShadow: "inset 0 -1px 0 rgba(196, 154, 26, 0.04)",
				}}
			>
				{COLUMNS.map((col) => {
					const isActive = sortKey === col.sortKey && col.sortKey !== null;
					const isSortable = col.sortKey !== null;
					const isHovered = hoveredCol === col.label && isSortable;

					return (
						<div
							key={col.label}
							onClick={() => isSortable && handleSortKeyToggle(col.sortKey)}
							onMouseEnter={() => setHoveredCol(col.label)}
							onMouseLeave={() => setHoveredCol(null)}
							className="flex items-center gap-1.5 py-3.5 select-none "
							style={{
								position: "relative",
								cursor: isSortable ? "pointer" : "default",
								userSelect: "none",
								transition: "color 150ms ease",
							}}
							title={isSortable ? `Sort by ${col.label}` : undefined}
							aria-sort={isActive ? (sortDir === "desc" ? "descending" : "ascending") : undefined}
						>
							<span
								className="font-bold uppercase"
								style={{
									fontSize: FONT.SMALL,
									color: isActive
										? theme.colors.primaryBrand
										: isHovered
											? theme.colors.primaryBrand
											: theme.colors.textSecondary,
									transition: "color 150ms ease",
								}}
							>
								{col.label}
							</span>

							{isSortable && (
								<SortIcon
									active={isActive}
									dir={sortDir}
									color={isHovered ? theme.colors.primaryBrand : theme.colors.textSecondary}
								/>
							)}
						</div>
					);
				})}
			</div>

			{/* ── Scrollable rows ── */}
			<div
				className="flex-1 min-h-0 relative overflow-hidden"
				style={{ backgroundColor: theme.colors.card1 }}
			>
				<div
					className="absolute top-0 left-0 right-0 h-5 z-10 pointer-events-none transition-opacity duration-200"
					style={{
						background: `linear-gradient(to bottom, ${theme.colors.card1}, transparent)`,
						opacity: atTop ? 0 : 1,
					}}
				/>

				<div
					ref={listRef}
					onScroll={onScroll}
					className="h-full overflow-y-auto overflow-x-hidden py-1.5 px-2"
					style={{
						scrollbarWidth: "thin",
						scrollbarColor: theme.colors.primaryActive + " transparent",
						scrollbarGutter: "stable",
					}}
				>
					{loading ? (
						<DeviceListSkeleton theme={theme} />
					) : pageDevices.length > 0 ? (
						pageDevices.map((device, localIdx) => (
							<DeviceRow
								key={device.switch_id ?? `${device.id}-${localIdx}`}
								device={device}
								selected={selected === globalIndex(localIdx)}
								onClick={() => onSelect(globalIndex(localIdx))}
								isEven={localIdx % 2 === 0}
							/>
						))
					) : (
						<EmptyState />
					)}
				</div>

				<div
					className="absolute bottom-0 left-0 right-0 h-6 z-10 pointer-events-none transition-opacity duration-200"
					style={{
						background: `linear-gradient(to top, ${theme.colors.card1}, transparent)`,
						opacity: atBottom ? 0 : 1,
					}}
				/>
			</div>

			{totalPages > 1 && (
				<Pagination
					page={page}
					totalPages={totalPages}
					onPrev={() => setPage((p) => Math.max(1, p - 1))}
					onNext={() => setPage((p) => Math.min(totalPages, p + 1))}
					onGoto={setPage}
				/>
			)}
		</div>
	);
};

export default DeviceList;
