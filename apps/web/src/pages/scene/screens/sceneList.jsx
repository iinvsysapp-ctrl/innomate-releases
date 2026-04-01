import { apiService, getAllScene } from "@packages/shared";
import { useState, useEffect, useCallback, useRef } from "react";
import { SUB_URL } from "../../../constant";

// ─── Brand tokens ─────────────────────────────────────────────────────────────
const GOLD = "#C49A2A";
const GOLD_LIGHT = "#E8D5A3";
const BG = "#F0EDE8";
const RED = "#DC2626";

// ─── Helpers ──────────────────────────────────────────────────────────────────
function getBadge(name = "") {
	const parts = name.trim().split(/\s+/);
	if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
	return (parts[0]?.[0] || "?").toUpperCase();
}

// ─── SceneBadge ───────────────────────────────────────────────────────────────
function SceneBadge({ name, size = "md" }) {
	const badge = getBadge(name);
	const cls =
		size === "lg"
			? "w-12 h-12 text-base"
			: size === "sm"
				? "w-8 h-8 text-xs"
				: "w-10 h-10 text-sm";
	return (
		<div
			className={`${cls} rounded-full flex items-center justify-center font-bold text-white flex-shrink-0`}
			style={{ background: GOLD }}
		>
			{badge}
		</div>
	);
}

// ─── ConfirmModal ─────────────────────────────────────────────────────────────
function ConfirmModal({ title, message, onConfirm, onCancel, danger = true }) {
	return (
		<div
			className="fixed inset-0 z-50 flex items-center justify-center"
			style={{ background: "rgba(0,0,0,0.4)" }}
		>
			<div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4 p-8 flex flex-col items-center gap-4">
				<div
					className="w-14 h-14 rounded-full flex items-center justify-center"
					style={{ background: danger ? "#FEE2E2" : GOLD_LIGHT }}
				>
					<svg width="28" height="28" viewBox="0 0 24 24" fill="none">
						<path
							d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"
							stroke={danger ? RED : GOLD}
							strokeWidth="2"
							strokeLinecap="round"
							strokeLinejoin="round"
						/>
						<path
							d="M10 11v6M14 11v6"
							stroke={danger ? RED : GOLD}
							strokeWidth="2"
							strokeLinecap="round"
						/>
					</svg>
				</div>
				<h3 className="text-xl font-bold text-gray-900">{title}</h3>
				<p className="text-sm text-gray-500 text-center leading-relaxed">{message}</p>
				<button
					onClick={onConfirm}
					className="w-full py-3 rounded-full text-white font-semibold text-sm hover:opacity-90 transition-opacity"
					style={{ background: danger ? RED : GOLD }}
				>
					Confirm
				</button>
				<button
					onClick={onCancel}
					className="w-full py-3 rounded-full text-sm font-semibold border border-gray-200 text-gray-700 hover:bg-gray-50 transition-colors"
				>
					Cancel
				</button>
			</div>
		</div>
	);
}

// ─── DimmerSlider – custom track + thumb, fully controlled ───────────────────
function DimmerSlider({ value, onChange, readOnly = false }) {
	const safeVal = typeof value === "number" ? Math.min(100, Math.max(0, value)) : 50;
	return (
		<div className="mt-3 select-none">
			<div className="flex items-center justify-between mb-2">
				<span className="text-xs text-gray-500 font-medium">Intensity</span>
				<span
					className="text-xs font-bold px-2 py-0.5 rounded-full text-white"
					style={{ background: GOLD }}
				>
					{safeVal}%
				</span>
			</div>
			<div className="relative h-6 flex items-center">
				{/* Background track */}
				<div
					className="absolute left-0 right-0 h-2 rounded-full"
					style={{ background: "#E5E0D8" }}
				/>
				{/* Filled track */}
				<div
					className="absolute left-0 h-2 rounded-full"
					style={{ width: `${safeVal}%`, background: GOLD }}
				/>
				{/* Thumb */}
				<div
					className="absolute w-5 h-5 rounded-full border-2 border-white shadow-md"
					style={{
						left: `calc(${safeVal}% - 10px)`,
						background: GOLD,
						pointerEvents: "none",
					}}
				/>
				{/* Range input overlay (invisible but interactive) */}
				{!readOnly && (
					<input
						type="range"
						min={0}
						max={100}
						value={safeVal}
						onChange={(e) => onChange(Number(e.target.value))}
						className="absolute left-0 right-0 w-full opacity-0 cursor-pointer h-6"
						style={{ margin: 0, padding: 0, zIndex: 1 }}
					/>
				)}
			</div>
		</div>
	);
}

