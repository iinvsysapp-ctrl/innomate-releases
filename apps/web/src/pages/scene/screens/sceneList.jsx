import {
	apiService,
	createSceneData,
	getAllScene,
	getInitialSceneData,
	LIGHT_DIMMER,
	mapSceneData,
	NetworkErrorScreen,
	removeScene,
	sceneListCreation,
	toastError,
	toastSuccess,
	updateSceneData,
	useNetworkFetch,
	useTheme,
	getSceneNameError,
	elementProps,
	ArrowIcon,
} from "@packages/shared";
import { useState, useCallback, useRef, useEffect } from "react";
import { SCENE_LIMIT } from "../../../constant";
import DimmerSlider from "../../switches/DimmerSlider";
import { useSelector } from "react-redux";
import { THERMOSTAT } from "@packages/shared/src/commonService/commonConfiguration/commonConstants";
import { FONT } from "../../../config/fontConfig";

// ─── Helpers ──────────────────────────────────────────────────────────────────
function getBadge(name = "") {
	const parts = name.trim().split(/\s+/);
	if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
	return (parts[0]?.[0] || "?").toUpperCase();
}

// ─── SceneBadge ───────────────────────────────────────────────────────────────
function SceneBadge({ name, size = "md", theme }) {
	const badge = getBadge(name);
	const cls =
		size === "lg"
			? "w-12 h-12 text-base"
			: size === "sm"
				? "w-8 h-8 text-xs"
				: "w-10 h-10 text-sm";
	return (
		<div
			className={`${cls} rounded-xl flex items-center justify-center flex-shrink-0 font-semibold`}
			style={{ background: theme.colors.primaryLight, color: theme.colors.primaryBrand }}
		>
			{badge}
		</div>
	);
}

const XIcon = () => (
	<svg
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2"
		style={{ width: 16, height: 16 }}
	>
		<line x1="18" y1="6" x2="6" y2="18" />
		<line x1="6" y1="6" x2="18" y2="18" />
	</svg>
);

const InfoModal = ({ visible, onClose }) => {
	if (!visible) return null;
	const { theme } = useTheme();
	const bullets = [
		`Users can create up to ${SCENE_LIMIT} scenes per account.`,
		"Scenes are one-time triggers (not continuous modes) and do not maintain an end state.",
		"While triggering a scene, if some devices are not connected, offline, or powered off, those devices will be skipped for that scene action.",
		"While triggering a scene, it will override the running schedule and existing ON/OFF state.",
	];
	return (
		<div
			style={{
				position: "fixed",
				inset: 0,
				zIndex: 50,
				display: "flex",
				alignItems: "center",
				justifyContent: "center",
				backgroundColor: "rgba(0,0,0,0.4)",
				padding: "16px",
			}}
		>
			<div
				style={{
					backgroundColor: theme.colors.card2,
					borderRadius: 20,
					padding: 24,
					width: "100%",
					maxWidth: 380,
				}}
			>
				<div
					style={{
						display: "flex",
						justifyContent: "space-between",
						alignItems: "center",
						marginBottom: 16,
					}}
				>
					<span style={{ fontWeight: 700, fontSize: 15, color: theme.colors.textPrimary }}>
						Scene Info
					</span>
					<button
						{...elementProps("SceneList_Close_Button")}
						onClick={onClose}
						style={{
							background: "none",
							border: "none",
							cursor: "pointer",
							color: theme.colors.textSecondary,
						}}
					>
						<XIcon />
					</button>
				</div>
				<div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
					{bullets.map((b, i) => (
						<div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
							<span
								style={{
									marginTop: 5,
									width: 6,
									height: 6,
									borderRadius: "50%",
									backgroundColor: "#797979",
									flexShrink: 0,
									display: "inline-block",
								}}
							/>
							<span style={{ fontSize: 13, color: theme.colors.textSecondary, lineHeight: 1.55 }}>
								{b}
							</span>
						</div>
					))}
				</div>
				<button
					{...elementProps("SceneList_Close_Button")}
					onClick={onClose}
					style={{
						marginTop: 20,
						width: "100%",
						padding: "11px 0",
						borderRadius: 12,
						backgroundColor: theme.colors.primaryBrand,
						color: "#fff",
						fontWeight: 600,
						fontSize: 14,
						border: "none",
						cursor: "pointer",
					}}
				>
					Ok
				</button>
			</div>
		</div>
	);
};

// ─── ConfirmModal ─────────────────────────────────────────────────────────────
function ConfirmModal({ title, message, onConfirm, onCancel, danger = true, theme }) {
	return (
		<div
			className="fixed inset-0 z-50 flex items-center justify-center"
			style={{ background: "rgba(0,0,0,0.4)" }}
		>
			<div
				className="rounded-2xl shadow-2xl w-full max-w-sm mx-4 p-8 flex flex-col items-center gap-4"
				style={{ background: theme.colors.card1 }}
			>
				<div
					className="w-14 h-14 rounded-full flex items-center justify-center"
					style={{ background: danger ? "#FEE2E2" : theme.colors.primaryLight }}
				>
					<svg width="28" height="28" viewBox="0 0 24 24" fill="none">
						<path
							d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"
							stroke={danger ? theme.colors.red : theme.colors.primaryBrand}
							strokeWidth="2"
							strokeLinecap="round"
							strokeLinejoin="round"
						/>
						<path
							d="M10 11v6M14 11v6"
							stroke={danger ? theme.colors.red : theme.colors.primaryBrand}
							strokeWidth="2"
							strokeLinecap="round"
						/>
					</svg>
				</div>
				<h3 className="text-xl font-bold" style={{ color: theme.colors.textPrimary }}>
					{title}
				</h3>
				<p
					className="text-sm text-center leading-relaxed"
					style={{ color: theme.colors.textSecondary }}
				>
					{message}
				</p>
				<button
					{...elementProps("SceneList_Confirm_Button")}
					onClick={onConfirm}
					className="w-full py-3 rounded-full text-white font-semibold text-sm hover:opacity-90 transition-opacity"
					style={{
						background: danger ? theme.colors.red : theme.colors.primaryBrand,
						cursor: "pointer",
					}}
				>
					Confirm
				</button>
				<button
					{...elementProps("SceneList_Cancel_Button")}
					onClick={onCancel}
					className="w-full py-3 rounded-full text-sm font-semibold border transition-colors"
					style={{
						color: theme.colors.textSecondary,
						cursor: "pointer",
						borderColor: theme.colors.divider1,
					}}
				>
					Cancel
				</button>
			</div>
		</div>
	);
}

