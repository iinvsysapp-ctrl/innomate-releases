import {
	NetworkErrorScreen,
	elementProps,
	getAllScene,
	removeScene,
	sceneListCreation,
	toastSuccess,
	useNetworkFetch,
	useTheme,
} from "@packages/shared";
import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { ROUTE_PATHS } from "../../../routes/routePaths";
import SceneCard from "../components/SceneCard";
import ConfirmModal from "../components/ConfirmModal";
import { SceneCardSkeleton } from "../components/Skeletons";

function EmptyState({ onCreate, theme }) {
	return (
		<div className="flex flex-col items-center justify-center h-80 gap-4">
			<div
				className="w-20 h-20 rounded-full flex items-center justify-center"
				style={{ background: theme.colors.primaryLight }}
			>
				<svg width={35} height={35} viewBox="0 0 35 35" fill="none" xmlns="http://www.w3.org/2000/svg">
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
			<p className="text-sm text-center max-w-xs" style={{ color: theme.colors.textSecondary }}>
				Control multiple devices at once by grouping actions into a single scene
			</p>
			<button
				{...elementProps("SceneList_CreateNewScene_Button")}
				onClick={onCreate}
				className="flex items-center gap-2 px-8 py-3 rounded-full text-white font-semibold text-sm shadow"
				style={{ background: theme.colors.primaryBrand, cursor: "pointer" }}
			>
				<span className="text-lg leading-none">+</span> Create New Scene
			</button>
		</div>
	);
}

export default function SceneList_Screen() {
	const { theme } = useTheme();
	const navigate = useNavigate();
	const profileInfo = useSelector((state) => state.user_state.profileInfo);

	const [scenes, setScenes] = useState([]);
	const [deleteMode, setDeleteMode] = useState(false);
	const [selected, setSelected] = useState(new Set());
	const [showConfirm, setShowConfirm] = useState(false);
	const [triggeringSceneId, setTriggeringSceneId] = useState(null);
	const [deleting, setDeleting] = useState(false);

	const fetchData = useCallback(async () => {
		const response = await getAllScene();
		setScenes(response || []);
	}, []);

	const { loading, error, retry } = useNetworkFetch(fetchData, []);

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

	const exitDeleteMode = () => {
		setDeleteMode(false);
		setSelected(new Set());
	};

	const handleConfirmDelete = async () => {
		if (deleting) return;
		setDeleting(true);
		try {
			const results = await Promise.all([...selected].map((id) => removeScene(id)));
			const removedCount = results.filter(
				(r) => r?.status >= 200 && r?.status <= 299,
			).length;
			if (removedCount > 0) {
				toastSuccess(`Scene${removedCount > 1 ? "s" : ""} removed successfully`);
			}
		} catch (e) {
			console.error(e);
		} finally {
			setDeleting(false);
			setShowConfirm(false);
			exitDeleteMode();
			retry();
		}
	};

	const handleSceneTrigger = async (sceneId) => {
		if (!sceneId || triggeringSceneId) return;
		setTriggeringSceneId(sceneId);
		try {
			await sceneListCreation(sceneId, profileInfo);
		} finally {
			setTriggeringSceneId(null);
		}
	};

	const openScene = (scene) =>
		navigate(`/scene/view/${scene._id}`, { state: { scene_name: scene.scene_name } });

	return (
		<div
			className="flex h-full overflow-hidden"
			style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}
			{...elementProps("SceneList_Container")}
		>
			<main className="flex-1 flex flex-col overflow-hidden">
				<NetworkErrorScreen loading={false} error={error} onRetry={retry} theme={theme}>
					<div className="flex flex-col h-full">
						{/* Scrollable body */}
						<div className="flex-1 overflow-y-auto">
							{/* Header row */}
							<div className="flex items-center justify-between mb-1">
								<h1 className="text-2xl font-bold" style={{ color: theme.colors.textPrimary }}>
									Scenes
								</h1>
								<div className="flex items-center gap-3">
									{deleteMode ? (
										<button
											{...elementProps("SceneList_CancelDeleteMode_Button")}
											onClick={exitDeleteMode}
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
										!loading &&
										scenes.length > 0 && (
											<button
												{...elementProps("SceneList_EnterDeleteMode_Button")}
												onClick={() => {
													setDeleteMode(true);
													setSelected(new Set());
												}}
												className="px-5 py-2 rounded-full text-sm font-semibold border transition-colors"
												style={{
													borderColor: theme.colors.divider1,
													color: theme.colors.textSecondary,
													cursor: "pointer",
												}}
											>
												Select
											</button>
										)
									)}
									<button
										{...elementProps("SceneList_AddSceneButton")}
										onClick={() => navigate(ROUTE_PATHS.SCENE_CREATE)}
										className="px-10 py-2 rounded-full text-sm font-semibold text-white"
										style={{ background: theme.colors.primaryBrand, cursor: "pointer" }}
									>
										Add scene
									</button>
								</div>
							</div>
							<p className="text-sm mb-5" style={{ color: theme.colors.textSecondary }}>
								Scene to control multiple devices together. Set actions like lighting, temperature,
								and more — all in one tap.
							</p>

							{/* Select All — only in delete mode */}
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
								<EmptyState onCreate={() => navigate(ROUTE_PATHS.SCENE_CREATE)} theme={theme} />
							)}

							{/* Scene grid */}
							{!loading && scenes.length > 0 && (
								<div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
									{scenes.map((scene) => (
										<SceneCard
											key={scene._id}
											scene={scene}
											deleteMode={deleteMode}
											selected={selected.has(scene._id)}
											onOpen={openScene}
											onToggleSelect={toggleScene}
											onTrigger={handleSceneTrigger}
											isTriggering={triggeringSceneId === scene._id}
											theme={theme}
										/>
									))}
								</div>
							)}
						</div>

						{/* Bottom delete bar — pinned in delete mode */}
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
									{...elementProps("SceneList_DeleteSelected_Button")}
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
								confirmLabel={deleting ? "Deleting..." : "Confirm"}
								onConfirm={handleConfirmDelete}
								onCancel={() => setShowConfirm(false)}
								theme={theme}
							/>
						)}
					</div>
				</NetworkErrorScreen>
			</main>
		</div>
	);
}