// ─── SwitchRow – pill buttons with 3-state (null/true/false) unselect ─────────
function SwitchRow({ sw, state, onStateChange, onLevelChange, readOnly = false }) {
	const handleOn = () => {
		if (readOnly) return;
		onStateChange(state === true ? null : true);
	};
	const handleOff = () => {
		if (readOnly) return;
		onStateChange(state === false ? null : false);
	};

	return (
		<div className="py-3 border-t border-gray-100 first:border-0 first:pt-1">
			<div className="flex items-center justify-between gap-3">
				<div className="min-w-0 flex-1">
					<div className="text-sm font-semibold text-gray-800 truncate">{sw.switch_name}</div>
					<div className="text-xs text-gray-400 truncate mt-0.5">{sw.switch_type}</div>
				</div>

				{!readOnly ? (
					<div className="flex items-center gap-1.5 flex-shrink-0">
						<button
							onClick={handleOn}
							className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all"
							style={
								state === true
									? { background: GOLD, borderColor: GOLD, color: "#fff" }
									: { background: "transparent", borderColor: "#D1D5DB", color: "#6B7280" }
							}
						>
							<span
								className="w-1.5 h-1.5 rounded-full flex-shrink-0"
								style={{ background: state === true ? "#fff" : "#9CA3AF" }}
							/>
							On
						</button>
						<button
							onClick={handleOff}
							className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all"
							style={
								state === false
									? { background: RED, borderColor: RED, color: "#fff" }
									: { background: "transparent", borderColor: "#D1D5DB", color: "#6B7280" }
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
								className="text-xs font-bold px-3 py-1 rounded-full text-white"
								style={{ background: GOLD }}
							>
								On
							</span>
						)}
						{state === false && (
							<span className="text-xs font-bold px-3 py-1 rounded-full text-white bg-red-500">
								Off
							</span>
						)}
						{(state === null || state === undefined) && (
							<span className="text-xs px-3 py-1 rounded-full bg-gray-100 text-gray-400">—</span>
						)}
					</div>
				)}
			</div>

			{sw.is_dimmer_supported && state === true && (
				<DimmerSlider
					value={sw.current_level ?? 50}
					onChange={onLevelChange}
					readOnly={readOnly}
				/>
			)}
		</div>
	);
}

// ─── LocationCard ─────────────────────────────────────────────────────────────
function LocationCard({ loc, switchStates, onStateChange, onLevelChange, readOnly = false }) {
	return (
		<div className="bg-white rounded-2xl overflow-hidden shadow-sm">
			{/* Header */}
			<div className="px-4 pt-4 pb-3 border-b border-gray-100">
				<div className="flex items-center gap-3">
					<div
						className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
						style={{ background: GOLD }}
					>
						{loc.username?.[0]?.toUpperCase() || "U"}
					</div>
					<div className="min-w-0">
						<div className="text-sm font-bold text-gray-800 truncate">{loc.username}</div>
						<div className="text-xs text-gray-400 truncate">{loc.location_path?.join(" > ")}</div>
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
						/>
					);
				})}
			</div>
		</div>
	);
}