// ─── SwitchRow ────────────────────────────────────────────────────────────────
function SwitchRow({ sw, state, onStateChange, onLevelChange, readOnly = false, theme }) {
	const isThermostat = sw.switch_type === THERMOSTAT;

	const handleOn = () => {
		if (readOnly || isThermostat) return;
		onStateChange(state === true ? null : true);
	};
	const handleOff = () => {
		if (readOnly || isThermostat) return;
		onStateChange(state === false ? null : false);
	};

	return (
		<div
			className="py-4 border-t first:border-0 first:pt-3"
			style={{ borderColor: theme.colors.divider1 }}
		>
			<div
				className="flex items-center justify-between gap-3"
				style={{ opacity: isThermostat ? 0.5 : 1 }}
			>
				<div className="min-w-0 flex-1">
					<div
						className="text-sm font-semibold truncate"
						style={{ color: theme.colors.textPrimary }}
					>
						{sw.switch_name}
					</div>
					<div className="text-xs truncate mt-0.5" style={{ color: theme.colors.textSecondary }}>
						{sw.switch_type}
					</div>
				</div>

				{!readOnly ? (
					<div className="flex items-center gap-1.5 flex-shrink-0">
						<button
							{...elementProps("SceneList_On_Button")}
							onClick={handleOn}
							className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all"
							style={
								state === true
									? {
											background: theme.colors.primaryBrand,
											borderColor: theme.colors.primaryBrand,
											color: "#fff",
										}
									: {
											background: "transparent",
											borderColor: theme.colors.primaryBrand,
											color: theme.colors.textSecondary,
										}
							}
						>
							<span
								className="w-1.5 h-1.5 rounded-full flex-shrink-0"
								style={{ background: state === true ? "#fff" : "#9CA3AF" }}
							/>
							On
						</button>
						<button
							{...elementProps("SceneList_Off_Button")}
							onClick={handleOff}
							className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all"
							style={
								state === false
									? {
											background: theme.colors.primaryBrand,
											borderColor: theme.colors.primaryBrand,
											color: "#fff",
										}
									: {
											background: "transparent",
											borderColor: theme.colors.primaryBrand,
											color: theme.colors.textSecondary,
										}
							}
						>
							<span
								className="w-1.5 h-1.5 rounded-full flex-shrink-0"
								style={{ background: state === false ? "#fff" : "#9CA3AF" }}
							/>
							Off
						</button>
					</div>
				) : (
					<div className="flex-shrink-0">
						{state === true && (
							<span
								className="text-xs font-bold px-5 py-2 rounded-full text-white"
								style={{ background: theme.colors.primaryBrand }}
							>
								On
							</span>
						)}
						{state === false && (
							<span
								className="text-xs font-bold px-5 py-2 rounded-full text-white"
								style={{ background: theme.colors.primaryBrand }}
							>
								Off
							</span>
						)}
						{(state === null || state === undefined) && (
							<span className="text-xs px-5 py-2 rounded-full bg-gray-100 text-gray-400">—</span>
						)}
					</div>
				)}
			</div>
			{isThermostat && (
				<p className="mt-1 text-xs" style={{ color: theme.colors.red }}>
					Scene is currently not available for thermostat
				</p>
			)}
			{sw.is_dimmer_supported && state === true && (
				<DimmerSlider
					value={sw.current_level ?? 50}
					onChange={onLevelChange}
					onChangeComplete={() => {}}
					disabled={readOnly}
					label={sw.switch_type === LIGHT_DIMMER ? "Brightness" : "Speed"}
				/>
			)}
		</div>
	);
}

// ─── LocationCard ─────────────────────────────────────────────────────────────
function LocationCard({
	loc,
	switchStates,
	onStateChange,
	onLevelChange,
	readOnly = false,
	theme,
}) {
	return (
		<div
			className="rounded-2xl overflow-hidden"
			style={{ background: theme.colors.card1, width: "370px" }}
		>
			{/* Header */}
			<div className="px-4 pt-4 pb-3 border-b" style={{ borderColor: theme.colors.divider1 }}>
				<div className="flex items-center gap-3">
					<div
						className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
						style={{ background: theme.colors.primaryBrand }}
					>
						{loc.username?.[0]?.toUpperCase() || "U"}
					</div>
					<div className="min-w-0">
						<div
							className="text-sm font-semibold truncate"
							style={{ color: theme.colors.textPrimary }}
						>
							{loc.username}
						</div>
						<div className="text-xs truncate" style={{ color: theme.colors.textSecondary }}>
							{loc.location_path?.join(" > ")}
						</div>
					</div>
				</div>
			</div>

			{/* Switch rows */}
			<div className="px-4 pb-2">
				{loc.switches.map((sw) => {
					const key = `${loc.location_id}__${sw.device_id}__${sw.switch_id}`;
					const st = switchStates[key] ?? {
						desired_state: sw.desired_state ?? null,
						current_level: sw.current_level ?? 50,
						is_dimmer_supported: sw.is_dimmer_supported ?? false,
					};
					return (
						<SwitchRow
							key={key}
							sw={{
								...sw,
								current_level: st.current_level,
								is_dimmer_supported: st.is_dimmer_supported,
							}}
							state={st.desired_state}
							onStateChange={(v) => onStateChange(key, v)}
							onLevelChange={(v) => onLevelChange(key, v)}
							readOnly={readOnly}
							theme={theme}
						/>
					);
				})}
			</div>
		</div>
	);
}

