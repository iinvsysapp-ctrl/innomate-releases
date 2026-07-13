import {
	DeleteIcon,
	DialogService,
	NetworkErrorScreen,
	elementProps,
	mapSceneData,
	removeScene,
	sceneListCreation,
	toastSuccess,
	useMinimumLoading,
	useNetworkFetch,
	useTheme,
} from "@packages/shared";
import { useCallback, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { ROUTE_PATHS } from "../../../routes/routePaths";
import {
	groupDataByUsername,
	normalizeLocations,
} from "../utils/sceneUtils";
import SceneScreenHeader, { MOBILE_BREAKPOINT } from "../components/SceneScreenHeader";
import useBreakpoint from "../../../hooks/useBreakpoint";
import UserAccordion from "../components/UserAccordion";
import SceneBadge from "../components/SceneBadge";
import { AccordionSkeleton } from "../components/Skeletons";
import LoadMoreSentinel from "../components/LoadMoreSentinel";

/**
 * Read-only view of a single scene — web port of the mobile scene_Screen.
 * Driven entirely by the :sceneId URL param so a refresh lands back here.
 */
export default function SceneView_Screen() {
	const { sceneId } = useParams();
	const navigate = useNavigate();
	const location = useLocation();
	const { theme } = useTheme();
	const profileInfo = useSelector((state) => state.user_state.profileInfo);

	const [page, setPage] = useState(1);
	const [totalPages, setTotalPages] = useState(1);
	const [loadingMore, setLoadingMore] = useState(false);
	const [allData, setAllData] = useState({ sceneMapping: [], scene: null });
	const [expandedAccordions, setExpandedAccordions] = useState({});
	const [triggering, setTriggering] = useState(false);

	const routeSceneName = location.state?.scene_name || "";

	const expandGroups = (sceneData) => {
		const grouped = groupDataByUsername(sceneData);
		setExpandedAccordions((prev) => {
			const expanded = { ...prev };
			grouped.forEach((item) => {
				if (!(item.username in expanded)) expanded[item.username] = true;
			});
			return expanded;
		});
	};

	const fetchInitialData = useCallback(async () => {
		const newData = await mapSceneData(true, sceneId, 1);
		const sceneData = normalizeLocations(newData?.data || newData?.sceneMapping || []);
		const normalizedScene = newData?.scene
			? {
					...newData.scene,
					scene_name: newData.scene.scene_name || newData.scene.name || "",
				}
			: null;
		setTotalPages(newData?.total_pages || newData?.totalPages || 1);
		setAllData({ sceneMapping: sceneData, scene: normalizedScene });
		setPage(1);
		expandGroups(sceneData);
	}, [sceneId]);

	const { loading, error, retry } = useNetworkFetch(fetchInitialData, [sceneId]);
	// Hold the skeleton briefly so fast responses don't flash it
	const showSkeleton = useMinimumLoading(loading);

	const handleLoadMore = async () => {
		if (page >= totalPages || loadingMore || loading) return;
		const nextPage = page + 1;
		setPage(nextPage);
		setLoadingMore(true);
		try {
			const newData = await mapSceneData(true, sceneId, nextPage);
			const sceneData = normalizeLocations(newData?.data || newData?.sceneMapping || []);
			setAllData((prev) => ({
				...prev,
				sceneMapping: [...(prev.sceneMapping || []), ...sceneData],
			}));
			expandGroups(sceneData);
		} finally {
			setLoadingMore(false);
		}
	};

	const toggleAccordion = (username) => {
		setExpandedAccordions((prev) => ({ ...prev, [username]: !prev[username] }));
	};

	const handleRemoveScene = async () => {
		try {
			const result = await removeScene(sceneId);
			if (result?.status >= 200 && result?.status <= 299) {
				toastSuccess("Scene deleted successfully");
				navigate(ROUTE_PATHS.SCENELIST);
			}
		} catch (e) {
			console.error(e);
		}
	};

	const openDeleteConfirm = () =>
		DialogService.show({
			model: 3,
			title: "Delete Scene",
			desc: "Are you sure you want to delete this scene? This action cannot be undone.",
			but1Text: "Cancel",
			but2Text: "Delete",
			but2Variant: "danger",
			icon: () => <DeleteIcon color={theme.colors.red} width={20} height={24} />,
			but2Func: async () => handleRemoveScene(),
		});

	const handleSceneTrigger = async () => {
		if (triggering) return;
		setTriggering(true);
		try {
			await sceneListCreation(sceneId, profileInfo);
		} finally {
			setTriggering(false);
		}
	};

	const sceneName = allData?.scene?.scene_name || routeSceneName;
	const groups = groupDataByUsername(allData.sceneMapping || []);
	const isMobile = useBreakpoint() < MOBILE_BREAKPOINT;

	const startButton = (fullWidth) => (
		<button
			{...elementProps("SceneView_Start_Button")}
			onClick={handleSceneTrigger}
			disabled={triggering}
			className={`${fullWidth ? "w-full py-3" : "px-6 py-2"} rounded-full text-sm font-semibold text-white transition-opacity disabled:opacity-70`}
			style={{
				background: theme.colors.primaryBrand,
				cursor: triggering ? "not-allowed" : "pointer",
			}}
		>
			{triggering ? (
				<span className="inline-flex items-center gap-2">
					<svg className="animate-spin" width="14" height="14" viewBox="0 0 24 24" fill="none">
						<circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" opacity="0.35" />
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
	);

	return (
		<div
			className="flex flex-col h-full overflow-hidden"
			style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}
			{...elementProps("SceneView_Container")}
		>
			<SceneScreenHeader
				title="Smart Scene"
				onBack={() => navigate(ROUTE_PATHS.SCENELIST)}
				showDescription={false}
				theme={theme}
				menuItems={
					error == null
						? [
								{ label: "Edit", onClick: () => navigate(`/scene/edit/${sceneId}`) },
								{ label: "Delete", onClick: openDeleteConfirm },
							]
						: []
				}
				actions={
					error == null && (
						<>
							<button
								{...elementProps("SceneView_Edit_Button")}
								onClick={() => navigate(`/scene/edit/${sceneId}`)}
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
								{...elementProps("SceneView_Delete_Button")}
								onClick={openDeleteConfirm}
								className="px-5 py-2 rounded-full text-sm font-semibold border transition-colors"
								style={{ borderColor: theme.colors.red, color: theme.colors.red, cursor: "pointer" }}
							>
								Delete
							</button>
							{startButton(false)}
						</>
					)
				}
			/>

			{/* Scrollable body */}
			<div
				className={`flex-1 pt-4 ${showSkeleton ? "overflow-hidden" : "overflow-y-auto"} ${
					isMobile ? "pb-0" : "pb-6"
				}`}
			>
				<NetworkErrorScreen loading={false} error={error} onRetry={retry} theme={theme}>
					{/* Scene Name — badge card, clearly read-only */}
					<div
						{...elementProps("SceneView_SceneName")}
						className="mb-6 mt-2 flex items-center gap-3 rounded-2xl p-4 w-full max-w-3xl"
						style={{ background: theme.colors.card1 }}
					>
						<SceneBadge name={sceneName || "?"} size="lg" theme={theme} />
						<div className="min-w-0">
							<div className="text-xs font-semibold" style={{ color: theme.colors.textSecondary }}>
								Scene Name
							</div>
							<div
								className="text-lg font-bold truncate"
								style={{ color: theme.colors.textPrimary }}
							>
								{sceneName || "—"}
							</div>
						</div>
					</div>

					{showSkeleton ? (
						<div className="max-w-3xl">
							{Array.from({ length: 5 }).map((_, i) => (
								<AccordionSkeleton key={i} theme={theme} />
							))}
						</div>
					) : groups.length > 0 ? (
						<div className="max-w-3xl">
							{groups.map((group, idx) => (
								<UserAccordion
									key={`${group.username}_${idx}`}
									group={group}
									expanded={!!expandedAccordions[group.username]}
									onToggle={toggleAccordion}
									selections={null}
									readOnly
									onToggleInclude={() => {}}
									handleSelectionUpdate={() => {}}
									handleSliderUpdate={() => {}}
									theme={theme}
								/>
							))}
							<LoadMoreSentinel
								hasMore={page < totalPages}
								loadingMore={loadingMore}
								onLoadMore={handleLoadMore}
								theme={theme}
							/>
						</div>
					) : (
						<div className="flex items-center justify-center h-40">
							<span className="text-sm font-semibold" style={{ color: theme.colors.textSecondary }}>
								No devices found
							</span>
						</div>
					)}
				</NetworkErrorScreen>
			</div>

			{/* Mobile: pinned, always-visible primary action */}
			{isMobile && error == null && !showSkeleton && (
				<div className="flex-shrink-0 px-4 pb-3">{startButton(true)}</div>
			)}

		</div>
	);
}