// ─── Pagination ───────────────────────────────────────────────────────────────
function Pagination({ currentPage, totalPages, onChange }) {
	if (totalPages <= 1) return null;

	// Show at most 5 page numbers around current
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
				onClick={() => onChange(Math.max(1, currentPage - 1))}
				disabled={currentPage === 1}
				className="w-8 h-8 rounded-full flex items-center justify-center border border-gray-200 disabled:opacity-40 hover:bg-gray-50 transition-colors"
			>
				<svg width="14" height="14" viewBox="0 0 24 24" fill="none">
					<path d="M15 18l-6-6 6-6" stroke="#374151" strokeWidth="2" strokeLinecap="round" />
				</svg>
			</button>
			{getPages().map((p, i) =>
				p === "..." ? (
					<span
						key={`ellipsis-${i}`}
						className="w-8 h-8 flex items-center justify-center text-gray-400 text-sm"
					>
						…
					</span>
				) : (
					<button
						key={p}
						onClick={() => onChange(p)}
						className="w-8 h-8 rounded-full text-sm font-semibold transition-all"
						style={
							p === currentPage
								? { background: GOLD, color: "#fff" }
								: { background: "transparent", color: "#6B7280" }
						}
					>
						{p}
					</button>
				),
			)}
			<button
				onClick={() => onChange(Math.min(totalPages, currentPage + 1))}
				disabled={currentPage === totalPages}
				className="w-8 h-8 rounded-full flex items-center justify-center border border-gray-200 disabled:opacity-40 hover:bg-gray-50 transition-colors"
			>
				<svg width="14" height="14" viewBox="0 0 24 24" fill="none">
					<path d="M9 18l6-6-6-6" stroke="#374151" strokeWidth="2" strokeLinecap="round" />
				</svg>
			</button>
		</div>
	);
}

// ─── SCENE LIST ───────────────────────────────────────────────────────────────
function SceneList({ scenes, onAddScene, onViewScene, onDeleteScenes, loading }) {
	const [deleteMode, setDeleteMode] = useState(false);
	const [selected, setSelected] = useState(new Set());
	const [showConfirm, setShowConfirm] = useState(false);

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

	return (
		<div className="flex flex-col h-full" style={{ background: BG }}>
			<div className="flex-1 overflow-auto p-6">
				{/* Header row */}
				<div className="flex items-center justify-between mb-1">
					<h1 className="text-2xl font-bold text-gray-900">Scenes</h1>
					<div className="flex items-center gap-3">
						{deleteMode ? (
							<button
								onClick={cancelDeleteMode}
								className="px-5 py-2 rounded-full text-sm font-semibold border border-gray-300 text-gray-600 hover:bg-gray-100 transition-colors"
							>
								Cancel
							</button>
						) : (
							scenes.length > 0 && (
								<button
									onClick={enterDeleteMode}
									className="px-5 py-2 rounded-full text-sm font-semibold border transition-colors"
									style={{ borderColor: RED, color: RED }}
								>
									Delete Scene
								</button>
							)
						)}
						<button
							onClick={onAddScene}
							className="px-5 py-2 rounded-full text-sm font-semibold text-white"
							style={{ background: GOLD }}
						>
							+ Add scene
						</button>
					</div>
				</div>
				<p className="text-sm text-gray-500 mb-5">
					Scene to control multiple devices together. Set actions like lighting, temperature, and
					more — all in one tap.
				</p>

				{/* Select All – right-aligned, below description */}
				{deleteMode && scenes.length > 0 && (
					<div className="flex justify-end mb-3">
						<button
							onClick={handleSelectAll}
							className="text-sm font-semibold underline-offset-2 hover:underline"
							style={{ color: GOLD }}
						>
							{allSelected ? "Unselect All" : "Select All"}
						</button>
					</div>
				)}

				{/* Loading */}
				{loading && (
					<div className="flex items-center justify-center h-48">
						<div
							className="w-8 h-8 rounded-full border-2 animate-spin"
							style={{ borderColor: GOLD, borderTopColor: "transparent" }}
						/>
					</div>
				)}

				{/* Empty state */}
				{!loading && scenes.length === 0 && (
					<div className="flex flex-col items-center justify-center h-80 gap-4">
						<div
							className="w-20 h-20 rounded-full flex items-center justify-center"
							style={{ background: GOLD_LIGHT }}
						>
							<svg width="36" height="36" viewBox="0 0 24 24" fill="none">
								<path
									d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"
									stroke={GOLD}
									strokeWidth="2"
									strokeLinecap="round"
									strokeLinejoin="round"
								/>
							</svg>
						</div>
						<h2 className="text-xl font-bold text-gray-800">Create a New Scene</h2>
						<p className="text-sm text-gray-500 text-center max-w-xs">
							Control multiple devices at once by grouping actions into a single scene
						</p>
						<button
							onClick={onAddScene}
							className="flex items-center gap-2 px-8 py-3 rounded-full text-white font-semibold text-sm shadow"
							style={{ background: GOLD }}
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
									className="bg-white rounded-2xl p-5 cursor-pointer relative transition-all"
									style={{
										border: isSelected ? `2px solid ${GOLD}` : "2px solid transparent",
										boxShadow: isSelected
											? `0 0 0 1px ${GOLD}33, 0 4px 16px ${GOLD}22`
											: "0 1px 6px rgba(0,0,0,0.07)",
									}}
								>
									{/* Checkbox */}
									{deleteMode && (
										<div
											className="absolute top-3.5 right-3.5 w-5 h-5 rounded border-2 flex items-center justify-center transition-all cursor-pointer z-10"
											style={
												isSelected
													? { background: GOLD, borderColor: GOLD }
													: { background: "#fff", borderColor: "#D1D5DB" }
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
										<SceneBadge name={scene.scene_name} size="md" />
										<div className="flex-1 min-w-0">
											<div className="font-bold text-gray-800 text-sm truncate">{scene.scene_name}</div>
										</div>
										{!deleteMode && (
											<svg
												width="16"
												height="16"
												viewBox="0 0 24 24"
												fill="none"
												className="flex-shrink-0"
											>
												<path d="M9 18l6-6-6-6" stroke="#C4B99A" strokeWidth="2" strokeLinecap="round" />
											</svg>
										)}
									</div>

									<button
										className="w-full py-2.5 rounded-full text-white text-sm font-semibold hover:opacity-90 transition-opacity"
										style={{ background: GOLD }}
										onClick={(e) => {
											e.stopPropagation();
											if (!deleteMode) onViewScene(scene);
										}}
									>
										Let's Start
									</button>
								</div>
							);
						})}
					</div>
				)}
			</div>

			{/* Bottom delete bar – always visible in delete mode */}
			{deleteMode && (
				<div
					className="flex items-center justify-between px-6 py-4 bg-white border-t border-gray-100 flex-shrink-0"
					style={{ boxShadow: "0 -4px 16px rgba(0,0,0,0.08)" }}
				>
					<span className="text-sm font-semibold text-gray-700">
						{selected.size > 0
							? `${selected.size} scene${selected.size > 1 ? "s" : ""} selected`
							: "No scenes selected"}
					</span>
					<button
						onClick={() => selected.size > 0 && setShowConfirm(true)}
						disabled={selected.size === 0}
						className="flex items-center gap-2 px-6 py-2.5 rounded-full text-white font-semibold text-sm transition-opacity disabled:opacity-40"
						style={{ background: RED }}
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
				/>
			)}
		</div>
	);
}