// ─── Pagination ───────────────────────────────────────────────────────────────
function Pagination({ currentPage, totalPages, onChange, theme }) {
	if (totalPages <= 1) return null;

	const getPages = () => {
		const pages = [];
		const range = 2;
		for (let i = 1; i <= totalPages; i++) {
			if (i === 1 || i === totalPages || (i >= currentPage - range && i <= currentPage + range)) {
				pages.push(i);
			} else if (pages[pages.length - 1] !== "...") {
				pages.push("...");
			}
		}
		return pages;
	};

	return (
		<div className="flex items-center justify-center gap-1.5 mt-6 pb-2">
			<button
				{...elementProps("SceneList_Button7")}
				onClick={() => onChange(Math.max(1, currentPage - 1))}
				disabled={currentPage === 1}
				className="w-8 h-8 rounded-full flex items-center justify-center border disabled:opacity-40 transition-colors"
				style={{ borderColor: theme.colors.divider1 }}
			>
				<svg width="14" height="14" viewBox="0 0 24 24" fill="none">
					<path
						d="M15 18l-6-6 6-6"
						stroke={theme.colors.textPrimary}
						strokeWidth="2"
						strokeLinecap="round"
					/>
				</svg>
			</button>
			{getPages().map((p, i) =>
				p === "..." ? (
					<span
						key={`ellipsis-${i}`}
						className="w-8 h-8 flex items-center justify-center text-sm"
						style={{ color: theme.colors.textSecondary }}
					>
						…
					</span>
				) : (
					<button
						{...elementProps("SceneList_Button8")}
						key={p}
						onClick={() => onChange(p)}
						className="w-8 h-8 rounded-full text-sm font-semibold transition-all"
						style={
							p === currentPage
								? { background: theme.colors.primaryBrand, color: "#fff" }
								: { background: "transparent", color: theme.colors.textSecondary }
						}
					>
						{p}
					</button>
				),
			)}
			<button
				{...elementProps("SceneList_Button9")}
				onClick={() => onChange(Math.min(totalPages, currentPage + 1))}
				disabled={currentPage === totalPages}
				className="w-8 h-8 rounded-full flex items-center justify-center border disabled:opacity-40 transition-colors"
				style={{ borderColor: theme.colors.divider1 }}
			>
				<svg width="14" height="14" viewBox="0 0 24 24" fill="none">
					<path
						d="M9 18l6-6-6-6"
						stroke={theme.colors.textPrimary}
						strokeWidth="2"
						strokeLinecap="round"
					/>
				</svg>
			</button>
		</div>
	);
}

// ─── SceneCardSkeleton ────────────────────────────────────────────────────────
function SceneCardSkeleton({ theme }) {
	return (
		<div
			className="rounded-2xl px-3 py-5 animate-pulse"
			style={{ background: theme.colors.card1 }}
		>
			<div className="flex items-center gap-3 mb-5">
				<div
					className="w-10 h-10 rounded-xl shrink-0"
					style={{ background: theme.colors.divider1 }}
				/>
				<div className="flex-1 h-4 rounded-lg" style={{ background: theme.colors.divider1 }} />
			</div>
			<div
				className="w-full h-9 rounded-full mt-3 mb-4"
				style={{ background: theme.colors.divider1 }}
			/>
		</div>
	);
}

function LocationCardSkeleton({ theme, rows = 2 }) {
	return (
		<div
			className="rounded-2xl overflow-hidden animate-pulse"
			style={{ background: theme.colors.card1, width: "370px" }}
		>
			<div className="px-4 pt-4 pb-3 border-b" style={{ borderColor: theme.colors.divider1 }}>
				<div className="flex items-center gap-3">
					<div className="w-9 h-9 rounded-full" style={{ background: theme.colors.divider1 }} />
					<div className="flex-1">
						<div className="h-3 w-28 rounded" style={{ background: theme.colors.divider1 }} />
						<div className="h-2 w-40 rounded mt-2" style={{ background: theme.colors.divider1 }} />
					</div>
				</div>
			</div>
			<div className="px-4 pb-2">
				{Array.from({ length: rows }).map((_, i) => (
					<div
						key={i}
						className="py-4 border-t first:border-0 first:pt-3"
						style={{ borderColor: theme.colors.divider1 }}
					>
						<div className="flex items-center justify-between gap-3">
							<div className="min-w-0 flex-1">
								<div className="h-3 w-24 rounded" style={{ background: theme.colors.divider1 }} />
								<div className="h-2 w-20 rounded mt-2" style={{ background: theme.colors.divider1 }} />
							</div>
							<div className="w-16 h-7 rounded-full" style={{ background: theme.colors.divider1 }} />
						</div>
					</div>
				))}
			</div>
		</div>
	);
}

