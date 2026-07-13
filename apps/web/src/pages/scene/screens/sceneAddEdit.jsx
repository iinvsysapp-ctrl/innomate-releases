import {
	DialogService,
	NetworkErrorScreen,
	apiService,
	elementProps,
	getInitialSceneData,
	getSceneNameError,
	mapSceneData,
	toastError,
	toastSuccess,
	useMinimumLoading,
	useNetworkFetch,
	useTheme,
} from "@packages/shared";
import { SWITCH_TYPE } from "@packages/shared/src/commonService/commonConfiguration/commonConstants";
import { useCallback, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ROUTE_PATHS } from "../../../routes/routePaths";
import {
	buildDefaultSelection,
	buildScenePayload,
	buildSelectionKey,
	groupDataByUsername,
	normalizeLocations,
} from "../utils/sceneUtils";
import SceneScreenHeader, { MOBILE_BREAKPOINT } from "../components/SceneScreenHeader";
import useBreakpoint from "../../../hooks/useBreakpoint";
import UserAccordion from "../components/UserAccordion";
import SceneInfoPopup from "../components/SceneInfoPopup";
import { AccordionSkeleton } from "../components/Skeletons";
import LoadMoreSentinel from "../components/LoadMoreSentinel";

/**
 * Create / update a scene — web port of the mobile create_scene_screen.
 *
 * Route decides the mode: /scene/create (create) or /scene/edit/:sceneId
 * (update), so a refresh keeps the user on this exact screen.
 *
 * A switch is only added to the scene while its include-checkbox is ticked
 * (`selections` holds exactly the checked switches); the payload builder
 * ignores everything else.
 */
const openSceneInfo = () =>
	DialogService.show({ model: 7, title: "Scene Info", component: SceneInfoPopup });