// ─── SCENE VIEW (read-only) ───────────────────────────────────────────────────
function SceneView({ scene, onBack, onEdit, onRemoved }) {
	const [sceneName, setSceneName] = useState(scene.scene_name);
	const [locationData, setLocationData] = useState([]);
	const [switchStates, setSwitchStates] = useState({});
	const [currentPage, setCurrentPage] = useState(1);
	const [totalPages, setTotalPages] = useState(1);
	const [loading, setLoading] = useState(true);
	const [showRemoveConfirm, setShowRemoveConfirm] = useState(false);

	const fetchMapping = useCallback(async () => {
		setLoading(true);
		try {
			const config = {
				method: "get",
				url: `users/get-scene-mapping?scene_id=${scene._id}&page=${currentPage}`,
				data: "",
			};
			const response = await apiService(config);
			console.log("Scene mapping response:", response);
			const raw = response?.data || response;
			// const raw = {
			// 	scene: { _id: "69cbc5871327d004feffef83", scene_name: "EEEE V R" },
			// 	sceneMapping: [
			// 		{
			// 			location_path: ["bed room"],
			// 			location_id: "69032cf90225f387db822ca2",
			// 			switches: [
			// 				{
			// 					device_id: "69b79eaad3ed7ff8f7c75c0c",
			// 					device_name: "New",
			// 					app_id: 1,
			// 					switch_id: "1",
			// 					switch_name: "S1",
			// 					switch_type: "Light-dimmer",
			// 					desired_state: true,
			// 					is_dimmer_supported: false,
			// 				},
			// 				{
			// 					device_id: "69b79eaad3ed7ff8f7c75c0c",
			// 					device_name: "New",
			// 					app_id: 1,
			// 					switch_id: "2",
			// 					switch_name: "S2",
			// 					switch_type: "dishwasher",
			// 					desired_state: false,
			// 					is_dimmer_supported: false,
			// 				},
			// 			],
			// 			username: "hari",
			// 		},
			// 		{
			// 			location_path: ["Apartment"],
			// 			location_id: "699bf5f36c0b780612be0007",
			// 			switches: [
			// 				{
			// 					device_id: "69941c078061108c8053ce31",
			// 					device_name: "Panel1",
			// 					switch_id: "1",
			// 					switch_name: "Switch1",
			// 					switch_type: "dishwasher",
			// 					desired_state: false,
			// 					is_dimmer_supported: false,
			// 				},
			// 			],
			// 			username: "thilak",
			// 		},
			// 	],
			// };
			setSceneName(raw?.scene?.scene_name || scene.scene_name);
			setTotalPages(raw?.totalPages || 1);
			const locs = raw?.sceneMapping || [];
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
			setSwitchStates(states);
		} catch (e) {
			console.error(e);
		} finally {
			setLoading(false);
		}
	}, [scene._id, currentPage]);

	useEffect(() => {
		fetchMapping();
	}, [fetchMapping]);

	const handleRemove = async () => {
		try {
			await apiService({ method: "delete", url: `scenes/${scene._id}`, data: "" });
			setShowRemoveConfirm(false);
			onRemoved();
		} catch (e) {
			console.error(e);
			setShowRemoveConfirm(false);
		}
	};

	return (
		<div className="flex flex-col h-full" style={{ background: BG }}>
			<div className="flex-1 overflow-auto p-6">
				{/* Header */}
				<div className="flex items-center justify-between mb-1">
					<div className="flex items-center gap-3">
						<button onClick={onBack} className="text-gray-400 hover:text-gray-600 transition-colors">
							<svg width="20" height="20" viewBox="0 0 24 24" fill="none">
								<path
									d="M19 12H5M12 19l-7-7 7-7"
									stroke="currentColor"
									strokeWidth="2"
									strokeLinecap="round"
								/>
							</svg>
						</button>
						<h1 className="text-2xl font-bold text-gray-900">Smart Scene</h1>
					</div>
					<div className="flex items-center gap-3">
						<button
							onClick={onEdit}
							className="px-5 py-2 rounded-full text-sm font-semibold border border-gray-300 text-gray-700 hover:bg-gray-100 transition-colors"
						>
							Edit
						</button>
						<button
							onClick={() => setShowRemoveConfirm(true)}
							className="px-5 py-2 rounded-full text-sm font-semibold border transition-colors"
							style={{ borderColor: RED, color: RED }}
						>
							Remove
						</button>
						<button
							className="px-6 py-2 rounded-full text-sm font-semibold text-white"
							style={{ background: GOLD }}
						>
							Let's start
						</button>
					</div>
				</div>
				<p className="text-sm text-gray-500 mb-5 ml-9">
					Easily control multiple devices at once using a single ON/OFF action.{" "}
					<span className="underline cursor-pointer" style={{ color: GOLD }}>
						Click here for more info
					</span>{" "}
					ℹ️
				</p>

				{/* Scene Name – read-only display */}
				<div className="mb-6">
					<label className="block text-sm font-semibold text-gray-700 mb-2">Scene Name</label>
					<div className="w-full max-w-lg px-4 py-3 bg-white rounded-xl border border-gray-200 text-sm text-gray-800">
						{sceneName}
					</div>
				</div>

				<p className="text-sm font-medium text-gray-700 mb-4">
					Define what happens when this scene is activated.
				</p>

				{loading ? (
					<div className="flex items-center justify-center h-48">
						<div
							className="w-8 h-8 rounded-full border-2 animate-spin"
							style={{ borderColor: GOLD, borderTopColor: "transparent" }}
						/>
					</div>
				) : (
					<>
						<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
							{locationData.map((loc) => (
								<LocationCard
									key={loc.location_id}
									loc={loc}
									switchStates={switchStates}
									onStateChange={() => {}}
									onLevelChange={() => {}}
									readOnly
								/>
							))}
						</div>
						<Pagination
							currentPage={currentPage}
							totalPages={totalPages}
							onChange={setCurrentPage}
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
				/>
			)}
		</div>
	);
}