// ─── SCENE LIST ───────────────────────────────────────────────────────────────
function SceneList({
	scenes,
	onAddScene,
	onViewScene,
	onDeleteScenes,
	loading,
	error,
	onRetry,
}) {
	const [deleteMode, setDeleteMode] = useState(false);
	const [selected, setSelected] = useState(new Set());
	const [showConfirm, setShowConfirm] = useState(false);
	const [triggeringSceneId, setTriggeringSceneId] = useState(null);

	const { theme } = useTheme();
	const user_id = useSelector((state) => state.user_state.user_id);

	const allSelected = scenes.length > 0 && selected.size === scenes.length;

	const toggleScene = (id) => {
		setSelected((prev) => {
			const next = new Set(prev);
			next.has(id) ? next.delete(id) : next.add(id);
			return next;
		});
	};

	const handleSelectAll = () => {
		setSelected(allSelected ? new Set() : new Set(scenes.map((s) => s._id)));
	};

	const enterDeleteMode = () => {
		setDeleteMode(true);
		setSelected(new Set());
	};

	const cancelDeleteMode = () => {
		setDeleteMode(false);
		setSelected(new Set());
	};

	const handleConfirmDelete = async () => {
		await onDeleteScenes([...selected]);
		setShowConfirm(false);
		setDeleteMode(false);
		setSelected(new Set());
	};

	const handleSceneTrigger = async (sceneId) => {
		if (!sceneId || triggeringSceneId) return;
		setTriggeringSceneId(sceneId);
		try {
			await sceneListCreation(sceneId, { userDetails: user_id });
		} finally {
			setTriggeringSceneId(null);
		}
	};

	return (
		<div className="flex flex-col h-full">
			{/* ── Scrollable body ── */}
			<div className="flex-1 overflow-y-auto ">
				{/* Header row */}
				<div className="flex items-center justify-between mb-1">
					<h1 className="text-2xl font-bold" style={{ color: theme.colors.textPrimary }}>
						Scenes
					</h1>
					<div className="flex items-center gap-3">
						{deleteMode ? (
							<button
								{...elementProps("SceneList_CancelDeleteMode_Button")}
								onClick={cancelDeleteMode}
								className="px-5 py-2 rounded-full text-sm font-semibold border transition-colors"
								style={{
									borderColor: theme.colors.divider1,
									color: theme.colors.textSecondary,
									cursor: "pointer",
								}}
							>
								Cancel
							</button>
						) : (
							<></>
						)}
						<button
							onClick={onAddScene}
							className="px-10 py-2 rounded-full text-sm font-semibold text-white"
							style={{ background: theme.colors.primaryBrand, cursor: "pointer" }}
							{...elementProps("SceneList_AddSceneButton")}
						>
							Add scene
						</button>
					</div>
				</div>
				<p className="text-sm mb-5" style={{ color: theme.colors.textSecondary }}>
					Scene to control multiple devices together. Set actions like lighting, temperature, and
					more — all in one tap.
				</p>

				{/* Select All – right-aligned, only in delete mode */}
				{deleteMode && scenes.length > 0 && (
					<div className="flex justify-end mb-3">
						<button
							{...elementProps("SceneList_SelectAll_Button")}
							onClick={handleSelectAll}
							className="text-sm font-semibold"
							style={{ color: theme.colors.primaryBrand, cursor: "pointer" }}
						>
							{allSelected ? "Unselect All" : "Select All"}
						</button>
					</div>
				)}

				{/* Loading skeleton */}
				{loading && (
					<div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
						{Array.from({ length: 8 }).map((_, i) => (
							<SceneCardSkeleton key={i} theme={theme} />
						))}
					</div>
				)}

				{/* Empty state */}
				{!loading && scenes.length === 0 && (
					<div className="flex flex-col items-center justify-center h-80 gap-4">
						<div
							className="w-20 h-20 rounded-full flex items-center justify-center"
							style={{ background: theme.colors.primaryLight }}
						>
							<svg
								width={35}
								height={35}
								viewBox="0 0 35 35"
								fill="none"
								xmlns="http://www.w3.org/2000/svg"
							>
								<path
									d="M16.0669 4.10464C16.1293 3.7701 16.3069 3.46795 16.5687 3.25052C16.8305 3.03309 17.1601 2.91406 17.5004 2.91406C17.8407 2.91406 18.1703 3.03309 18.4321 3.25052C18.6939 3.46795 18.8715 3.7701 18.9339 4.10464L20.4666 12.2101C20.5755 12.7863 20.8556 13.3164 21.2702 13.7311C21.6849 14.1457 22.215 14.4258 22.7912 14.5346L30.8966 16.0673C31.2312 16.1298 31.5333 16.3073 31.7508 16.5692C31.9682 16.831 32.0872 17.1606 32.0872 17.5009C32.0872 17.8412 31.9682 18.1708 31.7508 18.4326C31.5333 18.6944 31.2312 18.8719 30.8966 18.9344L22.7912 20.4671C22.215 20.576 21.6849 20.856 21.2702 21.2707C20.8556 21.6854 20.5755 22.2155 20.4666 22.7917L18.9339 30.8971C18.8715 31.2317 18.6939 31.5338 18.4321 31.7513C18.1703 31.9687 17.8407 32.0877 17.5004 32.0877C17.1601 32.0877 16.8305 31.9687 16.5687 31.7513C16.3069 31.5338 16.1293 31.2317 16.0669 30.8971L14.5341 22.7917C14.4253 22.2155 14.1452 21.6854 13.7306 21.2707C13.3159 20.856 12.7858 20.576 12.2096 20.4671L4.10415 18.9344C3.76961 18.8719 3.46746 18.6944 3.25003 18.4326C3.0326 18.1708 2.91357 17.8412 2.91357 17.5009C2.91357 17.1606 3.0326 16.831 3.25003 16.5692C3.46746 16.3073 3.76961 16.1298 4.10415 16.0673L12.2096 14.5346C12.7858 14.4258 13.3159 14.1457 13.7306 13.7311C14.1452 13.3164 14.4253 12.7863 14.5341 12.2101L16.0669 4.10464Z"
									stroke={theme.colors.primaryBrand}
									strokeWidth={2.92}
									strokeLinecap="round"
									strokeLinejoin="round"
								/>
								<path
									d="M29.1665 2.91699V8.7509"
									stroke={theme.colors.primaryBrand}
									strokeWidth={3.91615}
									strokeLinecap="round"
									strokeLinejoin="round"
								/>
								<path
									d="M32.0839 5.83496H26.25"
									stroke={theme.colors.primaryBrand}
									strokeWidth={2.92}
									strokeLinecap="round"
									strokeLinejoin="round"
								/>
								<path
									d="M5.83346 32.0829C7.44444 32.0829 8.75041 30.777 8.75041 29.166C8.75041 27.555 7.44444 26.249 5.83346 26.249C4.22247 26.249 2.9165 27.555 2.9165 29.166C2.9165 30.777 4.22247 32.0829 5.83346 32.0829Z"
									stroke={theme.colors.primaryBrand}
									strokeWidth={2.92}
									strokeLinecap="round"
									strokeLinejoin="round"
								/>
							</svg>
						</div>
						<h2 className="text-xl font-bold" style={{ color: theme.colors.textPrimary }}>
							Create a New Scene
						</h2>
						<p
							className="text-sm text-center max-w-xs"
							style={{ color: theme.colors.textSecondary }}
						>
							Control multiple devices at once by grouping actions into a single scene
						</p>
						<button
							{...elementProps("SceneList_AddScene_Button")}
							onClick={onAddScene}
							className="flex items-center gap-2 px-8 py-3 rounded-full text-white font-semibold text-sm shadow"
							style={{ background: theme.colors.primaryBrand, cursor: "pointer" }}
						>
							<span className="text-lg leading-none">+</span> Create New Scene
						</button>
					</div>
				)}

				{/* Scene grid */}
				{!loading && scenes.length > 0 && (
					<div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
						{scenes.map((scene) => {
							const isSelected = selected.has(scene._id);
							return (
								<div
									key={scene._id}
									onClick={() => {
										if (deleteMode) toggleScene(scene._id);
										else onViewScene(scene);
									}}
									className="rounded-2xl px-3 py-5 cursor-pointer relative transition-all"
									style={{
										border: isSelected
											? `2px solid ${theme.colors.primaryBrand}`
											: "2px solid transparent",
										background: theme.colors.card1,
									}}
								>
									{/* Checkbox */}
									{deleteMode && (
										<div
											className="absolute top-3.5 right-3.5 w-5 h-5 rounded border-2 flex items-center justify-center transition-all cursor-pointer z-10"
											style={
												isSelected
													? {
															background: theme.colors.primaryBrand,
															borderColor: theme.colors.primaryBrand,
														}
													: { background: theme.colors.card1, borderColor: theme.colors.divider1 }
											}
											onClick={(e) => {
												e.stopPropagation();
												toggleScene(scene._id);
											}}
										>
											{isSelected && (
												<svg width="11" height="11" viewBox="0 0 24 24" fill="none">
													<path d="M5 13l4 4L19 7" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
												</svg>
											)}
										</div>
									)}

									{/* Badge + name */}
									<div className="flex items-center gap-3 mb-5">
										<SceneBadge name={scene.scene_name} size="md" theme={theme} />
										<div className="flex-1 min-w-0">
											<div
												className="font-semibold text-sm truncate"
												style={{ color: theme.colors.textPrimary }}
											>
												{scene.scene_name}
											</div>
										</div>
										{!deleteMode && (
											<svg
												width="16"
												height="16"
												viewBox="0 0 24 24"
												fill="none"
												className="flex-shrink-0"
											>
												<path
													d="M9 18l6-6-6-6"
													stroke={theme.colors.textSecondary}
													strokeWidth="2"
													strokeLinecap="round"
												/>
											</svg>
										)}
									</div>

									<button
										{...elementProps("SceneList_Button13")}
										className="w-full py-2.5 mt-3 mb-4 rounded-full text-white text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-70"
										style={{
											background: theme.colors.primaryBrand,
											cursor: triggeringSceneId === scene._id ? "not-allowed" : "pointer",
										}}
										onClick={(e) => {
											e.stopPropagation();
											handleSceneTrigger(scene._id);
										}}
										disabled={triggeringSceneId === scene._id}
									>
										{triggeringSceneId === scene._id ? (
											<span className="inline-flex items-center gap-2">
												<svg
													className="animate-spin"
													width="14"
													height="14"
													viewBox="0 0 24 24"
													fill="none"
												>
													<circle
														cx="12"
														cy="12"
														r="10"
														stroke="currentColor"
														strokeWidth="3"
														opacity="0.35"
													/>
													<path
														d="M22 12a10 10 0 0 1-10 10"
														stroke="currentColor"
														strokeWidth="3"
														strokeLinecap="round"
													/>
												</svg>
												Starting...
											</span>
										) : (
											"Let's Start"
										)}
									</button>
								</div>
							);
						})}
					</div>
				)}
			</div>

			{/* Bottom delete bar – always visible in delete mode, pinned to bottom */}
			{deleteMode && (
				<div
					className="flex items-center justify-between px-6 py-4 border-t flex-shrink-0"
					style={{
						background: theme.colors.card1,
						borderColor: theme.colors.divider1,
						boxShadow: "0 -4px 16px rgba(0,0,0,0.08)",
					}}
				>
					<span className="text-sm font-semibold" style={{ color: theme.colors.textPrimary }}>
						{selected.size > 0
							? `${selected.size} scene${selected.size > 1 ? "s" : ""} selected`
							: "No scenes selected"}
					</span>
					<button
						{...elementProps("SceneList_Button14")}
						onClick={() => selected.size > 0 && setShowConfirm(true)}
						disabled={selected.size === 0}
						className="flex items-center gap-2 px-6 py-2.5 rounded-full text-white font-semibold text-sm transition-opacity disabled:opacity-40"
						style={{
							background: theme.colors.red,
							cursor: selected.size > 0 ? "pointer" : "not-allowed",
						}}
					>
						<svg width="15" height="15" viewBox="0 0 24 24" fill="none">
							<path
								d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"
								stroke="white"
								strokeWidth="2"
								strokeLinecap="round"
								strokeLinejoin="round"
							/>
						</svg>
						Delete Scene
					</button>
				</div>
			)}

			{showConfirm && (
				<ConfirmModal
					title="Delete Scene"
					message={`Are you sure you want to delete ${selected.size} scene${selected.size > 1 ? "s" : ""}? This action cannot be undone.`}
					onConfirm={handleConfirmDelete}
					onCancel={() => setShowConfirm(false)}
					theme={theme}
				/>
			)}
		</div>
	);
}

