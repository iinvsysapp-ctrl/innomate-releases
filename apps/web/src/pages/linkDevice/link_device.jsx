import {
	apiService,
	ArrowIcon,
	elementProps,
	InfoRoundIcon,
	toastShow,
	NetworkErrorScreen,
	CircleCancelIcon,
} from "@packages/shared";
import DeviceGrid from "../../components/common/device_grid/DeviceGrid";
import { useEffect, useRef, useState } from "react";
import { useTheme } from "@packages/shared";

const LinkDevice = () => {
	const searchTimeout = useRef(null);
	const [devices, setDevices] = useState([]);
	const [manageMode, setManageMode] = useState(false);
	const [selectedDevices, setSelectedDevices] = useState([]);
	const [page, setPage] = useState(1);
	const [totalPages, setTotalPages] = useState(1);
	const [assigning, setAssigning] = useState(false);
	const [showSidebar, setShowSidebar] = useState(false);
	const [hierarchyLevel, setHierarchyLevel] = useState([]);
	const [relocateHierarchy, setRelocateHierarchy] = useState([]);
	const [networkError, setNetworkError] = useState(null);
	const { theme } = useTheme();

	const runInitialFetch = () => {
		setNetworkError(null);
		Promise.all([getHierarchyLevel(), getAllUnlinkedDeviceList(page)]).catch((err) => {
			setNetworkError(err instanceof Error ? err : new Error("Network error"));
		});
	};

	useEffect(() => {
		runInitialFetch();
	}, []);

	useEffect(() => {
		getAllUnlinkedDeviceList(page).catch((err) => {
			setNetworkError(err instanceof Error ? err : new Error("Network error"));
		});
	}, [page]);

	const selectedCount = selectedDevices.length;

	const getHierarchyLevel = async () => {
		const payload = { method: "get", url: "users/get-hierarchy-level", data: "" };
		const response = await apiService(payload);
		if (!response) throw new Error("Network error");
		if (response?.status >= 200 && response?.status <= 299) {
			setHierarchyLevel(response?.data?.hierarchy_level || []);
		}
	};

	const getAllUnlinkedDeviceList = async (pageNumber = 1) => {
		const payload = {
			method: "get",
			url: `v3/devices/unlinked-devices?page=${pageNumber}&limit=10`,
			data: "",
		};
		const response = await apiService(payload);
		if (!response) throw new Error("Network error");
		if (response?.status >= 200 && response?.status <= 299) {
			setDevices(response.data.data.devices);
			setTotalPages(response.data?.data?.total_pages || 1);
		}
	};

	const toggleDeviceSelect = (deviceItem) => {
		setSelectedDevices((prev) => {
			const exists = prev.find((d) => d.deviceItem.device_id === deviceItem.device_id);
			return exists
				? prev.filter((d) => d.deviceItem.device_id !== deviceItem.device_id)
				: [...prev, { deviceItem, hierarchyPath: [] }];
		});
	};

	const allSelected = devices.length > 0 && selectedDevices.length === devices.length;

	const toggleSelectAll = () => {
		if (allSelected) {
			setSelectedDevices([]);
		} else {
			setSelectedDevices(devices.map((deviceItem) => ({ deviceItem, hierarchyPath: [] })));
		}
	};

	const searchPanel = async (value) => {
		if (value) {
			const payload = {
				method: "get",
				url: `v3/devices/unlinked-devices/search?name=${value}`,
				data: "",
			};
			const response = await apiService(payload);
			if (response?.status >= 200 && response?.status <= 299) {
				setDevices(response.data.data.devices);
				setTotalPages(1);
			}
		} else {
			getAllUnlinkedDeviceList(page);
		}
	};

	const handleSearchChange = (e) => {
		const value = e.target.value;
		clearTimeout(searchTimeout.current);
		searchTimeout.current = setTimeout(() => searchPanel(value), 400);
	};

	const enterManageMode = () => {
		setManageMode(true);
		setSelectedDevices([]);
	};

	const exitManageMode = () => {
		setManageMode(false);
		setSelectedDevices([]);
		setShowSidebar(false);
		setRelocateHierarchy([]);
	};

	const handleAssignClick = () => {
		if (selectedCount === 0) return;
		openSidebar();
	};

	// ── Relocate hierarchy logic ──
	const openSidebar = async () => {
		if (hierarchyLevel.length === 0) return;
		const payload = {
			method: "get",
			url: `v3/locations/child-locations?parent_location_id=${null}`,
			data: "",
		};
		const response = await apiService(payload);
		if (response?.status >= 200 && response?.status <= 299) {
			setRelocateHierarchy([
				{ level: hierarchyLevel[0], options: response.data.data, selected: null },
			]);
		}
		setShowSidebar(true);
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

	const getLastSelectedLocationId = () => {
		const last = relocateHierarchy.filter((h) => h.selected).pop();
		return last?.selected?._id || null;
	};

	const handleConfirmAssign = async () => {
		const locationId = getLastSelectedLocationId();
		if (!locationId) return;
		const payload = {
			method: "post",
			url: `v3/devices/link-device`,
			data: {
				device_ids: selectedDevices.map((d) => d.deviceItem.device_id),
				location_id: locationId,
			},
		};
		setAssigning(true);
		const response = await apiService(payload);
		if (response?.status >= 200 && response?.status <= 299) {
			toastShow("Device assigned successfully!", "success");
			setAssigning(false);
			exitManageMode();
			getAllUnlinkedDeviceList(page);
		}
	};

	return (
		<div className="relative h-full flex flex-col" {...elementProps("LinkDevice_Container")}>
			<div className="flex flex-row items-center justify-between w-full mb-4">
				<div className="flex items-start gap-3">
					<button
						onClick={manageMode ? exitManageMode : () => window.history.back()}
						className="flex justify-center items-center h-8 w-8 rounded-full border  cursor-pointer hover:bg-[rgba(201,163,95,0.08)] transition-colors"
						style={{
							borderColor: theme.colors.textSecondary,
							backgroundColor: theme.colors.secondary,
						}}
						{...elementProps("LinkDevice_BackButton")}
					>
						<ArrowIcon color={theme.colors.textPrimary} />
					</button>
					<div className="flex flex-col">
						<h2
							className="text-[22px] font-bold leading-tight"
							style={{ color: theme.colors.textPrimary }}
						>
							{manageMode ? "Select Devices" : "Assign Devices"}
						</h2>
						<p
							className="max-[800px]:hidden text-[13px] mt-0.5"
							style={{ color: theme.colors.textSecondary }}
						>
							{manageMode
								? "Select devices to assign to a location."
								: "Select unlinked devices to assign them to a location."}
						</p>
					</div>
				</div>

				{manageMode ? (
					<button
						onClick={exitManageMode}
						className="flex items-center gap-2 px-8 py-2.5 rounded-full border border-[rgba(216,210,202,0.8)] text-[13.5px] font-medium bg-white cursor-pointer hover:opacity-70 transition-opacity"
						style={{
							backgroundColor: theme.colors.secondary,
							color: theme.colors.textSecondary,
						}}
						{...elementProps("LinkDevice_CancelButton")}
					>
						Cancel
					</button>
				) : (
					devices.length > 0 && (
						<button
							onClick={enterManageMode}
							className="flex items-center gap-2 px-8 py-2.5 rounded-full text-white text-[13.5px] font-medium border-none cursor-pointer hover:opacity-85 transition-opacity"
							style={{ backgroundColor: theme.colors.primaryBrand }}
							{...elementProps("LinkDevice_AssignButton")}
						>
							Assign
						</button>
					)
				)}
			</div>

			{/* ── SELECT ALL (manage mode only) ── */}
			{manageMode && (
				<div className="flex items-center gap-3 mb-4">
					<label className="flex items-center gap-2.5 cursor-pointer select-none">
						<div
							onClick={toggleSelectAll}
							className="w-5 h-5 rounded-[5px] border-2 flex items-center justify-center flex-shrink-0 cursor-pointer transition-colors"
							style={{
								backgroundColor: allSelected ? theme.colors.primaryBrand : theme.colors.secondary,
								borderColor: allSelected ? theme.colors.primaryBrand : theme.colors.divider1,
							}}
						>
							{allSelected && (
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
						<span className="text-[14px] font-medium" style={{ color: theme.colors.textPrimary }}>
							Select All
						</span>
					</label>
				</div>
			)}

			<div
				className="flex items-center gap-3 rounded-full px-5 h-11 w-full max-w-[480px] mb-4"
				style={{
					backgroundColor: theme.colors.secondary,
				}}
			>
				<svg
					width="15"
					height="15"
					viewBox="0 0 24 24"
					fill="none"
					stroke={theme.colors.textSecondary}
					strokeWidth="2.2"
					strokeLinecap="round"
				>
					<circle cx="11" cy="11" r="8" />
					<line x1="21" y1="21" x2="16.65" y2="16.65" />
				</svg>
				<input
					placeholder="Search by switch panel name..."
					className="w-full bg-transparent text-[13px] placeholder-[rgba(107,107,107,0.5)]"
					style={{
						border: "none",
						outline: "none",
						boxShadow: "none",
						color: theme.colors.textPrimary,
					}}
					onChange={handleSearchChange}
					{...elementProps("LinkDevice_SearchInput")}
				/>
			</div>

			{networkError ? (
				<div style={{ flex: 1, position: "relative", minHeight: 0 }}>
					<NetworkErrorScreen
						loading={false}
						error={networkError}
						onRetry={runInitialFetch}
						theme={theme}
						style={{ position: "absolute", inset: 0 }}
					/>
				</div>
			) : devices.length > 0 ? (
				<>
					<DeviceGrid
						devices={devices}
						manageMode={manageMode}
						selectedDevices={selectedDevices}
						onToggleSelect={toggleDeviceSelect}
						page={page}
						totalPages={totalPages}
						onPageChange={setPage}
						showPagination={true}
						flat={true}
					/>
				</>
			) : (
				<div className="flex flex-col gap-4 text-center items-center justify-center flex-1">
					<InfoRoundIcon />
					<div>
						<h3
							className="text-[18px] font-semibold mb-1"
							style={{ color: theme.colors.textPrimary }}
						>
							No Devices Found
						</h3>
						<p className="text-[13px]" style={{ color: theme.colors.textSecondary }}>
							Start by adding your first smart device
						</p>
					</div>
				</div>
			)}

			{/* ── BOTTOM BAR ── */}
			{manageMode && selectedCount > 0 && !showSidebar && (
				<div
					className="absolute bottom-2 left-1/2 -translate-x-1/2 z-20 w-[97%] flex items-center justify-between px-6 py-4 shadow-[0_-4px_24px_rgba(0,0,0,0.07)] rounded-[20px]"
					style={{
						backgroundColor: theme.mode === "dark" ? "#2C2416" : theme.colors.primaryActive,
					}}
				>
					<div>
						<p className="text-[15px] font-bold" style={{ color: theme.colors.primaryBrand }}>
							{selectedCount} Device{selectedCount > 1 ? "s" : ""} Selected
						</p>
						<p className="text-[12px] mt-0.5" style={{ color: theme.colors.textSecondary }}>
							Tap Assign to link them to a location
						</p>
					</div>
					<div className="flex items-center gap-3">
						<button
							className="flex items-center gap-2 px-5 py-2.5 rounded-full border text-[13px] font-medium cursor-pointer hover:opacity-70 transition-opacity"
							style={{
								backgroundColor: "transparent",
								color: theme.colors.textSecondary,
								borderColor: theme.colors.textSecondary,
							}}
							onClick={() => setSelectedDevices([])}
							{...elementProps("LinkDevice_Button1")}
						>
							Clear
						</button>
						<button
							{...elementProps("LinkDevice_AssignClick_Button")}
							onClick={handleAssignClick}
							className="flex items-center gap-2 px-6 py-2.5 rounded-full text-white text-[13px] font-semibold border-none cursor-pointer hover:opacity-85 transition-opacity"
							style={{ backgroundColor: theme.colors.primaryBrand }}
						>
							Assign Devices
						</button>
					</div>
				</div>
			)}

			{/* ── ASSIGN SIDEBAR ── */}
			{showSidebar && (
				<div
					className="fixed inset-0 z-50"
					style={{ background: "rgba(0,0,0,0.22)" }}
					onClick={() => setShowSidebar(false)}
				>
					<div
						className="flex flex-col h-full w-[420px] max-w-[95vw] ml-auto shadow-[-8px_0_32px_rgba(0,0,0,0.1)] rounded-l-[20px] overflow-hidden"
						style={{ backgroundColor: theme.colors.secondary }}
						onClick={(e) => e.stopPropagation()}
						{...elementProps("LinkDevice_Modal")}
					>
						{/* Header */}
						<div
							className="flex justify-between items-start px-6 pt-6 pb-4 border-b flex-shrink-0"
							style={{ borderBottom: `1px solid ${theme.colors.divider1}` }}
						>
							<div>
								<h2 className="text-[20px] font-bold" style={{ color: theme.colors.textPrimary }}>
									Link Devices
								</h2>
								<div
									className="mt-2 inline-flex items-center px-3 py-1 rounded-full text-[12px] font-semibold"
									style={{
										color: theme.colors.primaryBrand,
										backgroundColor: `${theme.colors.primaryBrand}1F`,
									}}
								>
									{selectedCount} Device{selectedCount > 1 ? "s" : ""} Selected
								</div>
							</div>
							<button
								className="w-8 h-8 flex items-center justify-center cursor-pointer flex-shrink-0 hover:opacity-70 transition-opacity"
								{...elementProps("LinkDevice_Button3")}
								onClick={() => setShowSidebar(false)}
							>
								<CircleCancelIcon size={50} bgColor="None" iconColor={theme.colors.textSecondary} />
							</button>
						</div>

						{/* Body */}
						<div className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-6">
							{/* Selected devices list */}
							<div>
								<p
									className="text-[11px] font-bold tracking-widest uppercase mb-3"
									style={{ color: theme.colors.textSecondary }}
								>
									Selected Devices
								</p>
								<div className="flex flex-col gap-2 max-h-[220px] overflow-y-auto pr-1">
									{selectedDevices.map(({ deviceItem }, idx) => {
										const label = deviceItem?.nick_name || "";
										const initials = `${label[0] || ""}${label[1] || ""}`.toUpperCase();
										return (
											<div
												key={idx}
												className="flex items-center gap-3 px-4 py-3 rounded-full"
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
														{label}
													</p>
												</div>
												<button
													className="flex-shrink-0 transition-colors hover:opacity-70"
													style={{ color: theme.colors.textSecondary }}
													{...elementProps("LinkDevice_Button4")}
													onClick={() => toggleDeviceSelect(deviceItem)}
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

							{/* Destination dropdowns */}
							<div>
								<p
									className="text-[11px] font-bold tracking-widest uppercase mb-3"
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
													className="w-full h-12 px-4 pr-10 rounded-2xl border-transparent text-[14px] appearance-none cursor-pointer"
													style={{
														outline: "none",
														boxShadow: "none",
														backgroundColor: theme.colors.card2,
														color: theme.colors.textSecondary,
													}}
													value={levelData.selected?._id || ""}
													onChange={(e) => {
														const found = levelData.options.find((o) => o._id === e.target.value);
														if (found) handleRelocateSelect(levelIndex, found);
													}}
												>
													<option value="" disabled>
														Select {levelData.level}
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
													stroke={theme.colors.textSecondary}
													strokeWidth="2.5"
													strokeLinecap="round"
												>
													<polyline points="6 9 12 15 18 9" />
												</svg>
											</div>
										</div>
									))}
								</div>

								{/* Preview path */}
								{getRelocatePath() && (
									<div
										className="mt-4 flex items-start gap-2.5 p-4 rounded-2xl border"
										style={{
											backgroundColor: `${theme.colors.primaryBrand}12`,
											borderColor: `${theme.colors.primaryBrand}2E`,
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
											will be linked to{" "}
											<span className="font-semibold" style={{ color: theme.colors.primaryBrand }}>
												{getRelocatePath()}
											</span>
										</p>
									</div>
								)}
							</div>
						</div>
						{/* Footer */}
						<div
							className="flex gap-3 px-6 py-4 flex-shrink-0"
							style={{ border: `1px solid ${theme.colors.divider1}` }}
						>
							<button
								className="flex-1 h-12 flex items-center justify-center rounded-full border border-[#d1d5db] bg-white  text-[14px] font-medium cursor-pointer hover:bg-gray-50 transition-colors"
								onClick={() => setShowSidebar(false)}
								style={{
									backgroundColor: theme.colors.secondary,
									color: theme.colors.textSecondary,
								}}
								{...elementProps("LinkDevice_Button5")}
							>
								Back
							</button>
							<button
								{...elementProps("LinkDevice_ConfirmAssign_Button")}
								disabled={!getRelocatePath() || assigning}
								onClick={handleConfirmAssign}
								style={{ backgroundColor: theme.colors.primaryBrand, color: theme.colors.textPrimary }}
								className={`flex-1 h-12 flex items-center justify-center rounded-full text-[14px] font-semibold border-none transition-opacity ${
									!getRelocatePath() || assigning
										? "opacity-45 cursor-not-allowed"
										: "cursor-pointer hover:opacity-85"
								}`}
							>
								{assigning ? "Assigning..." : "Assign Devices"}
							</button>
						</div>
					</div>
				</div>
			)}
		</div>
	);
};

export default LinkDevice;