// ─── SCENE ADD / EDIT ─────────────────────────────────────────────────────────
function SceneAddEdit({ editScene, onBack, onSaved }) {
	const isEdit = !!editScene;
	const [sceneName, setSceneName] = useState(editScene?.scene_name || "");
	const [locationData, setLocationData] = useState([]);
	const [switchStates, setSwitchStates] = useState({});
	const [updatedKeys, setUpdatedKeys] = useState(new Set());
	const [currentPage, setCurrentPage] = useState(1);
	const [totalPages, setTotalPages] = useState(1);
	const [loading, setLoading] = useState(true);
	const [saving, setSaving] = useState(false);
	const [showRemoveConfirm, setShowRemoveConfirm] = useState(false);
	// Persist states across page changes
	const allStatesRef = useRef({});

	const fetchDetails = useCallback(async () => {
		setLoading(true);
		try {
			const url = isEdit
				? `users/get-user-switches?scene_id=${editScene._id}&page=${currentPage}&limit=10`
				: `users/scene/?page=${currentPage}&limit=10`;
			const config = { method: "get", url, data: "" };
			const response = await apiService(config);
			const raw = response?.data || response;
			const data = raw?.data || [];
			setTotalPages(raw?.totalPages || 1);
			if (isEdit && raw?.scene?.scene_name) setSceneName(raw.scene.scene_name);
			setLocationData(data);

			// Populate only keys not yet edited by the user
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
		} catch (e) {
			console.error(e);
		} finally {
			setLoading(false);
		}
	}, [currentPage, isEdit, editScene?._id]);

	useEffect(() => {
		fetchDetails();
	}, [fetchDetails]);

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
		const keysToUse = isEdit ? [...updatedKeys] : Object.keys(allStatesRef.current);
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
		return { scene_name: sceneName, scene_mappings: Object.values(map) };
	};

	const handleSave = async () => {
		if (!sceneName.trim()) return alert("Please enter a scene name");
		setSaving(true);
		const payload = buildPayload();
		try {
			if (isEdit) {
				const config = {
					url: `users/update-scene?scene_id=${editScene._id}`,
					method: "put",
					data: { scene_id: editScene._id, ...payload },
				};
				const response = await apiService(config);
				if (response?.status >= 200 && response?.status <= 299)
					alert("Scene Updated Successfully");
			} else {
				const config = { url: SUB_URL.CREATE_SCENE, method: "post", data: payload };
				const response = await apiService(config);
				if (response?.status >= 200 && response?.status <= 299)
					alert("Scene Created Successfully");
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
			await apiService({ method: "delete", url: `scenes/${editScene._id}`, data: "" });
			setShowRemoveConfirm(false);
			onSaved();
		} catch (e) {
			console.error(e);
			setShowRemoveConfirm(false);
		}
	};

	return (
		<div className="flex flex-col h-full" style={{ background: BG }}>
			<div className="flex-1 overflow-auto p-6">
				{/* Header */}
				<div className="flex items-center justify-between mb-1">
					<div className="flex items-center gap-3">
						<button onClick={onBack} className="text-gray-400 hover:text-gray-600 transition-colors">
							<svg width="20" height="20" viewBox="0 0 24 24" fill="none">
								<path
									d="M19 12H5M12 19l-7-7 7-7"
									stroke="currentColor"
									strokeWidth="2"
									strokeLinecap="round"
								/>
							</svg>
						</button>
						<h1 className="text-2xl font-bold text-gray-900">
							{isEdit ? "Update Scene" : "Smart Scene Creation"}
						</h1>
					</div>
					<div className="flex items-center gap-3">
						{isEdit && (
							<button
								onClick={() => setShowRemoveConfirm(true)}
								className="px-5 py-2 rounded-full text-sm font-semibold border transition-colors"
								style={{ borderColor: RED, color: RED }}
							>
								Remove
							</button>
						)}
						<button
							onClick={handleSave}
							disabled={saving}
							className="px-6 py-2 rounded-full text-sm font-semibold text-white transition-opacity disabled:opacity-60"
							style={{ background: GOLD }}
						>
							{saving ? (isEdit ? "Saving..." : "Creating...") : isEdit ? "Save" : "Create New Scene"}
						</button>
					</div>
				</div>
				<p className="text-sm text-gray-500 mb-5 ml-9">
					Easily control multiple devices at once using a single ON/OFF action.{" "}
					<span className="underline cursor-pointer" style={{ color: GOLD }}>
						Click here for more info
					</span>{" "}
					ℹ️
				</p>

				{/* Scene Name */}
				<div className="mb-6">
					<label className="block text-sm font-semibold text-gray-700 mb-2">Scene Name</label>
					<input
						value={sceneName}
						onChange={(e) => setSceneName(e.target.value)}
						placeholder="Enter the Scene Name"
						className="w-full max-w-lg px-4 py-3 bg-white rounded-xl border border-gray-200 text-sm text-gray-800 outline-none transition-colors"
						onFocus={(e) => (e.target.style.borderColor = GOLD)}
						onBlur={(e) => (e.target.style.borderColor = "#E5E7EB")}
					/>
				</div>

				<p className="text-sm font-medium text-gray-700 mb-4">
					Define what happens when this scene is activated.
				</p>

				{loading ? (
					<div className="flex items-center justify-center h-48">
						<div
							className="w-8 h-8 rounded-full border-2 animate-spin"
							style={{ borderColor: GOLD, borderTopColor: "transparent" }}
						/>
					</div>
				) : (
					<>
						<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
							{locationData.map((loc) => (
								<LocationCard
									key={loc.location_id}
									loc={loc}
									switchStates={switchStates}
									onStateChange={updateState}
									onLevelChange={updateLevel}
									readOnly={false}
								/>
							))}
						</div>
						<Pagination
							currentPage={currentPage}
							totalPages={totalPages}
							onChange={setCurrentPage}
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
				/>
			)}
		</div>
	);
}