// ─── SCENE VIEW (read-only) ───────────────────────────────────────────────────
function SceneView({ scene, onBack, onEdit, onRemoved }) {
	const { theme } = useTheme();
	const user_id = useSelector((state) => state.user_state.user_id);

	const [sceneName, setSceneName] = useState(scene.scene_name);
	const [locationData, setLocationData] = useState([]);
	const [switchStates, setSwitchStates] = useState({});
	const [currentPage, setCurrentPage] = useState(1);
	const [totalPages, setTotalPages] = useState(1);
	const [showRemoveConfirm, setShowRemoveConfirm] = useState(false);
	const [showInfo, setShowInfo] = useState(false);
	const [isLoading, setisLoading] = useState(false);

	const fetchMapping = useCallback(async () => {
		setLoading(true);
		try {
			const raw = await mapSceneData(true, scene._id, currentPage);
			setSceneName(raw?.scene?.scene_name || scene.scene_name);
			setTotalPages(raw?.total_pages || 1);
			const locs = raw?.data || [];
			setLocationData(locs);
			const states = {};
			locs.forEach((loc) => {
				loc.switches.forEach((sw) => {
					const key = `${loc.location_id}__${sw.device_id}__${sw.switch_id}`;
					states[key] = {
						desired_state: sw.desired_state ?? null,
						current_level: sw.current_level ?? 50,
						is_dimmer_supported: sw.is_dimmer_supported ?? false,
					};
				});
			});
		} catch (e) {
			console.error(e);
		}

		setSwitchStates(states);
	}, [scene._id, currentPage]);

	const {
		loading,
		error: mapError,
		retry: retryMapping,
	} = useNetworkFetch(fetchMapping, [scene._id, currentPage]);

	const handleRemove = async () => {
		try {
			const result = await removeScene(scene._id);
			if (result?.status >= 200 && result?.status <= 299) {
				setShowRemoveConfirm(false);
				onRemoved();
				toastSuccess("Scene removed successfully");
			}
		} catch (e) {
			console.error(e);
			setShowRemoveConfirm(false);
		}
	};

	const handleSceneTrigger = async () => {
		if (isLoading) return;
		setisLoading(true);
		try {
			await sceneListCreation(scene._id, { userDetails: user_id });
		} finally {
			setisLoading(false);
		}
	};

	return (
		<div className="flex flex-col h-full">
			{/* ── Sticky header ── */}
			<div className="flex-shrink-0 pb-4 border-b" style={{ borderColor: theme.colors.divider1 }}>
				<div className="flex items-center justify-between mb-1">
					<div className="flex items-center gap-3">
						<button
							{...elementProps("SceneList_Back_Button")}
							onClick={onBack}
							className="flex justify-center items-center h-8 w-8 rounded-full border border-[rgba(216,210,202,0.6)] cursor-pointer hover:bg-[rgba(201,163,95,0.08)] transition-colors"
							style={{
								backgroundColor: theme.colors.card1,
							}}
						>
							<ArrowIcon height={12} color={theme.colors.textPrimary} />
						</button>
						<h1
							className="font-bold leading-tight"
							style={{
								color: theme.colors.text,
								fontSize: FONT.SCREENTITLE,
								margin: 0,
							}}
						>
							Smart Scene
						</h1>
					</div>
					<div className="flex items-center gap-3">
						<button
							{...elementProps("SceneList_Edit_Button")}
							onClick={onEdit}
							className="px-5 py-2 rounded-full text-sm font-semibold border transition-colors"
							style={{
								color: theme.colors.textPrimary,
								borderColor: theme.colors.divider1,
								cursor: "pointer",
							}}
						>
							Edit
						</button>
						<button
							{...elementProps("SceneList_Button17")}
							onClick={() => setShowRemoveConfirm(true)}
							className="px-5 py-2 rounded-full text-sm font-semibold border transition-colors"
							style={{ borderColor: theme.colors.red, color: theme.colors.red, cursor: "pointer" }}
						>
							Remove
						</button>
						<button
							{...elementProps("SceneList_SceneTrigger_Button")}
							className="px-6 py-2 rounded-full text-sm font-semibold text-white transition-opacity disabled:opacity-70"
							style={{
								background: theme.colors.primaryBrand,
								cursor: isLoading ? "not-allowed" : "pointer",
							}}
							onClick={handleSceneTrigger}
							disabled={isLoading}
						>
							{isLoading ? (
								<span className="inline-flex items-center gap-2">
									<svg className="animate-spin" width="14" height="14" viewBox="0 0 24 24" fill="none">
										<circle
											cx="12"
											cy="12"
											r="10"
											stroke="currentColor"
											strokeWidth="3"
											opacity="0.35"
										/>
										<path
											d="M22 12a10 10 0 0 1-10 10"
											stroke="currentColor"
											strokeWidth="3"
											strokeLinecap="round"
										/>
									</svg>
									Starting...
								</span>
							) : (
								"Let's start"
							)}
						</button>
					</div>
				</div>
				<p className="text-sm ml-11" style={{ color: theme.colors.textSecondary }}>
					Easily control multiple devices at once using a single ON/OFF action.{" "}
					<span
						className="underline cursor-pointer"
						style={{ color: theme.colors.primaryBrand }}
						onClick={() => setShowInfo(true)}
					>
						Click here for more info
					</span>
				</p>
			</div>

			{/* ── Scrollable body ── */}
			<div className="flex-1 overflow-y-auto  pt-4 pb-6">
				{/* Scene Name – read-only */}
				<div className="mb-6 pt-2">
					<label
						className="block text-sm font-semibold mb-2"
						style={{ color: theme.colors.textPrimary }}
					>
						Scene Name
					</label>
					<div
						className="w-full max-w-lg px-4 py-3 rounded-xl text-sm"
						style={{ background: theme.colors.card1, color: theme.colors.textPrimary }}
					>
						{sceneName}
					</div>
				</div>

				<p className="text-sm font-medium mb-4" style={{ color: theme.colors.textPrimary }}>
					Define what happens when this scene is activated.
				</p>

				{loading ? (
					<div className="flex flex-wrap gap-4">
						{Array.from({ length: Math.max(locationData.length, 1) }).map((_, i) => (
							<LocationCardSkeleton key={i} theme={theme} rows={2} />
						))}
					</div>
				) : (
					<>
						<div className="flex flex-wrap gap-4">
							{locationData.map((loc) => (
								<LocationCard
									key={loc.location_id}
									loc={loc}
									switchStates={switchStates}
									onStateChange={() => {}}
									onLevelChange={() => {}}
									readOnly
									theme={theme}
								/>
							))}
						</div>

						<p className="text-sm font-medium mb-4" style={{ color: theme.colors.textPrimary }}>
							Define what happens when this scene is activated.
						</p>

						{loading ? (
							<div className="flex flex-wrap gap-4">
								{Array.from({ length: Math.max(locationData.length, 1) }).map((_, i) => (
									<LocationCardSkeleton key={i} theme={theme} rows={2} />
								))}
							</div>
						) : (
							<div className="flex flex-wrap gap-4">
								{locationData.map((loc) => (
									<LocationCard
										key={loc.location_id}
										loc={loc}
										switchStates={switchStates}
										onStateChange={() => {}}
										onLevelChange={() => {}}
										readOnly
										theme={theme}
									/>
								))}
							</div>
						)}
						<Pagination
							currentPage={currentPage}
							totalPages={totalPages}
							onChange={setCurrentPage}
							theme={theme}
						/>
					</>
				)}
			</div>

			{showRemoveConfirm && (
				<ConfirmModal
					title="Remove Scene"
					message="Are you sure you want to delete this scene? This action cannot be undone."
					onConfirm={handleRemove}
					onCancel={() => setShowRemoveConfirm(false)}
					theme={theme}
				/>
			)}
			<InfoModal visible={showInfo} onClose={() => setShowInfo(false)} />
		</div>
	);
}

