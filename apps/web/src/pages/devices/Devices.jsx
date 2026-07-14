/**
 * Devices List Page
 */

import {
	apiService,
	ArrowIcon,
	BackArrowIcon,
	BASEURL,
	CircleCancelIcon,
	DotVerticalIcon,
	elementProps,
	FirmwareIcon,
	InfoRoundIcon,
	LocationIcon,
	NetworkErrorScreen,
	RelocateIcon,
	ResetIcon,
	SearchOutlineIcon,
	toastShow,
	updateDeviceData,
	useTheme,
} from "@packages/shared";
import { useEffect, useRef, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import DeviceGrid from "../../components/common/device_grid/DeviceGrid";
import { useNavigate } from "react-router-dom";
import { ROUTE_PATHS } from "../../routes/routePaths";
import { FONT } from "../../config/fontConfig";
import { Edit } from "lucide-react";

const Devices = () => {
	const { theme } = useTheme();
	const navigate = useNavigate();
	const userState = useSelector((state) => state.user_state);
	const dispatch = useDispatch();
	const searchTimeout = useRef(null);
	const [devices, setDevices] = useState([]);
	const [menuOpen, setMenuOpen] = useState(false);
	const [page, setPage] = useState(1);
	const [totalPages, setTotalPages] = useState(1);
	const [hierarchyLevel, setHierarchyLevel] = useState([]);
	const [hierarchyStage, setHierarchyStage] = useState(0);
	const [skeleton, setSkeleton] = useState(true);
	const [cardOpen, setCardOpen] = useState(false);
	const [cardData, setCardData] = useState([]);
	const [selectedValue, setSelectedValue] = useState("");
	const [childHierarchyList, setChildHierarchyList] = useState([]);

	const [networkError, setNetworkError] = useState(null);

	// ── Manage Device mode ──
	const [manageMode, setManageMode] = useState(false);
	const [selectedDevices, setSelectedDevices] = useState([]); // [{deviceItem, hierarchyPath}]
	const [actionSidebar, setActionSidebar] = useState(null); // null | "relocate" | "unlink"
	const [relocateHierarchy, setRelocateHierarchy] = useState([]); // [{level, options, selected}]
	const [showUnlinkConfirm, setShowUnlinkConfirm] = useState(false);

	const [selectedItem, setSelectedItem] = useState(childHierarchyList); // indexed by Stage
	const [Stage, setStage] = useState(hierarchyStage);
	const [loading, setLoading] = useState(false);
	const breadcrumb = selectedItem.filter(Boolean);

	// ─────────────────────────────────────────────────────────────────────────
	// API calls (untouched)
	// ─────────────────────────────────────────────────────────────────────────
	const getHierarchyLevel = async () => {
		const payload = userState?.shareScreen?.isSharedScreen
			? {
					method: "get",
					url: `v3/shared/location?assignedFrom=${userState?.shareScreen?.user_id}`,
					data: "",
			  }
			: { method: "get", url: "users/get-hierarchy-level", data: "" };
		const response = await apiService(payload);
		if (!response) throw new Error("Network error");
		if (response?.status >= 200 && response?.status <= 299) {
			const hl = userState?.shareScreen?.isSharedScreen
				? response?.data?.data?.level
				: response?.data?.hierarchy_level;
			setHierarchyLevel(hl);
			hl?.length > 0 ? getListOfDeviceAPI() : setSkeleton(false);
		}
		if (response?.data?.hierarchy_level?.length === 0) setSkeleton(false);
		setSkeleton(false);
	};

	const getListOfDeviceAPI = async (location_id = null, pageNumber = 1) => {
		const payload = {
			method: "get",
			url: `v3/devices/list-of-device?location_id=${location_id}&shared_user_id=${
				userState?.shareScreen?.isSharedScreen ? userState?.shareScreen?.user_id : null
			}&is_recursive=${true}&page=${pageNumber}&limit=10`,
			data: "",
		};
		const response = await apiService(payload);
		if (!response) throw new Error("Network error");
		if (response?.status >= 200 && response?.status <= 299) {
			const deviceList = response.data.data;
			setDevices(deviceList);
			const total = response.data?.total || 0;
			setTotalPages(Math.ceil(total / 10));
		}
	};

	const runInitialFetch = () => {
		setNetworkError(null);
		setSkeleton(true);
		setDevices([]);
		getHierarchyLevel().catch((err) => {
			setNetworkError(err instanceof Error ? err : new Error("Network error"));
			setSkeleton(false);
		});
	};

	useEffect(() => {
		runInitialFetch();
	}, []);

	useEffect(() => {
		if (hierarchyLevel?.length > 0) {
			getListOfDeviceAPI(null, page).catch((err) => {
				setNetworkError(err instanceof Error ? err : new Error("Network error"));
			});
		}
	}, [page, hierarchyLevel]);

	const handleChildNode = () => {
		if (hierarchyLevel.length - 1 >= hierarchyStage) {
			hierarchyLevel.length - 1 > hierarchyStage && setHierarchyStage(hierarchyStage + 1);
			setChildHierarchyList((prev) => [...prev, selectedValue]);
			getListOfDeviceAPI(selectedValue?._id);
			setCardOpen(false);
			setSelectedValue("");
		}
	};

	const handleRemoveChildNode = (index) => {
		if (childHierarchyList.length > 0) {
			const spliceChildData = childHierarchyList.splice(0, index);
			const _id = spliceChildData.length
				? spliceChildData[spliceChildData?.length - 1]?._id
				: null;
			getListOfDeviceAPI(_id);
			setHierarchyStage(index);
			setChildHierarchyList(spliceChildData);
		}
	};

	const handleShowPopup = async () => {
		const payload = {
			method: "get",
			url: `v3/locations/child-locations?parent_location_id=${
				childHierarchyList.length == 0 ? null : childHierarchyList[hierarchyStage - 1]?._id
			}${
				userState?.shareScreen?.isSharedScreen
					? `&shared_user_id=${userState?.shareScreen?.user_id}`
					: ""
			}`,
			data: "",
		};
		const response = await apiService(payload);
		if (response?.status >= 200 && response?.status <= 299) {
			const hierarchyList = response.data.data;
			console.log(hierarchyList, "hierarchyList");
			setCardData(hierarchyList);
			setSelectedItem(childHierarchyList);
			setStage(hierarchyStage);
			hierarchyList.length > 0 ? setCardOpen(true) : toastShow("No hierarchy");
		}
	};

	const searchPanel = async (value) => {
		if (value) {
			const payload = {
				method: "get",
				url: `v3/devices/devices-search?query=${value}`,
				data: "",
			};
			const response = await apiService(payload);
			if (response?.status >= 200 && response?.status <= 299) {
				setDevices(response.data.data);
				setTotalPages(1);
			}
		} else {
			getListOfDeviceAPI();
		}
	};

	const handleSearchChange = (e) => {
		const value = e.target.value;
		clearTimeout(searchTimeout.current);
		searchTimeout.current = setTimeout(() => {
			searchPanel(value);
		}, 400);
	};

	// ─────────────────────────────────────────────────────────────────────────
	// Manage mode helpers
	// ─────────────────────────────────────────────────────────────────────────
	const enterManageMode = () => {
		setManageMode(true);
		setSelectedDevices([]);
		setActionSidebar(null);
	};

	const exitManageMode = () => {
		setManageMode(false);
		setSelectedDevices([]);
		setActionSidebar(null);
		setRelocateHierarchy([]);
	};

	const toggleDeviceSelect = (deviceItem, hierarchyPath) => {
		setSelectedDevices((prev) => {
			const exists = prev.find((d) => d.deviceItem._id === deviceItem._id);
			return exists
				? prev.filter((d) => d.deviceItem._id !== deviceItem._id)
				: [...prev, { deviceItem, hierarchyPath }];
		});
	};

	const allDevicesFlat = () =>
		devices.flatMap((item) =>
			(item?.devices || []).map((deviceItem) => ({
				deviceItem,
				hierarchyPath: item?.hierarchyPath,
			})),
		);

	const toggleSelectAll = () => {
		const all = allDevicesFlat();
		setSelectedDevices(selectedDevices.length === all.length ? [] : all);
	};

	const allSelected = () => {
		const total = allDevicesFlat().length;
		return total > 0 && selectedDevices.length === total;
	};

	// Load first level for relocate
	const openRelocateSidebar = async () => {
		if (hierarchyLevel.length === 0) return;
		const payload = {
			method: "get",
			url: `v3/locations/child-locations?parent_location_id=${null}`,
			data: "",
		};
		const response = await apiService(payload);
		if (response?.status >= 200 && response?.status <= 299) {
			console.error(response.data.data, "openRelocateSidebar");
			setRelocateHierarchy([
				{ level: hierarchyLevel[0], options: response.data.data, selected: null },
			]);
		}
		setActionSidebar("relocate");
	};

	const handleRelocateSelect = async (levelIndex, item) => {
		const updated = relocateHierarchy
			.slice(0, levelIndex + 1)
			.map((h, i) => (i === levelIndex ? { ...h, selected: item } : h));
		const nextLevelIndex = levelIndex + 1;
		if (nextLevelIndex < hierarchyLevel.length) {
			const payload = {
				method: "get",
				url: `v3/locations/child-locations?parent_location_id=${item._id}`,
				data: "",
			};
			const response = await apiService(payload);
			if (response?.status >= 200 && response?.status <= 299 && response.data.data.length > 0) {
				console.error(response.data.data, "response");
				updated.push({
					level: hierarchyLevel[nextLevelIndex],
					options: response.data.data,
					selected: null,
				});
			}
		}
		setRelocateHierarchy(updated);
	};

	const getRelocatePath = () =>
		relocateHierarchy
			.filter((h) => h.selected)
			.map((h) => h.selected?.name)
			.join(" > ");

	const handleMoveDevices = async () => {
		const lastSelected = relocateHierarchy.filter((h) => h.selected).pop();
		const selected = selectedDevices.map((d) => d.deviceItem._id);
		console.log(selected, lastSelected, "lastSelected");
		if (!lastSelected?.selected) return;
		const payload = {
			method: "post",
			url: `v3/devices/relocate-device`,
			data: {
				device_ids: selectedDevices.map((d) => d.deviceItem._id),
				new_location_id: lastSelected.selected._id,
			},
		};
		const response = await apiService(payload);
		if (response?.status >= 200 && response?.status <= 299) {
			toastShow("Device relocated successfully!", "success");
			exitManageMode();
			getListOfDeviceAPI();
		}
	};

	const handleUnlinkDevices = async () => {
		const deviceData = selectedDevices.map((item) => ({
			device_id: item?.deviceItem?.device_Id,
			location_id: item?.deviceItem?.location_id,
		}));
		console.log(selectedDevices, "handleUnlinkDevices", deviceData);

		const payload = {
			method: "post",
			url: `v3/devices/unlink-device`,
			data: { devices: deviceData },
		};
		const response = await apiService(payload);
		if (response?.status >= 200 && response?.status <= 299) {
			toastShow("Device unlinked successfully!", "success");
			exitManageMode();
			getListOfDeviceAPI();
		}
	};

	const selectedCount = selectedDevices.length;
	const uniqueHierarchies = [
		...new Set(selectedDevices.map((d) => d.hierarchyPath?.join(" > "))),
	].length;

	// ── Update device name locally (+ deviceDetails_state if present) ─────────
	const handleDeviceNameUpdate = (deviceId, newName) => {
		let updatedDevice = null;
		setDevices((prev) =>
			prev.map((group) => ({
				...group,
				devices: (group.devices || []).map((d) => {
					if (d._id !== deviceId) return d;
					updatedDevice = { ...d, name: newName };
					return updatedDevice;
				}),
			})),
		);
		if (updatedDevice) {
			dispatch(updateDeviceData(updatedDevice));
		}
	};

	// ─────────────────────────────────────────────────────────────────────────
	// Shared checkbox component
	// ─────────────────────────────────────────────────────────────────────────
	const Checkbox = ({ checked, onClick }) => (
		<div
			onClick={onClick}
			className="w-5 h-5 rounded-[5px] border-2 flex items-center justify-center flex-shrink-0 cursor-pointer transition-colors"
			style={{
				backgroundColor: checked ? theme.colors.primaryBrand : "transparent",
				borderColor: checked ? theme.colors.primaryBrand : theme.colors.textSecondary,
			}}
		>
			{checked && (
				<svg width="11" height="9" viewBox="0 0 11 9" fill="none">
					<path
						d="M1 4L4 7L10 1"
						stroke="white"
						strokeWidth="2"
						strokeLinecap="round"
						strokeLinejoin="round"
					/>
				</svg>
			)}
		</div>
	);

	// ─────────────────────────────────────────────────────────────────────────
	// Skeleton card
	// ─────────────────────────────────────────────────────────────────────────
	const DeviceCardSkeleton = () => (
		<div
			className="rounded-[1.25rem] p-4 animate-pulse"
			style={{ backgroundColor: theme.colors.secondary }}
		>
			<div className="flex items-center gap-3 mb-4">
				<div
					className="w-11 h-11 rounded-full shrink-0"
					style={{ backgroundColor: "rgba(0,0,0,0.08)" }}
				/>
				<div className="flex-1">
					<div
						className="h-4 rounded-lg mb-2 w-3/4"
						style={{ backgroundColor: "rgba(0,0,0,0.08)" }}
					/>
					<div className="h-3 rounded-lg w-1/2" style={{ backgroundColor: "rgba(0,0,0,0.06)" }} />
				</div>
			</div>
			<div
				className="h-3 rounded-lg mb-2 w-full"
				style={{ backgroundColor: "rgba(0,0,0,0.06)" }}
			/>
			<div
				className="h-3 rounded-lg mb-4 w-4/5"
				style={{ backgroundColor: "rgba(0,0,0,0.05)" }}
			/>
			<div className="h-9 rounded-full w-full" style={{ backgroundColor: "rgba(0,0,0,0.08)" }} />
		</div>
	);

	const fetchChildLocations = async (parentId) => {
		const payload = {
			method: "get",
			url: `v3/locations/child-locations?parent_location_id=${parentId ?? null}${
				userState?.shareScreen?.isSharedScreen
					? `&shared_user_id=${userState?.shareScreen?.user_id}`
					: ""
			}`,
			data: "",
		};
		try {
			const response = await apiService(payload);
			if (response?.status >= 200 && response?.status <= 299) {
				return { success: true, list: response.data.data || [] };
			}
			return { success: false, list: [] };
		} catch (err) {
			return { success: false, list: [] };
		}
	};

	const handleSelectLocation = async (item) => {
		const isFinalStage = hierarchyLevel.length - 1 === Stage;

		if (isFinalStage) {
			setSelectedItem((prev) => {
				const updated = [...prev];
				updated[Stage] = item;
				updated.length = Stage + 1;
				return updated;
			});
			return;
		}

		setLoading(true);
		const { success, list } = await fetchChildLocations(item?._id);
		setLoading(false);

		if (!success) {
			toastShow("Something went wrong. Please try again.");
			return;
		}

		setSelectedItem((prev) => {
			const updated = [...prev];
			updated[Stage] = item;
			updated.length = Stage + 1;
			return updated;
		});

		if (list.length > 0) {
			setStage(Stage + 1);
			setCardData(list);
		} else {
			setCardData([]);
			toastShow("No hierarchy");
		}
	};
	const goToStage = async (targetStage) => {
		console.log(targetStage, "goToStage");
		if (targetStage < 0 || targetStage === Stage) return;

		const parentId = targetStage === 0 ? null : selectedItem[targetStage - 1]?._id;

		setLoading(true);
		const { success, list } = await fetchChildLocations(parentId);
		setLoading(false);

		if (!success) {
			toastShow("Something went wrong. Please try again.");
			return;
		}

		setCardData(list);
		setStage(targetStage);
		setSelectedItem((prev) => {
			const updated = [...prev];
			updated.length = targetStage;
			return updated;
		});
	};
	const handleBack = () => goToStage(Stage - 1);
	const handleBreadcrumbPress = (index) => goToStage(index);

	const handleConfirmPopUp = () => {
		const finalItem = selectedItem[selectedItem.length - 1];
		if (!finalItem) return;

		setHierarchyStage(Stage);
		setSelectedValue(selectedItem);
		setChildHierarchyList(selectedItem);
		getListOfDeviceAPI(finalItem?._id);
		setCardOpen(false);
		setSelectedItem([]);
		setStage(0);
	};

	const handleClosePanel = () => {
		setCardOpen(false);
		setSelectedItem([]);
		setSelectedValue("");
		setStage(0);
	};

	// ─────────────────────────────────────────────────────────────────────────
	// Render
	// ─────────────────────────────────────────────────────────────────────────
	return (
		<div className="flex flex-col min-h-screen" {...elementProps("Devices_Container")}>
			{/* ── HEADER ── */}
			<div className="flex mb-4 justify-between items-start" {...elementProps("Devices_Header")}>
				<div className="flex flex-row items-start gap-3">
					<button
						{...elementProps("Devices_Button1")}
						className="flex justify-center items-center h-8 w-8 rounded-full border border-[rgba(216,210,202,0.6)] cursor-pointer hover:bg-[rgba(201,163,95,0.08)] transition-colors"
						style={{ backgroundColor: theme.colors.secondary }}
						onClick={manageMode ? exitManageMode : () => window.history.back()}
					>
						<ArrowIcon height={12} color={theme.colors.textPrimary} />
					</button>
					<div className="flex flex-col">
						<h1
							className="font-bold leading-tight"
							style={{
								color: theme.colors.text,
								fontSize: FONT.SCREENTITLE,
								margin: 0,
							}}
						>
							{manageMode ? "Manage Device" : "Device List"}
						</h1>
						<p
							className="font-normal hidden md:block "
							style={{ color: theme.colors.textSecondary, fontSize: FONT.SECONDARY, margin: 0 }}
						>
							Manage and control smart devices installed across your building hierarchy.
						</p>
					</div>
				</div>

				{/* Desktop actions */}
				{!userState?.shareScreen?.role && (
					<div className="hidden min-[800px]:flex items-center gap-3">
						{manageMode ? (
							<button
								className="flex items-center gap-2 px-8 py-2.5 rounded-full border  text-[13.5px] font-medium cursor-pointer hover:opacity-70 transition-opacity"
								style={{
									backgroundColor: theme.colors.secondary,
									color: theme.colors.textSecondary,
									borderColor: theme.colors.textSecondary,
								}}
								onClick={exitManageMode}
								{...elementProps("Devices_CancelManageButton")}
							>
								Cancel
							</button>
						) : (
							<button
								className="flex items-center gap-2 px-5 py-2.5 rounded-full border text-[13.5px] font-medium cursor-pointer hover:opacity-70 transition-opacity"
								onClick={enterManageMode}
								style={{
									backgroundColor: theme.colors.transparent,
									borderColor: theme.colors.primaryBrand,
									color: theme.colors.primaryBrand,
								}}
								{...elementProps("Devices_ManageDevicesButton")}
							>
								<RelocateIcon color={theme.colors.primaryBrand} />
								Manage Devices
							</button>
						)}
						<button
							{...elementProps("Devices_FirmwareUpdateButton")}
							onClick={() => navigate(ROUTE_PATHS.FIRMWARE)}
							className="flex items-center gap-2 px-5 py-2.5 rounded-full  text-white text-[13.5px] font-medium border-none cursor-pointer hover:opacity-85 transition-opacity"
							style={{ backgroundColor: theme.colors.primaryBrand }}
						>
							<FirmwareIcon />
							Firmware update
						</button>
					</div>
				)}

				{/* Mobile 3-dot */}
				{!userState?.shareScreen?.role && (
					<div className="relative flex min-[800px]:hidden">
						<div
							style={{ "--hover-bg": theme.colors.textSecondary }}
							className="cursor-pointer p-2 rounded-full hover:bg-[var(--hover-bg)]"
							onClick={() => setMenuOpen(!menuOpen)}
						>
							<DotVerticalIcon />
						</div>
						{menuOpen && (
							<div className="absolute right-0 top-10 z-20 bg-white rounded-2xl shadow-lg w-52 py-2 flex flex-col border border-[rgba(216,210,202,0.6)]">
								<div
									className="flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-gray-50 text-[13px] font-medium"
									style={{ color: theme.colors.textPrimary }}
									onClick={() => {
										enterManageMode();
										setMenuOpen(false);
									}}
								>
									Manage Devices
								</div>
								<div
									className="flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-gray-50 text-[13px] font-medium"
									style={{ color: theme.colors.textPrimary }}
									onClick={() => setMenuOpen(false)}
								>
									Firmware update
								</div>
							</div>
						)}
					</div>
				)}
			</div>

			{/* ── FILTER BAR (normal mode only) ── */}
			{hierarchyLevel?.length > 0 && !manageMode && (
				<div className="flex mb-4 items-center justify-between flex-wrap gap-2">
					<div className="flex items-center gap-2 flex-wrap">
						{childHierarchyList.length <= hierarchyStage && (
							<button
								{...elementProps("Devices_ShowPopup_Button")}
								className="flex items-center px-4 h-9 rounded-full bg-white text-[rgba(201,163,95,1)] text-[13px] font-medium cursor-pointer hover:bg-[rgba(201,163,95,0.06)] transition-colors"
								style={{ backgroundColor: theme.colors.secondary }}
								onClick={handleShowPopup}
							>
								Select {hierarchyLevel[hierarchyStage]} +
							</button>
						)}
						{childHierarchyList.map((item, index) => (
							<button
								{...elementProps("Devices_Button3")}
								key={index}
								className="flex items-center gap-1.5 px-4 h-9 rounded-full bg-white border border-[rgba(216,210,202,0.6)] text-[rgba(28,28,30,0.85)] text-[13px] cursor-pointer hover:border-[rgba(201,163,95,1)] transition-colors"
								style={{
									backgroundColor: theme.colors.secondary,
									border: "none",
									color: theme.colors.textSecondary,
								}}
								onClick={() => handleRemoveChildNode(index)}
							>
								<span className="max-w-[120px] truncate">{item?.name}</span>
								<span className="text-[10px] ml-0.5">✕</span>
							</button>
						))}
						{childHierarchyList.length > 0 && (
							<button
								{...elementProps("Devices_Button4")}
								className="flex items-center gap-1.5 text-[13px] text-[rgba(107,107,107,1)] cursor-pointer hover:text-[rgba(201,163,95,1)] transition-colors px-2 py-1 rounded-lg border-none bg-transparent"
								onClick={() => handleRemoveChildNode(0)}
							>
								<ResetIcon />
								Reset
							</button>
						)}
					</div>
					<div className="flex items-center gap-3">
						{!userState?.shareScreen?.role && (
							<div
								className="flex items-center gap-2 rounded-full px-4 h-9 w-full md:min-w-[350px] md:w-auto"
								style={{ backgroundColor: theme.colors.secondary }}
							>
								<SearchOutlineIcon />
								<input
									{...elementProps("Devices_SearchInput")}
									placeholder="Search switch panel..."
									className="w-full bg-transparent text-[13px] text-[rgba(28,28,30,1)] placeholder-[rgba(107,107,107,0.55)]"
									style={{ border: "none", outline: "none", boxShadow: "none" }}
									onChange={handleSearchChange}
								/>
							</div>
						)}
					</div>
				</div>
			)}

			{/* ── SELECT ALL BAR (manage mode) ── */}
			{manageMode && devices.length > 0 && hierarchyLevel.length > 0 && (
				<div className="flex items-center gap-3 mb-4">
					<label className="flex items-center gap-2.5 cursor-pointer select-none">
						<Checkbox checked={allSelected()} onClick={toggleSelectAll} />
						<span style={{ color: theme.colors.textPrimary }} className="text-[14px] font-medium ">
							Select All
						</span>
					</label>
				</div>
			)}

			{/* ── BREADCRUMB (normal mode only) ── */}
			{childHierarchyList.length > 0 && !manageMode && (
				<div className="flex items-center gap-1.5 text-[13px] text-[rgba(107,107,107,1)] mb-3">
					{childHierarchyList.map((item, index) => (
						<span key={index} className="flex items-center gap-1.5">
							<span
								className={`cursor-pointer hover:text-[rgba(201,163,95,1)] transition-colors ${
									index === childHierarchyList.length - 1 ? "text-[rgba(201,163,95,1)] font-medium" : ""
								}`}
								onClick={() => handleRemoveChildNode(index)}
							>
								{item?.name}
							</span>
							{index < childHierarchyList.length - 1 && (
								<span className="text-[rgba(107,107,107,0.45)]">›</span>
							)}
						</span>
					))}
				</div>
			)}

			{/* ── MAIN CONTENT ── */}
			<div style={{ flex: 1, position: "relative", minHeight: 0 }}>
				{networkError ? (
					<NetworkErrorScreen
						loading={false}
						error={networkError}
						onRetry={runInitialFetch}
						theme={theme}
						style={{ position: "absolute", inset: 0 }}
					/>
				) : skeleton ? (
					<div
						style={{ position: "absolute", inset: 0, overflowY: "auto" }}
						className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4 pb-4 content-start"
					>
						{Array.from({ length: 10 }).map((_, i) => (
							<DeviceCardSkeleton key={i} />
						))}
					</div>
				) : devices.length > 0 && hierarchyLevel.length > 0 ? (
					<div style={{ position: "absolute", inset: 0, overflowY: "auto" }}>
						{childHierarchyList.length > 0 &&
							childHierarchyList[childHierarchyList.length - 1]?.catagory_image &&
							!manageMode && (
								<div
									className="w-full rounded-[1.25rem] flex items-center gap-4 px-4 py-3 mb-3 border"
									style={{
										borderColor: theme.colors.divider1,
										backgroundColor: theme.colors.secondary,
									}}
								>
									<div className="w-[120px] h-[120px] rounded-[12px] overflow-hidden flex-shrink-0">
										<img
											src={`${BASEURL}users/v2/download-room-images?user_id=${
												userState?.shareScreen?.isSharedScreen
													? userState?.shareScreen?.user_id
													: userState?.user_id
											}&file_name=${encodeURIComponent(
												childHierarchyList[childHierarchyList.length - 1]?.catagory_image,
											)}`}
											alt={childHierarchyList[childHierarchyList.length - 1]?.name}
											className="w-full h-full object-cover"
											onError={(e) => {
												e.currentTarget.parentElement.parentElement.style.display = "none";
											}}
										/>
									</div>
									<div className="flex flex-col gap-1 min-w-0">
										<h3
											className="text-[18px] font-bold leading-tight truncate"
											style={{ color: theme.colors.textPrimary }}
										>
											{childHierarchyList[childHierarchyList.length - 1]?.name}
										</h3>
										<div className="flex items-center gap-1 flex-wrap">
											{childHierarchyList.map((node, idx) => (
												<span key={idx} className="flex items-center gap-1">
													<span
														style={{
															color:
																idx === childHierarchyList.length - 1
																	? theme.colors.primaryBrand
																	: theme.colors.textSecondary,
															fontWeight: idx === childHierarchyList.length - 1 ? "500" : "400",
														}}
														className="text-[13px]"
													>
														{node?.name}
													</span>
													{idx < childHierarchyList.length - 1 && (
														<span className="text-[13px]" style={{ color: theme.colors.textSecondary }}>
															{">"}
														</span>
													)}
												</span>
											))}
										</div>
									</div>
								</div>
							)}

						<DeviceGrid
							devices={devices}
							manageMode={manageMode}
							selectedDevices={selectedDevices}
							onToggleSelect={toggleDeviceSelect}
							page={page}
							totalPages={totalPages}
							onPageChange={setPage}
							showPagination={!manageMode}
							flat={false}
							childHierarchyList={childHierarchyList}
							onDeviceNameUpdate={handleDeviceNameUpdate}
						/>
					</div>
				) : (
					<div className="absolute inset-0 flex flex-col gap-4 text-center items-center justify-center">
						<InfoRoundIcon />
						<div>
							<h3
								style={{ color: theme.colors.textPrimary }}
								className="text-[18px] font-semibold mb-1"
							>
								No Devices Found
							</h3>
							<p className="text-[13px] text-[rgba(107,107,107,1)]">
								Start by adding your first smart device
							</p>
						</div>
					</div>
				)}
			</div>

			{/* ── MANAGE MODE BOTTOM BAR ── */}
			{manageMode && selectedCount > 0 && !actionSidebar && (
				<div
					className="absolute bottom-0 left-[45%] -translate-x-[35%] z-20 w-[80%] flex items-center justify-between px-6 py-4 shadow-[0_-4px_24px_rgba(0,0,0,0.07)] rounded-[20px]"
					style={{
						backgroundColor: theme.mode === "dark" ? "#2C2416" : theme.colors.primaryActive,
					}}
				>
					<div>
						<p className="text-[15px] font-bold" style={{ color: theme.colors.primaryBrand }}>
							{selectedCount} Device{selectedCount > 1 ? "s" : ""} Selected
						</p>
						<p className="text-[12px] mt-0.5" style={{ color: theme.colors.textSecondary }}>
							Across {uniqueHierarchies} Hierarch{uniqueHierarchies > 1 ? "ies" : "y"}
						</p>
					</div>
					<div className="flex items-center gap-3">
						<button
							className="flex items-center gap-2 px-5 py-2.5 rounded-full border text-[13px] font-medium cursor-pointer hover:opacity-70 transition-opacity"
							style={{
								borderColor: theme.colors.primaryBrand,
								color: theme.colors.primaryBrand,
								backgroundColor: "transparent",
							}}
							onClick={() => setActionSidebar("unlink")}
							{...elementProps("Devices_UnlinkDeviceButton")}
						>
							<svg
								width="14"
								height="14"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								strokeWidth="2"
								strokeLinecap="round"
							>
								<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
								<path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
								<line x1="4" y1="4" x2="20" y2="20" />
							</svg>
							Unlink Device
						</button>
						<button
							className="flex items-center gap-2 px-5 py-2.5 rounded-full text-white text-[13px] font-medium border-none cursor-pointer hover:opacity-85 transition-opacity"
							style={{ backgroundColor: theme.colors.primaryBrand }}
							onClick={openRelocateSidebar}
							{...elementProps("Devices_RelocateDeviceButton")}
						>
							<RelocateIcon color={"#ffffff"} />
							Relocate Device
						</button>
					</div>
				</div>
			)}

			{/* ── HIERARCHY FILTER SLIDE PANEL ── */}
			<div
				className={`fixed top-0 left-0 z-50 h-full w-full transition-opacity duration-1000 ${
					cardOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
				}`}
				style={{ background: "rgba(0,0,0,0.22)" }}
				onClick={handleClosePanel}
			>
				<div
					className={`flex flex-col h-full w-[420px] max-w-[95vw] justify-between py-0 shadow-[-8px_0_32px_rgba(0,0,0,0.1)] ml-auto rounded-l-[20px] transform transition-transform duration-[380ms] ease-[cubic-bezier(.4,0,.2,1)] ${
						cardOpen ? "translate-x-0" : "translate-x-full"
					}`}
					style={{ backgroundColor: theme.colors.secondary }}
					onClick={(e) => e.stopPropagation()}
				>
					{/* Header */}
					<div className="flex flex-col px-6 pt-6">
						<div className="flex justify-between items-start">
							<div
								className={`flex w-[3vw] ${Stage === 0 ? "" : "cursor-pointer"}`}
								onClick={() => Stage !== 0 && handleBack()}
							>
								{Stage > 0 && <BackArrowIcon color={theme.colors.textPrimary} />}
							</div>
							<div className="flex flex-col items-center">
								<p className="text-[16px] font-semibold" style={{ color: theme.colors.textPrimary }}>
									Select {hierarchyLevel?.[Stage] || "location"}
								</p>
								<p
									className="text-[13px] font-light mt-1"
									style={{ color: theme.colors.textSecondary }}
								>
									Select a location to filter devices
								</p>
							</div>
							<div
								className="flex w-[3vw] items-start cursor-pointer hover:opacity-70 transition-opacity"
								// style={{ backgroundColor: theme.colors.secondary }}
								onClick={handleClosePanel}
								{...elementProps("Devices_Button5")}
							>
								<CircleCancelIcon size={50} bgColor="None" iconColor={theme.colors.textSecondary} />
							</div>
						</div>
						{/* Breadcrumb chip */}
						<div
							className="flex items-start justify-center pb-4 border-b"
							style={{ borderColor: theme.colors.divider1 }}
						>
							<div
								className="max-w-full overflow-x-auto rounded-lg"
								// style={{ backgroundColor: theme.colors.primaryLight }}
							>
								<div className="flex items-center gap-2 px-3 py-1.5 whitespace-nowrap w-max">
									<LocationIcon color={theme.colors.primaryBrand} size={16} />

									{breadcrumb.map((it, idx) => (
										<span key={it?._id ?? idx} className="flex items-center gap-1.5">
											<span
												className="text-[13px] cursor-pointer"
												style={{ color: theme.colors.textPrimary }}
												onClick={() => handleBreadcrumbPress(idx)}
											>
												{it?.name}
											</span>

											{(idx < breadcrumb.length - 1 || !selectedItem[Stage]) && (
												<span className="text-[13px]" style={{ color: theme.colors.textPrimary }}>
													&gt;
												</span>
											)}
										</span>
									))}

									{!selectedItem[Stage] && (
										<span className="text-[13px]" style={{ color: theme.colors.primaryBrand }}>
											{`Select ${hierarchyLevel[Stage]}`}
										</span>
									)}
								</div>
							</div>
						</div>
					</div>

					{/* List */}
					<div className="flex-1 overflow-y-auto overflow-x-hidden px-4 py-4 flex flex-col gap-2">
						{cardData.map((item) => {
							const label = item?.name;
							const text = `${label[0]}${label[label.length - 1]}`.toUpperCase();
							const isSelected = selectedItem[Stage]?._id === item._id;
							return (
								<div
									key={item._id}
									className="flex items-center gap-3 p-2 rounded-2xl cursor-pointer transition-all border"
									style={{
										borderColor: isSelected ? theme.colors.primaryBrand : "transparent",
										backgroundColor: isSelected ? "rgba(201,163,95,0.08)" : theme.colors.card2,
									}}
									onClick={() => handleSelectLocation(item)}
								>
									{item?.catagory_image ? (
										<img
											src={`${BASEURL}users/v2/download-room-images?user_id=${
												userState?.shareScreen?.isSharedScreen
													? userState?.shareScreen?.user_id
													: userState?.user_id
											}&file_name=${encodeURIComponent(item?.catagory_image)}`}
											alt="category"
											className="w-30 h-20 rounded-xl object-contain flex-shrink-0"
										/>
									) : (
										<div
											className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 text-[13px] font-bold transition-colors"
											style={{ backgroundColor: theme.colors.primaryBrand, color: "#ffffff" }}
										>
											{text}
										</div>
									)}
									<p className="text-[14px] font-medium" style={{ color: theme.colors.textSecondary }}>
										{label}
									</p>
								</div>
							);
						})}
					</div>

					{/* Footer */}
					<div
						className="flex items-center justify-center gap-3 px-6 py-4 border-t"
						style={{ borderColor: theme.colors.divider1 }}
					>
						{/* <button
							className="flex-1 h-11 flex items-center justify-center rounded-full text-[14px] font-medium cursor-pointer hover:opacity-70 transition-opacity"
							style={{
								border: `1px solid ${theme.colors.textSecondary}`,
								backgroundColor: theme.colors.secondary,
								color: theme.colors.textSecondary,
							}}
							onClick={handleClosePanel}
							{...elementProps("Devices_Button6")}
						>
							Close
						</button> */}
						<button
							{...elementProps("Devices_ChildNode_Button")}
							disabled={!selectedItem.length}
							onClick={handleConfirmPopUp}
							className={`flex-1 h-11 flex items-center justify-center rounded-full text-white text-[14px] font-semibold border-none transition-opacity ${
								!selectedItem.length
									? "opacity-45 cursor-not-allowed"
									: "cursor-pointer hover:opacity-85"
							}`}
							style={{ backgroundColor: theme.colors.primaryBrand }}
						>
							Confirm
						</button>
					</div>
				</div>
			</div>

			{/* ── RELOCATE / UNLINK SIDEBAR ── */}
			{actionSidebar && (
				<div
					className="fixed inset-0 z-50"
					style={{ background: "rgba(0,0,0,0.22)" }}
					onClick={() => setActionSidebar(null)}
				>
					<div
						className="flex flex-col h-full w-[420px] max-w-[95vw] bg-white ml-auto shadow-[-8px_0_32px_rgba(0,0,0,0.1)] rounded-l-[20px] overflow-hidden"
						style={{ backgroundColor: theme.colors.card1 }}
						onClick={(e) => e.stopPropagation()}
					>
						{/* Sidebar header */}
						<div
							className="flex justify-between items-start px-6 pt-6 pb-4 border-b border-[rgba(216,210,202,0.6)] flex-shrink-0"
							style={{ borderBottom: `1px solid ${theme.colors.divider1}` }}
						>
							<div>
								<h2 className="text-[20px] font-bold" style={{ color: theme.colors.textPrimary }}>
									{actionSidebar === "relocate" ? "Relocate Devices" : "Unlink Devices"}
								</h2>
								<div className="mt-2 inline-flex items-center px-3 py-1 rounded-full bg-[rgba(201,163,95,0.12)] text-[rgba(201,163,95,1)] text-[12px] font-semibold">
									{selectedCount} Device{selectedCount > 1 ? "s" : ""} Selected
								</div>
							</div>
							<button
								className="w-8 h-8 flex items-center justify-center cursor-pointer flex-shrink-0 hover:opacity-70 transition-opacity"
								style={{
									backgroundColor: theme.colors.secondary,
								}}
								onClick={() => setActionSidebar(null)}
								{...elementProps("Devices_Button8")}
							>
								<CircleCancelIcon size={50} bgColor="None" iconColor={theme.colors.textSecondary} />
							</button>
						</div>

						<div className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-6">
							{/* Selected devices list */}
							<div>
								{actionSidebar === "relocate" && (
									<div className="flex items-center justify-between mb-3">
										<p
											className="text-[11px] font-bold tracking-widest uppercase"
											style={{ color: theme.colors.textPrimary }}
										>
											Selected Devices
										</p>
										<button
											className="text-[12px] font-medium flex items-center gap-1 hover:opacity-70"
											style={{ color: theme.colors.primaryBrand }}
											{...elementProps("Devices_Button9")}
										>
											View All
											<svg
												width="11"
												height="11"
												viewBox="0 0 24 24"
												fill="none"
												stroke="currentColor"
												strokeWidth="2.5"
												strokeLinecap="round"
											>
												<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
												<polyline points="15 3 21 3 21 9" />
												<line x1="10" y1="14" x2="21" y2="3" />
											</svg>
										</button>
									</div>
								)}
								<div
									className={`flex flex-col gap-2 ${
										actionSidebar === "relocate" ? "max-h-[240px]" : "max-h-[500px]"
									} overflow-y-auto pr-1`}
								>
									{selectedDevices.map(({ deviceItem, hierarchyPath }, idx) => {
										const label = deviceItem?.name || "";
										const initials = `${label[0] || ""}${label[1] || ""}`.toUpperCase();
										return (
											<div
												key={idx}
												className="flex items-center gap-3 px-4 py-3  rounded-full"
												style={{ backgroundColor: theme.colors.primaryActive }}
											>
												<div
													className="w-9 h-9 rounded-full text-white text-[12px] font-bold flex items-center justify-center flex-shrink-0"
													style={{ backgroundColor: theme.colors.primaryBrand }}
												>
													{initials}
												</div>
												<div className="flex-1 min-w-0">
													<p
														className="text-[13px] font-semibold truncate"
														style={{ color: theme.colors.primaryBrand }}
													>
														{deviceItem?.name}
													</p>
													<p className="text-[11px] truncate" style={{ color: theme.colors.textSecondary }}>
														{hierarchyPath?.join(" > ")}
													</p>
												</div>
												<button
													className="flex-shrink-0 transition-colors hover:opacity-70"
													onClick={() => toggleDeviceSelect(deviceItem, hierarchyPath)}
													style={{ color: theme.colors.textSecondary }}
													{...elementProps("Devices_Button10")}
												>
													<svg
														width="13"
														height="13"
														viewBox="0 0 24 24"
														fill="none"
														stroke="currentColor"
														strokeWidth="2.5"
														strokeLinecap="round"
													>
														<line x1="18" y1="6" x2="6" y2="18" />
														<line x1="6" y1="6" x2="18" y2="18" />
													</svg>
												</button>
											</div>
										);
									})}
								</div>
							</div>

							{/* Relocate: destination dropdowns */}
							{actionSidebar === "relocate" && (
								<div>
									<p
										className="text-[11px] font-bold  tracking-widest uppercase mb-3"
										style={{ color: theme.colors.textPrimary }}
									>
										Destination
									</p>
									<div className="flex flex-col gap-3">
										{relocateHierarchy.map((levelData, levelIndex) => (
											<div key={levelIndex}>
												<p
													className="text-[13px] font-medium mb-1.5"
													style={{ color: theme.colors.textSecondary }}
												>
													Select {levelData.level}
												</p>
												<div className="relative">
													<select
														className="w-full h-12 px-4 pr-10 rounded-2xl border border-transparent text-[14px] appearance-none cursor-pointer"
														style={{
															outline: "none",
															boxShadow: "none",
															backgroundColor: theme.colors.card2,
															color: theme.colors.textSecondary,
														}}
														{...elementProps("Devices_Select")}
														value={levelData.selected?._id || ""}
														onChange={(e) => {
															const found = levelData.options.find((o) => o._id === e.target.value);
															if (found) handleRelocateSelect(levelIndex, found);
														}}
													>
														<option value="" disabled>
															{levelData.level}
														</option>
														{levelData.options.map((opt) => (
															<option key={opt._id} value={opt._id}>
																{opt.name}
															</option>
														))}
													</select>
													<svg
														className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none"
														width="14"
														height="14"
														viewBox="0 0 24 24"
														fill="none"
														stroke="rgba(107,107,107,0.8)"
														strokeWidth="2.5"
														strokeLinecap="round"
													>
														<polyline points="6 9 12 15 18 9" />
													</svg>
												</div>
											</div>
										))}
									</div>

									{/* Preview relocation path */}
									{getRelocatePath() && (
										<div
											className="mt-4 flex items-start gap-2.5 p-4 rounded-2xl"
											style={{
												backgroundColor: theme.colors.primaryActive,
											}}
										>
											<svg
												width="15"
												height="15"
												viewBox="0 0 24 24"
												fill="none"
												stroke={theme.colors.primaryBrand}
												strokeWidth="2"
												strokeLinecap="round"
												className="mt-0.5 flex-shrink-0"
											>
												<polyline points="1 4 1 10 7 10" />
												<path d="M3.51 15a9 9 0 1 0 .49-4.88" />
											</svg>
											<p
												className="text-[13px] leading-relaxed"
												style={{ color: theme.colors.textSecondary }}
											>
												<strong style={{ color: theme.colors.textPrimary }}>
													{selectedCount} Device{selectedCount > 1 ? "s" : ""}
												</strong>{" "}
												will be relocated to{" "}
												<span className="font-semibold" style={{ color: theme.colors.primaryBrand }}>
													{getRelocatePath()}
												</span>
											</p>
										</div>
									)}
								</div>
							)}
						</div>

						{/* Sidebar footer */}
						<div
							className="flex gap-3 px-6 py-4 "
							style={{ borderTop: `1px solid ${theme.colors.divider1}` }}
						>
							<button
								className="flex-1 h-12 flex items-center justify-center rounded-full border bg-white text-[14px] font-medium cursor-pointer hover:bg-gray-50 transition-colors"
								style={{
									backgroundColor: theme.colors.card2,
									color: theme.colors.textSecondary,
									borderColor: theme.colors.textSecondary,
								}}
								{...elementProps("Devices_Button11")}
								onClick={() => setActionSidebar(null)}
							>
								Cancel
							</button>
							{actionSidebar === "relocate" ? (
								<button
									{...elementProps("Devices_MoveDevices_Button")}
									disabled={!getRelocatePath()}
									onClick={handleMoveDevices}
									className={`flex-1 h-12 flex items-center justify-center rounded-full text-white text-[14px] font-semibold border-none transition-opacity ${
										!getRelocatePath()
											? "opacity-45 cursor-not-allowed"
											: "cursor-pointer hover:opacity-85"
									}`}
									style={{ backgroundColor: theme.colors.primaryBrand }}
								>
									Move Devices
								</button>
							) : (
								<button
									{...elementProps("Devices_Button13")}
									disabled={selectedDevices.length == 0}
									onClick={() => setShowUnlinkConfirm(true)}
									className={`flex-1 h-12 flex items-center justify-center rounded-full bg-[rgba(201,163,95,1)] text-white text-[14px] font-semibold border-none cursor-pointer ${
										selectedDevices.length == 0 ? "opacity-50" : "hover:opacity-85 transition-opacity"
									}`}
								>
									Unlink
								</button>
							)}
						</div>
					</div>
				</div>
			)}
			{showUnlinkConfirm && (
				<div
					className="absolute inset-0 z-50 flex items-center justify-center"
					style={{ background: "rgba(0,0,0,0.3)" }}
					onClick={() => setShowUnlinkConfirm(false)}
				>
					<div
						className="rounded-[24px] w-[400px] max-w-[90vw] p-8 flex flex-col items-center gap-5 shadow-[0_20px_60px_rgba(0,0,0,0.15)]"
						style={{ backgroundColor: theme.colors.secondary }}
						onClick={(e) => e.stopPropagation()}
					>
						{/* Warning icon */}
						<div
							className="w-16 h-16 rounded-full flex items-center justify-center flex-shrink-0"
							style={{ backgroundColor: theme.colors.redVeryLight }}
						>
							<svg width="28" height="28" viewBox="0 0 24 24" fill="none">
								<path
									d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"
									fill={theme.colors.red}
								/>
								<line
									x1="12"
									y1="9"
									x2="12"
									y2="13"
									stroke="white"
									strokeWidth="2"
									strokeLinecap="round"
								/>
								<line
									x1="12"
									y1="17"
									x2="12.01"
									y2="17"
									stroke="white"
									strokeWidth="2"
									strokeLinecap="round"
								/>
							</svg>
						</div>

						{/* Title */}
						<h2
							className="text-[22px] font-bold text-center"
							style={{ color: theme.colors.textPrimary }}
						>
							Unlink Device?
						</h2>

						{/* Description */}
						<p
							className="text-[14px] text-center leading-relaxed"
							style={{ color: theme.colors.textSecondary }}
						>
							Unlinking this device will remove all configured settings and saved data. Any setup or
							configuration you have done will be lost permanently. Are you sure you want to continue?
						</p>

						{/* Buttons */}
						<div className="flex flex-col gap-3 w-full mt-1">
							<button
								onClick={async () => {
									setShowUnlinkConfirm(false);
									await handleUnlinkDevices();
								}}
								className="w-full h-14 flex items-center justify-center rounded-full text-white text-[16px] font-semibold border-none cursor-pointer hover:opacity-90 transition-opacity"
								style={{ backgroundColor: theme.colors.red }}
								{...elementProps("Devices_UnlinkConfirmButton")}
							>
								Confirm
							</button>
							<button
								onClick={() => setShowUnlinkConfirm(false)}
								className="w-full h-14 flex items-center justify-center rounded-full text-[16px] font-medium cursor-pointer hover:opacity-70 transition-opacity border"
								style={{
									backgroundColor: theme.colors.secondary,
									borderColor: theme.colors.textSecondary,
									color: theme.colors.textSecondary,
								}}
								{...elementProps("Devices_UnlinkCancelButton")}
							>
								Cancel
							</button>
						</div>
					</div>
				</div>
			)}
		</div>
	);
};

export default Devices;
