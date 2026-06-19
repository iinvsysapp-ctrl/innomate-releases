import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
	apiService,
	getAllDeviceList,
	getDeviceTimeZone,
	setDeviceTimeZone,
	toastShow,
	updateDeviceSettings,
	useTheme,
	elementProps,
} from "@packages/shared";
import { TimeSyncStatus } from "@packages/shared/src/device_settings/src/helper/devicesettingsHelper";
import { FONT } from "../../../config/fontConfig";

const TIMEZONEDB_URL =
	"https://api.timezonedb.com/v2.1/list-time-zone?key=U82VVOG7KO06&format=json";

const TimeZonePanel = ({ serial_no, device_Id, index, access }) => {
	const dispatch = useDispatch();
	const { theme } = useTheme();

	const settingsDetails = useSelector((state) => state.settings_state.settings_data[serial_no]);

	const currentRegion = settingsDetails?.region || "India";
	const currentTimezone = settingsDetails?.timezone || "Asia/Kolkata";

	const [allZones, setAllZones] = useState([]);
	const [loadingZones, setLoadingZones] = useState(false);
	const hasFetched = useRef(false);

	const [openDropdown, setOpenDropdown] = useState(null);

	const [regionSearch, setRegionSearch] = useState("");
	const [timezoneSearch, setTimezoneSearch] = useState("");

	const [selectedRegion, setSelectedRegion] = useState(settingsDetails?.region || "India");

	const [pendingRegion, setPendingRegion] = useState(null);
	const [pendingZone, setPendingZone] = useState(null);

	const [showConfirm, setShowConfirm] = useState(false);
	const [confirmMode, setConfirmMode] = useState(null);
	const [saving, setSaving] = useState(false);
	const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

	useEffect(() => {
		const handleResize = () => setIsMobile(window.innerWidth < 768);

		window.addEventListener("resize", handleResize);
		return () => window.removeEventListener("resize", handleResize);
	}, []);

	const regionRef = useRef(null);
	const timezoneRef = useRef(null);

	const lastToastRef = useRef({ message: null, ts: 0 });

	const showToast = useCallback((message, type = "error") => {
		const now = Date.now();
		if (lastToastRef.current.message === message && now - lastToastRef.current.ts < 1500) {
			return;
		}
		lastToastRef.current = { message, ts: now };
		toastShow(message, type);
	}, []);

	useEffect(() => {
		setSelectedRegion(settingsDetails?.region || "India");
	}, [settingsDetails?.region]);

	useEffect(() => {
		const handleClickOutside = (e) => {
			const outsideRegion = regionRef.current && !regionRef.current.contains(e.target);
			const outsideTimezone = timezoneRef.current && !timezoneRef.current.contains(e.target);
			if (outsideRegion && outsideTimezone) {
				closeAllDropdowns();
			}
		};
		document.addEventListener("mousedown", handleClickOutside);
		return () => document.removeEventListener("mousedown", handleClickOutside);
	}, []);

	const fetchZones = useCallback(
		async (silent = false) => {
			if (hasFetched.current) return;
			hasFetched.current = true;

			try {
				setLoadingZones(true);
				const res = await fetch(TIMEZONEDB_URL);

				if (!res.ok) {
					throw new Error(`timezonedb responded with status ${res.status}`);
				}

				const json = await res.json();

				if (json?.status === "OK") {
					setAllZones(json.zones || []);
				} else {
					console.error("timezonedb returned non-OK status:", json?.message);
					hasFetched.current = false;
					if (!silent) {
						showToast("Failed to load timezone list. Please try again.", "error");
					}
				}
			} catch (err) {
				console.error("fetchZones failed:", err);
				hasFetched.current = false;
				if (!silent) {
					showToast("Failed to load timezone list. Please try again.", "error");
				}
			} finally {
				setLoadingZones(false);
			}
		},
		[showToast],
	);

	useEffect(() => {
		fetchZones();
	}, [fetchZones]);

	const uniqueRegions = useMemo(() => {
		const map = new Map();
		allZones.forEach((z) => {
			if (!map.has(z.countryName)) map.set(z.countryName, z);
		});
		return Array.from(map.values());
	}, [allZones]);

	const filteredRegions = useMemo(() => {
		if (!regionSearch.trim()) return uniqueRegions;
		const q = regionSearch.toLowerCase();
		return uniqueRegions.filter((z) => z.countryName?.toLowerCase().includes(q));
	}, [regionSearch, uniqueRegions]);

	const zonesForRegion = useMemo(
		() => allZones.filter((z) => z.countryName === selectedRegion),
		[allZones, selectedRegion],
	);

	const filteredZones = useMemo(() => {
		if (!timezoneSearch.trim()) return zonesForRegion;
		const q = timezoneSearch.toLowerCase();
		return zonesForRegion.filter(
			(z) => z.zoneName?.toLowerCase().includes(q) || getZoneLabel(z).toLowerCase().includes(q),
		);
	}, [timezoneSearch, zonesForRegion]);

	const gmtSecondsToHHMM = (seconds) => {
		const sign = seconds >= 0 ? "+" : "-";
		const abs = Math.abs(seconds);
		const h = Math.floor(abs / 3600);
		const m = Math.floor((abs % 3600) / 60);
		return `${sign}${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
	};

	const getZoneLabel = (zone) => {
		const parts = (zone.zoneName || "").split("/");
		const name = parts[parts.length - 1].replace(/_/g, " ");
		return `(UTC${gmtSecondsToHHMM(zone.gmtOffset)}) ${name}`;
	};

	const closeAllDropdowns = () => {
		setOpenDropdown(null);
		setRegionSearch("");
		setTimezoneSearch("");
	};

	const checkAccess = (fieldName) => {
		if (access != null && access !== "1") {
			showToast(`You don't have permission to change the ${fieldName}.`, "error");
			return false;
		}
		return true;
	};

	const handleRegionTriggerClick = () => {
		if (!checkAccess("region")) return;
		if (openDropdown === "region") {
			closeAllDropdowns();
			return;
		}
		setOpenDropdown("region");
		setRegionSearch("");
	};

	const handleTimezoneTriggerClick = () => {
		if (!checkAccess("time zone")) return;
		if (openDropdown === "timezone") {
			closeAllDropdowns();
			return;
		}
		setOpenDropdown("timezone");
		setTimezoneSearch("");
	};

	const handleRegionRowClick = (zone) => {
		if (zone.countryName === currentRegion) {
			showToast("You cannot select the same Region.", "error");
			return;
		}

		const countryZones = allZones.filter((z) => z.countryName === zone.countryName);

		setPendingRegion(zone);
		setPendingZone(countryZones.length === 1 ? countryZones[0] : null);
		setConfirmMode(countryZones.length === 1 ? "regionSingle" : "regionMulti");
		closeAllDropdowns();
		setShowConfirm(true);
	};

	const handleTimezoneRowClick = (zone) => {
		if (zone.zoneName === currentTimezone) {
			showToast("You cannot select the same timezone.", "error");
			return;
		}
		setPendingZone(zone);
		setConfirmMode("timezone");
		closeAllDropdowns();
		setShowConfirm(true);
	};

	const handleConfirm = async () => {
		try {
			setSaving(true);

			if (!hasFetched.current || allZones.length === 0) {
				await fetchZones(true);
			}

			if (confirmMode === "regionMulti") {
				setSelectedRegion(pendingRegion.countryName);
				setShowConfirm(false);
				setConfirmMode(null);
				setPendingRegion(null);
				setTimeout(() => {
					setOpenDropdown("timezone");
					setTimezoneSearch("");
				}, 100);
				return;
			}

			const regionToSave =
				confirmMode === "regionSingle" ? pendingRegion.countryName : selectedRegion;
			const zoneToSave = pendingZone;

			await TimeSyncStatus({ offset: zoneToSave.gmtOffset, time_zone: 0, serial_no }, 1);

			const allDeviceList = getAllDeviceList();
			const device = allDeviceList?.find((d) => d.serial_no?.trim() === serial_no?.trim());
			const response = await apiService({
				url: "devices/deviceDetials",
				data: {
					serial_no: serial_no,
					name: device?.name || "",
					region: regionToSave,
					timezone: zoneToSave.zoneName,
				},
			});

			if (response?.status >= 200 && response?.status <= 299) {
				dispatch(
					updateDeviceSettings({
						serial_no,
						settings: {
							region: regionToSave,
							timezone: zoneToSave.zoneName,
						},
					}),
				);

				const existingTZ = getDeviceTimeZone();
				setDeviceTimeZone({
					installationEpoch: existingTZ?.installationEpoch,
					timezone: zoneToSave.zoneName,
				});

				setSelectedRegion(regionToSave);

				showToast("Timezone updated successfully", "success");
			} else {
				showToast("Failed to update timezone. Please try again.", "error");
			}
		} catch (err) {
			console.error("Timezone confirm failed:", err);
		} finally {
			setSaving(false);
			setShowConfirm(false);
			setConfirmMode(null);
			setPendingRegion(null);
			setPendingZone(null);
		}
	};

	const handleCancel = () => {
		setShowConfirm(false);
		setConfirmMode(null);
		setPendingRegion(null);
		setPendingZone(null);
	};

	const savedZoneObj = allZones.find((z) => z.zoneName === currentTimezone);
	const savedZoneLabel = savedZoneObj
		? getZoneLabel(savedZoneObj)
		: currentTimezone || "Select Time Zone";

	return (
		<div {...elementProps("TimeZonePanel_Container")} className="space-y-5">
			{!isMobile && (
				<div>
					<h2
						style={{ color: theme.colors.textPrimary, fontSize: FONT.LARGE }}
						className="text-md font-semibold "
					>
						Time Zone Configuration
					</h2>
					<p style={{ color: theme.colors.textSecondary }} className="text-sm mt-1">
						Configure the time zone to keep device operations and data timestamps accurate.
					</p>
				</div>
			)}

			<div
				style={{
					backgroundColor: theme.colors.secondary,
				}}
				className="rounded-3xl p-6 space-y-8 shadow-sm "
			>
				{/* ── REGION DROPDOWN ─────────────────────────────────────────── */}
				<div ref={regionRef}>
					<h3 style={{ color: theme.colors.textPrimary }} className="text-lg font-bold mb-3">
						Region
					</h3>

					<button
						{...elementProps("TimeZonePanel_RegionTriggerClick_Button")}
						onClick={handleRegionTriggerClick}
						style={{
							backgroundColor: theme.colors.card2,
							color: currentRegion ? theme.colors.textSecondary : theme.colors.textSecondary,
						}}
						className="w-full flex items-center justify-between rounded-xl px-4 py-3.5 text-sm transition-colors text-left cursor-pointer"
					>
						<span>{currentRegion || "Select Region"}</span>
						<ChevronIcon open={openDropdown === "region"} />
					</button>

					{openDropdown === "region" && (
						<div
							style={{ backgroundColor: theme.colors.card2 }}
							className="mt-1 rounded-xl overflow-hidden shadow-sm"
						>
							<div className="p-3 pb-0">
								<input
									{...elementProps("TimeZonePanel_Input1")}
									autoFocus
									type="text"
									placeholder="Search by country ..."
									value={regionSearch}
									onChange={(e) => setRegionSearch(e.target.value)}
									style={{
										backgroundColor: theme.colors.card3,
										color: theme.colors.textPrimary,
									}}
									className="w-full rounded-lg px-3 py-2.5 text-sm outline-none placeholder:text-gray-400"
								/>
							</div>
							<div className="max-h-56 overflow-y-auto mt-2">
								{loadingZones ? (
									<div className="flex justify-center py-6">
										<Spinner size={22} />
									</div>
								) : filteredRegions.length === 0 ? (
									<p className="text-center text-sm text-gray-400 py-6">No regions found</p>
								) : (
									filteredRegions.map((zone) => (
										<button
											{...elementProps("TimeZonePanel_Button2")}
											key={zone.zoneName}
											onClick={() => handleRegionRowClick(zone)}
											style={{
												color:
													zone.countryName === currentRegion
														? theme.colors.primaryBrand
														: theme.colors.textPrimary,
											}}
											className="w-full text-left px-4 py-3 text-sm transition-colors hover:opacity-70 font-medium"
										>
											{zone.countryName}
										</button>
									))
								)}
							</div>
						</div>
					)}
				</div>

				{/* ── TIMEZONE DROPDOWN ───────────────────────────────────────── */}
				<div ref={timezoneRef}>
					<h3 style={{ color: theme.colors.textPrimary }} className="text-lg font-bold mb-3">
						Time Zone
					</h3>

					<button
						{...elementProps("TimeZonePanel_TimezoneTriggerClick_Button")}
						onClick={handleTimezoneTriggerClick}
						style={{
							backgroundColor: theme.colors.card2,
							color: theme.colors.textSecondary,
						}}
						className="w-full flex items-center justify-between rounded-xl px-4 py-3.5 text-sm transition-colors text-left cursor-pointer"
					>
						<span>{savedZoneLabel}</span>
						<ChevronIcon open={openDropdown === "timezone"} />
					</button>

					{openDropdown === "timezone" && (
						<div
							style={{ backgroundColor: theme.colors.card2 }}
							className="mt-1 rounded-xl overflow-hidden shadow-sm"
						>
							<div className="p-3 pb-0">
								<input
									{...elementProps("TimeZonePanel_Input2")}
									autoFocus
									type="text"
									placeholder="Search by timezone ..."
									value={timezoneSearch}
									onChange={(e) => setTimezoneSearch(e.target.value)}
									style={{
										backgroundColor: theme.colors.card3,
										color: theme.colors.textPrimary,
									}}
									className="w-full rounded-lg px-3 py-2.5 text-sm outline-none placeholder:text-gray-400"
								/>
							</div>
							<div className="max-h-56 overflow-y-auto mt-2">
								{loadingZones ? (
									<div className="flex justify-center py-6">
										<Spinner size={22} />
									</div>
								) : !selectedRegion ? (
									<p className="text-center text-sm text-gray-400 py-6">Select a region first</p>
								) : filteredZones.length === 0 ? (
									<p className="text-center text-sm text-gray-400 py-6">No timezones found</p>
								) : (
									filteredZones.map((zone) => (
										<button
											{...elementProps("TimeZonePanel_Button4")}
											key={zone.zoneName}
											onClick={() => handleTimezoneRowClick(zone)}
											style={{
												color:
													zone.zoneName === currentTimezone
														? theme.colors.primaryBrand
														: theme.colors.textPrimary,
											}}
											className="w-full text-left px-4 py-3 text-sm transition-colors hover:opacity-70 font-medium"
										>
											{getZoneLabel(zone)}
										</button>
									))
								)}
							</div>
						</div>
					)}
				</div>
			</div>

			{/* ── CONFIRM POPUP ──────────────────────────────────────────────── */}
			{showConfirm && (
				<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
					<div
						style={{ backgroundColor: "#ffffff" }}
						className="rounded-3xl shadow-2xl w-full max-w-sm px-6 py-8 flex flex-col items-center gap-4"
					>
						<div
							style={{ backgroundColor: theme.colors.primaryLight }}
							className="w-14 h-14 rounded-full flex items-center justify-center"
						>
							<svg width="26" height="26" viewBox="0 0 24 24" fill="none">
								<circle cx="12" cy="12" r="9" stroke="#c9a35f" strokeWidth="2" />
								<path
									d="M12 7v5l3 3"
									stroke="#c9a35f"
									strokeWidth="2"
									strokeLinecap="round"
									strokeLinejoin="round"
								/>
							</svg>
						</div>

						<h3 style={{ color: "#000" }} className="text-lg font-bold text-center">
							Confirm Time Zone Change
						</h3>

						<p
							style={{ color: theme.colors.textSecondary }}
							className="text-sm text-center leading-relaxed"
						>
							Changing the timezone will affect all scheduled activities and analytics. Make sure to
							select the correct timezone of your device to avoid incorrect data or missed schedules.
						</p>

						<div className="flex flex-col gap-3 w-full mt-1">
							<button
								{...elementProps("TimeZonePanel_Confirm_Button")}
								onClick={handleConfirm}
								disabled={saving}
								className="w-full py-3 rounded-full bg-[#c9a35f] text-white text-sm font-semibold
                                    hover:opacity-90 transition disabled:opacity-50 disabled:cursor-not-allowed"
							>
								{saving ? "Saving…" : "Confirm"}
							</button>
							<button
								{...elementProps("TimeZonePanel_Cancel_Button")}
								onClick={handleCancel}
								disabled={saving}
								style={{
									borderColor: theme.colors.border,
									color: theme.colors.textSecondary,
								}}
								className="w-full py-3 rounded-full border text-sm font-medium
                                    hover:opacity-70 transition disabled:opacity-50"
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

const ChevronIcon = ({ open }) => (
	<svg
		width="16"
		height="16"
		viewBox="0 0 20 20"
		fill="none"
		className={`flex-shrink-0 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
	>
		<path
			d="M5 7.5L10 12.5L15 7.5"
			stroke="#888"
			strokeWidth="1.8"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</svg>
);

const Spinner = ({ size = 28 }) => (
	<svg
		width={size}
		height={size}
		viewBox="0 0 24 24"
		fill="none"
		stroke="#c9a35f"
		strokeWidth="2.5"
		strokeLinecap="round"
		className="animate-spin"
	>
		<path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
	</svg>
);

export default TimeZonePanel;