// ─── SCENE ADD / EDIT ─────────────────────────────────────────────────────────
function SceneAddEdit({ editScene, onBack, onSaved }) {
	const { theme } = useTheme();
	const isEdit = !!editScene;
	const [sceneName, setSceneName] = useState(editScene?.scene_name || "");
	const [sceneNameTouched, setSceneNameTouched] = useState(false);
	const [locationData, setLocationData] = useState([]);
	const [switchStates, setSwitchStates] = useState({});
	const [updatedKeys, setUpdatedKeys] = useState(new Set());
	const [currentPage, setCurrentPage] = useState(1);
	const [totalPages, setTotalPages] = useState(1);
	const [saving, setSaving] = useState(false);
	const [showRemoveConfirm, setShowRemoveConfirm] = useState(false);
	const [showInfo, setShowInfo] = useState(false);
	const allStatesRef = useRef({});
	const originalSceneNameRef = useRef(editScene?.scene_name || "");

	const fetchDetails = useCallback(async () => {
		const raw = isEdit
			? await mapSceneData(false, editScene._id, currentPage)
			: await getInitialSceneData(currentPage);
		const data = raw?.data || [];
		setTotalPages(raw?.total_pages || 1);
		if (isEdit && raw?.scene?.scene_name) {
			const fetchedName = raw.scene.scene_name;
			setSceneName(fetchedName);
			originalSceneNameRef.current = fetchedName;
		}
		setLocationData(data);

		data.forEach((loc) => {
			loc.switches.forEach((sw) => {
				const key = `${loc.location_id}__${sw.device_id}__${sw.switch_id}`;
				if (!(key in allStatesRef.current)) {
					allStatesRef.current[key] = {
						desired_state: sw.desired_state ?? null,
						current_level: sw.current_level ?? 50,
						is_dimmer_supported: sw.is_dimmer_supported ?? false,
					};
				}
			});
		});
		setSwitchStates({ ...allStatesRef.current });
	}, [currentPage, isEdit, editScene?._id]);

	const {
		loading,
		error: detailsError,
		retry: retryDetails,
	} = useNetworkFetch(fetchDetails, [currentPage, isEdit, editScene?._id]);

	const updateState = (key, desired_state) => {
		allStatesRef.current[key] = { ...allStatesRef.current[key], desired_state };
		setSwitchStates((prev) => ({ ...prev, [key]: { ...prev[key], desired_state } }));
		if (isEdit) setUpdatedKeys((prev) => new Set(prev).add(key));
	};

	const updateLevel = (key, current_level) => {
		allStatesRef.current[key] = { ...allStatesRef.current[key], current_level };
		setSwitchStates((prev) => ({ ...prev, [key]: { ...prev[key], current_level } }));
		if (isEdit) setUpdatedKeys((prev) => new Set(prev).add(key));
	};

	const buildPayload = () => {
		const keysToUse = Object.keys(allStatesRef.current);

		const map = {};
		keysToUse.forEach((key) => {
			const [loc_id, dev_id, sw_id] = key.split("__");
			const s = allStatesRef.current[key];
			if (!s || s.desired_state === null) return;
			const mapKey = `${loc_id}||${dev_id}`;
			if (!map[mapKey]) map[mapKey] = { location_id: loc_id, device_id: dev_id, switches: [] };
			const entry = {
				switch_id: sw_id,
				desired_state: s.desired_state,
				is_dimmer_supported: s.is_dimmer_supported,
			};
			if (s.is_dimmer_supported) entry.current_level = s.current_level;
			map[mapKey].switches.push(entry);
		});

		const trimmedName = sceneName.trim();
		return { scene_name: trimmedName, scene_mappings: Object.values(map) };
	};

	const handleSave = async () => {
		const nameChanged = sceneName.trim() !== originalSceneNameRef.current.trim();
		const shouldValidateName = !isEdit || nameChanged;
		const nameError = getSceneNameError(sceneName);
		if (shouldValidateName && nameError) {
			toastError(nameError);
			return;
		}

		setSaving(true);
		const payload = buildPayload();
		try {
			if (isEdit) {
				await updateSceneData(editScene._id, payload);
			} else {
				await createSceneData(payload);
			}
			onSaved();
		} catch (e) {
			console.error(e);
		} finally {
			setSaving(false);
		}
	};

	const handleRemove = async () => {
		try {
			const result = await removeScene(editScene._id);
			if (result?.status >= 200 && result?.status <= 299) {
				setShowRemoveConfirm(false);
				onSaved();
				toastSuccess("Scene removed successfully");
			}
		} catch (e) {
			console.error(e);
			setShowRemoveConfirm(false);
		}
	};

	const hasAnyState = Object.values(switchStates).some(
		(s) => s.desired_state === true || s.desired_state === false,
	);
	const sceneNameError = getSceneNameError(sceneName);
	const isSceneNameValid = !sceneNameError;
	const nameChanged = sceneName.trim() !== originalSceneNameRef.current.trim();
	const shouldValidateName = !isEdit || nameChanged;
	const showSceneNameError = sceneNameTouched && shouldValidateName && !!sceneNameError;
	const canCreate = isSceneNameValid && hasAnyState;
	const canSave =
		(nameChanged || updatedKeys.size > 0) && (!shouldValidateName || isSceneNameValid);

	const isButtonDisabled = saving || (isEdit ? !canSave : !canCreate);

	return (
		<div className="flex flex-col h-full">
			{/* ── Sticky header ── */}
			<div className="flex-shrink-0 pb-4 border-b" style={{ borderColor: theme.colors.divider1 }}>
				<div className="flex items-center justify-between mb-1">
					<div className="flex items-center gap-3">
						<button
							{...elementProps("SceneList_Back_Button")}
							onClick={onBack}
							className="flex justify-center items-center h-8 w-8 rounded-full border border-[rgba(216,210,202,0.6)] cursor-pointer hover:bg-[rgba(201,163,95,0.08)] transition-colors"
							style={{
								backgroundColor: theme.colors.card1,
							}}
						>
							<ArrowIcon height={12} color={theme.colors.textPrimary} />
						</button>
						<h1
							className="font-bold leading-tight"
							style={{
								color: theme.colors.text,
								fontSize: FONT.SCREENTITLE,
								margin: 0,
							}}
						>
							{isEdit ? "Update Scene" : "Smart Scene Creation"}
						</h1>
					</div>
					<div className="flex items-center gap-3">
						{isEdit && (
							<button
								{...elementProps("SceneList_Button20")}
								onClick={() => setShowRemoveConfirm(true)}
								className="px-5 py-2 rounded-full text-sm font-semibold border transition-colors"
								style={{ borderColor: theme.colors.red, color: theme.colors.red, cursor: "pointer" }}
							>
								Remove
							</button>
						)}
						<button
							{...elementProps("SceneList_Save_Button")}
							onClick={handleSave}
							disabled={isButtonDisabled}
							className="px-6 py-2 rounded-full text-sm font-semibold text-white transition-opacity disabled:opacity-40"
							style={{
								background: theme.colors.primaryBrand,
								cursor: isButtonDisabled ? "not-allowed" : "pointer",
							}}
						>
							{saving ? (isEdit ? "Saving..." : "Creating...") : isEdit ? "Save" : "Create New Scene"}
						</button>
					</div>
				</div>
				<p className="text-sm ml-12" style={{ color: theme.colors.textSecondary }}>
					Easily control multiple devices at once using a single ON/OFF action.{" "}
					<span
						className="underline cursor-pointer"
						style={{ color: theme.colors.primaryBrand }}
						onClick={() => setShowInfo(true)}
					>
						Click here for more info
					</span>
				</p>
			</div>

			{/* ── Scrollable body ── */}
			<div className="flex-1 overflow-y-auto pt-4 pb-6">
				{/* Scene Name */}
				<div className="mb-6 pt-2">
					<label
						className="block text-sm font-semibold mb-2"
						style={{ color: theme.colors.textPrimary }}
					>
						Scene Name
					</label>
					<input
						{...elementProps("SceneList_EnterTheSceneName_Input")}
						value={sceneName}
						onChange={(e) => {
							setSceneNameTouched(true);
							setSceneName(e.target.value);
						}}
						placeholder="Enter the Scene Name"
						className="w-full max-w-lg px-4 py-3 rounded-xl border text-sm outline-none transition-colors"
						style={{
							background: theme.colors.card1,
							borderColor: theme.colors.divider1,
							color: theme.colors.textPrimary,
						}}
						onFocus={(e) => (e.target.style.borderColor = theme.colors.primaryBrand)}
						onBlur={(e) => {
							setSceneNameTouched(true);
							e.target.style.borderColor = theme.colors.divider1;
						}}
					/>
					{showSceneNameError && (
						<p className="mt-2 text-xs font-medium" style={{ color: theme.colors.red }}>
							{sceneNameError}
						</p>
					)}
				</div>

				<p className="text-sm font-medium mb-4" style={{ color: theme.colors.textPrimary }}>
					Define what happens when this scene is activated.
				</p>

				{loading ? (
					<div className="flex flex-wrap gap-4">
						{Array.from({ length: Math.max(locationData.length, 1) }).map((_, i) => (
							<LocationCardSkeleton key={i} theme={theme} rows={2} />
						))}
					</div>
				) : (
					<>
						<div className="flex flex-wrap gap-4">
							{locationData.length === 0 ? (
								<div className="flex flex-col items-center justify-center h-40 gap-4 w-full font-semibold">
									<h1>No Location Found</h1>
								</div>
							) : (
								locationData.map((loc) => (
									<LocationCard
										key={loc.location_id}
										loc={loc}
										switchStates={switchStates}
										onStateChange={updateState}
										onLevelChange={updateLevel}
										readOnly={false}
										theme={theme}
									/>
								))
							)}
						</div>

						<p className="text-sm font-medium mb-4" style={{ color: theme.colors.textPrimary }}>
							Define what happens when this scene is activated.
						</p>

						{loading ? (
							<div className="flex flex-wrap gap-4">
								{Array.from({ length: Math.max(locationData.length, 1) }).map((_, i) => (
									<LocationCardSkeleton key={i} theme={theme} rows={2} />
								))}
							</div>
						) : (
							<div className="flex flex-wrap gap-4">
								{locationData.length === 0 ? (
									<div className="flex flex-col items-center justify-center h-40 gap-4 w-full font-semibold">
										<h1>No Location Found</h1>
									</div>
								) : (
									locationData.map((loc) => (
										<LocationCard
											key={loc.location_id}
											loc={loc}
											switchStates={switchStates}
											onStateChange={updateState}
											onLevelChange={updateLevel}
											readOnly={false}
											theme={theme}
										/>
									))
								)}
							</div>
						)}
						<Pagination
							currentPage={currentPage}
							totalPages={totalPages}
							onChange={setCurrentPage}
							theme={theme}
						/>
					</>
				)}
			</div>

			{showRemoveConfirm && (
				<ConfirmModal
					title="Remove Scene"
					message="Are you sure you want to delete this scene? This action cannot be undone."
					onConfirm={handleRemove}
					onCancel={() => setShowRemoveConfirm(false)}
					theme={theme}
				/>
			)}
			<InfoModal visible={showInfo} onClose={() => setShowInfo(false)} />
		</div>
	);
}