export default function SceneAddEdit_Screen() {
	const { sceneId } = useParams();
	const mode = sceneId ? "update" : "create";
	const navigate = useNavigate();
	const { theme } = useTheme();

	const [allData, setAllData] = useState([]);
	const [selections, setSelections] = useState({});
	const [sceneName, setSceneName] = useState("");
	const [sceneNameTouched, setSceneNameTouched] = useState(false);
	const [page, setPage] = useState(1);
	const [totalPages, setTotalPages] = useState(1);
	const [loadingMore, setLoadingMore] = useState(false);
	const [saving, setSaving] = useState(false);
	const [expandedAccordions, setExpandedAccordions] = useState({});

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

	/** Pre-tick switches already mapped to the scene (update mode) */
	const preseedSelections = (sceneData) => {
		setSelections((prevSelections) => {
			const updatedSelections = { ...prevSelections };
			sceneData.forEach((loc) => {
				(loc.switches || []).forEach((sw) => {
					const key = buildSelectionKey(loc.location_id, sw.device_id, sw.switch_id);
					if (updatedSelections[key]) return;
					if (sw.desired_state !== undefined) {
						updatedSelections[key] = buildDefaultSelection(sw);
					} else if (sw.switch_type === SWITCH_TYPE.THERMOSTAT && sw.scene_map_id) {
						updatedSelections[key] = buildDefaultSelection(sw);
					}
				});
			});
			return updatedSelections;
		});
	};

	const fetchPage = async (pageNum) => {
		const newData =
			mode === "create"
				? await getInitialSceneData(pageNum)
				: await mapSceneData(false, sceneId, pageNum);
		if (!newData) throw new Error("Failed to load data");
		return newData;
	};

	const fetchInitialData = useCallback(async () => {
		const newData = await fetchPage(1);
		const sceneData = normalizeLocations(newData?.data || newData?.sceneMapping || []);
		setTotalPages(newData?.total_pages || newData?.totalPages || 1);
		setAllData(sceneData);
		setPage(1);
		expandGroups(sceneData);

		if (mode !== "create") {
			setSceneName(newData?.scene?.scene_name || newData?.scene?.name || "");
			preseedSelections(sceneData);
		}
	}, [mode, sceneId]);

	const { loading, error, retry } = useNetworkFetch(fetchInitialData, [mode, sceneId]);
	// Hold the skeleton briefly so fast responses don't flash it
	const showSkeleton = useMinimumLoading(loading);

	const handleLoadMore = async () => {
		if (page >= totalPages || loadingMore || loading) return;
		const nextPage = page + 1;
		setPage(nextPage);
		setLoadingMore(true);
		try {
			const newData = await fetchPage(nextPage);
			const sceneData = normalizeLocations(newData?.data || newData?.sceneMapping || []);
			setAllData((prev) => [...prev, ...sceneData]);
			expandGroups(sceneData);
			if (mode !== "create") preseedSelections(sceneData);
		} finally {
			setLoadingMore(false);
		}
	};

	const toggleAccordion = (username) => {
		setExpandedAccordions((prev) => ({ ...prev, [username]: !prev[username] }));
	};

	/** Include-checkbox: ticked → added to the scene, unticked → removed */
	const handleToggleInclude = (location, sw, include) => {
		const key = buildSelectionKey(location.location_id, sw.device_id, sw.switch_id);
		setSelections((prev) => {
			if (!include) {
				const updated = { ...prev };
				delete updated[key];
				return updated;
			}
			return { ...prev, [key]: buildDefaultSelection(sw) };
		});
	};

	/** Field update for an included switch — same shape as the mobile handler */
	const handleSelectionUpdate = (
		locationId,
		deviceId,
		switchId,
		field,
		value,
		scene_map_id,
		toggle = true,
	) => {
		const key = buildSelectionKey(locationId, deviceId, switchId);
		setSelections((prev) => {
			if (!prev[key]) return prev;
			if (toggle && prev[key]?.[field] === value) {
				const updated = { ...prev };
				delete updated[key];
				return updated;
			}
			return {
				...prev,
				[key]: {
					...prev[key],
					[field]: value,
					scene_map_id,
				},
			};
		});
	};

	/** Dimmer / fan slider committed a new level */
	const handleSliderUpdate = (locationId, deviceId, switchId, value, scene_map_id) => {
		const key = buildSelectionKey(locationId, deviceId, switchId);
		setSelections((prev) => {
			if (!prev[key]) return prev;
			return { ...prev, [key]: { ...prev[key], current_level: value, scene_map_id } };
		});
	};

	const handleSubmitScene = async () => {
		const nameError = getSceneNameError(sceneName);
		if (nameError) {
			toastError(nameError);
			return;
		}
		if (saving) return;

		setSaving(true);
		try {
			const payload = buildScenePayload({ mode, sceneId, sceneName, allData, selections });
			const response = await apiService(payload);
			if (response?.status >= 200 && response?.status <= 299) {
				toastSuccess(
					mode === "create" ? "Scene Created Successfully" : "Scene Updated Successfully",
				);
				navigate(ROUTE_PATHS.SCENELIST);
			}
		} finally {
			setSaving(false);
		}
	};

	const sceneNameError = getSceneNameError(sceneName);
	const showSceneNameError = sceneNameTouched && !!sceneNameError;
	const isDisabled = saving || !!sceneNameError || Object.keys(selections).length === 0;
	const groups = groupDataByUsername(allData);
	const selectedCount = Object.keys(selections).length;
	const isMobile = useBreakpoint() < MOBILE_BREAKPOINT;

	const submitButton = (fullWidth) => (
		<button
			{...elementProps(mode === "create" ? "Scene_CreateButton" : "Scene_UpdateButton")}
			onClick={handleSubmitScene}
			disabled={isDisabled}
			className={`${fullWidth ? "w-full py-3" : "px-6 py-2"} rounded-full text-sm font-semibold text-white transition-opacity disabled:opacity-40`}
			style={{
				background: theme.colors.primaryBrand,
				cursor: isDisabled ? "not-allowed" : "pointer",
			}}
		>
			{saving
				? mode === "create"
					? "Creating..."
					: "Saving..."
				: mode === "create"
					? "Create Scene"
					: "Update Scene"}
		</button>
	);

	return (
		<div
			className="flex flex-col h-full overflow-hidden"
			style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}
			{...elementProps("SceneAddEdit_Container")}
		>
			<SceneScreenHeader
				title={mode === "create" ? "Smart Scene Creation" : "Update Scene"}
				onBack={() =>
					navigate(mode === "create" ? ROUTE_PATHS.SCENELIST : `/scene/view/${sceneId}`)
				}
				onInfo={openSceneInfo}
				theme={theme}
				menuItems={[]}
				actions={submitButton(false)}
			/>

			{/* Scrollable body */}
			<div
				className={`flex-1 pt-4 ${showSkeleton ? "overflow-hidden" : "overflow-y-auto"} ${
					isMobile ? "pb-0" : "pb-6"
				}`}
			>
				<NetworkErrorScreen loading={false} error={error} onRetry={retry} theme={theme}>
					{/* Scene Name */}
					<div className="mb-6 pt-2">
						<label
							className="block text-sm font-semibold mb-2"
							style={{ color: theme.colors.textPrimary }}
						>
							Scene Name
						</label>
						<input
							{...elementProps("Scene_NameInput")}
							value={sceneName}
							onChange={(e) => {
								setSceneNameTouched(true);
								setSceneName(e.target.value);
							}}
							placeholder="Enter your Scene Name"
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
						Tick the checkbox of every switch you want in this scene — only checked switches are
						added.
						{selectedCount > 0 && (
							<span className="ml-2 font-semibold" style={{ color: theme.colors.primaryBrand }}>
								{selectedCount} switch{selectedCount > 1 ? "es" : ""} selected
							</span>
						)}
					</p>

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
									selections={selections}
									readOnly={false}
									onToggleInclude={handleToggleInclude}
									handleSelectionUpdate={handleSelectionUpdate}
									handleSliderUpdate={handleSliderUpdate}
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
				<div className="flex-shrink-0 px-4 pb-3">{submitButton(true)}</div>
			)}

		</div>
	);
}