// ─── ROOT ─────────────────────────────────────────────────────────────────────
export default function SceneList_Screen() {
	const [screen, setScreen] = useState("list"); // "list" | "view" | "add" | "edit"
	const [scenes, setScenes] = useState([]);
	const [loadingScenes, setLoadingScenes] = useState(true);
	const [activeScene, setActiveScene] = useState(null);

	const fetchScenes = useCallback(async () => {
		setLoadingScenes(true);
		try {
			const response = await getAllScene();
			setScenes(response || []);
		} catch (e) {
			console.error(e);
		} finally {
			setLoadingScenes(false);
		}
	}, []);

	useEffect(() => {
		fetchScenes();
	}, [fetchScenes]);

	const handleDeleteScenes = async (ids) => {
		try {
			await Promise.all(
				ids.map((id) => apiService({ method: "delete", url: `scenes/${id}`, data: "" })),
			);
		} catch (e) {
			console.error(e);
		}
		await fetchScenes();
	};

	return (
		<div
			className="flex h-full overflow-hidden"
			style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}
		>
			<main className="flex-1 flex flex-col overflow-hidden">
				{screen === "list" && (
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
				)}

				{screen === "view" && (
					<SceneView
						scene={activeScene}
						onBack={() => setScreen("list")}
						onEdit={() => setScreen("edit")}
						onRemoved={() => {
							fetchScenes();
							setScreen("list");
						}}
					/>
				)}

				{(screen === "add" || screen === "edit") && (
					<SceneAddEdit
						editScene={screen === "edit" ? activeScene : null}
						onBack={() => setScreen(screen === "edit" ? "view" : "list")}
						onSaved={() => {
							fetchScenes();
							setScreen("list");
						}}
					/>
				)}
			</main>
		</div>
	);
}