// ─── ROOT ─────────────────────────────────────────────────────────────────────
export default function SceneList_Screen() {
	const { theme } = useTheme();
	const [screen, setScreen] = useState("list"); // "list" | "view" | "add" | "edit"
	const [scenes, setScenes] = useState([]);
	const [activeScene, setActiveScene] = useState(null);

	const fetchData = useCallback(async () => {
		const response = await getAllScene();
		setScenes(response || []);
	}, []);

	const { loading: loadingScenes, error, retry } = useNetworkFetch(fetchData, []);

	const handleDeleteScenes = async (ids) => {
		try {
			await Promise.all(
				ids.map((id) => apiService({ method: "delete", url: `scenes/${id}`, data: "" })),
			);
		} catch (e) {
			console.error(e);
		}
		retry();
	};

	return (
		<div
			className="flex h-full overflow-hidden"
			style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}
			{...elementProps("SceneList_Container")}
		>
			<main className="flex-1 flex flex-col overflow-hidden">
				{screen === "list" && (
					<NetworkErrorScreen loading={false} error={error} onRetry={retry} theme={theme}>
						<SceneList
							scenes={scenes}
							loading={loadingScenes}
							onAddScene={() => {
								setActiveScene(null);
								setScreen("add");
							}}
							onViewScene={(scene) => {
								setActiveScene(scene);
								setScreen("view");
							}}
							onDeleteScenes={handleDeleteScenes}
						/>
					</NetworkErrorScreen>
				)}

				{screen === "view" && (
					<SceneView
						scene={activeScene}
						onBack={() => setScreen("list")}
						onEdit={() => setScreen("edit")}
						onRemoved={() => {
							retry();
							setScreen("list");
						}}
					/>
				)}

				{(screen === "add" || screen === "edit") && (
					<SceneAddEdit
						editScene={screen === "edit" ? activeScene : null}
						onBack={() => setScreen(screen === "edit" ? "view" : "list")}
						onSaved={() => {
							retry();
							setScreen("list");
						}}
					/>
				)}
			</main>
		</div>
	);
}
