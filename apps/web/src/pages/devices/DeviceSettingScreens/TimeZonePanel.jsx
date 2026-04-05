import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
	apiService,
	getAllDeviceList,
	getDeviceTimeZone,
	setDeviceTimeZone,
	toastShow,
	updateDeviceSettings,
} from "@packages/shared";
import { TimeSyncStatus } from "@packages/shared/src/device_settings/src/helper/devicesettingsHelper";

// ─────────────────────────────────────────────────────────────────────────────
// TimeZonePanel
//
// FIX: The "please check your internet connection" toast was coming from
// apiService() because it is an internal wrapper that validates connectivity
// against your own backend before making requests. It is NOT designed to call
// third-party external URLs like https://api.timezonedb.com.
//
// Solution: Use the native browser `fetch` directly for the timezonedb call.
// apiService is still used for your own backend (devices/deviceDetials).
//
// No npm install needed — fetch is built into every modern browser.
// ─────────────────────────────────────────────────────────────────────────────

const TIMEZONEDB_URL =
	"https://api.timezonedb.com/v2.1/list-time-zone?key=U82VVOG7KO06&format=json";

const TimeZonePanel = ({ serial_no, device_Id, index, access }) => {
	const dispatch = useDispatch();

	// ── Pull current region + timezone from Redux ──────────────────────────────
	const settingsDetails = useSelector((state) => state.settings_state.settings_data[serial_no]);
	const currentRegion = settingsDetails?.region || "";
	const currentTimezone = settingsDetails?.timezone || "";

	// ── Raw timezone data (fetched lazily via fetch, not apiService) ───────────
	const [allZones, setAllZones] = useState([]);
	const [loadingZones, setLoadingZones] = useState(false);
	const hasFetched = useRef(false); // prevent duplicate fetches

	// ── Dropdown open state ────────────────────────────────────────────────────
	const [openDropdown, setOpenDropdown] = useState(null); // "region" | "timezone" | null

	// ── Search inputs ──────────────────────────────────────────────────────────
	const [regionSearch, setRegionSearch] = useState("");
	const [timezoneSearch, setTimezoneSearch] = useState("");

	// ── Local selected region (may differ from currentRegion before confirm) ───
	const [selectedRegion, setSelectedRegion] = useState(currentRegion);

	// ── Pending values awaiting confirmation ───────────────────────────────────
	const [pendingRegion, setPendingRegion] = useState(null);
	const [pendingZone, setPendingZone] = useState(null);

	// ── Confirm popup ──────────────────────────────────────────────────────────
	// confirmMode: "regionSingle" | "regionMulti" | "timezone"
	const [showConfirm, setShowConfirm] = useState(false);
	const [confirmMode, setConfirmMode] = useState(null);
	const [saving, setSaving] = useState(false);

	// ── Refs ───────────────────────────────────────────────────────────────────
	const regionRef = useRef(null);
	const timezoneRef = useRef(null);

	// Sync selectedRegion when Redux updates
	useEffect(() => {
		setSelectedRegion(currentRegion);
	}, [currentRegion]);

	// Close dropdowns on outside click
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

	// ─────────────────────────────────────────────────────────────────────────
	// fetchZones — uses native fetch() NOT apiService()
	//
	// WHY: apiService is your internal wrapper that runs a connectivity check
	// against your own server. When it sees an external URL like timezonedb.com
	// it fails that check and shows "please check your internet connection".
	//
	// Native fetch bypasses that check entirely and calls timezonedb directly.
	// No extra package needed — fetch is built into all modern browsers.
	//
	// Called lazily on first dropdown open (not on mount) to avoid any
	// unwanted network activity when navigating to the settings page.
	// ─────────────────────────────────────────────────────────────────────────
	const fetchZones = useCallback(async () => {
		// Guard: only fetch once per panel lifetime
		if (hasFetched.current) return;
		hasFetched.current = true;

		try {
			setLoadingZones(true);

			// Direct fetch to timezonedb — bypasses apiService connectivity check
			const res = await fetch(TIMEZONEDB_URL);

			if (!res.ok) {
				throw new Error(`timezonedb responded with status ${res.status}`);
			}

			const json = await res.json();

			if (json?.status === "OK") {
				setAllZones(json.zones || []);
			} else {
				console.error("timezonedb returned non-OK status:", json?.message);
			}
		} catch (err) {
			console.error("fetchZones failed:", err);
			// Allow retry on next dropdown open
			hasFetched.current = false;
			toastShow("Failed to load timezone list. Please try again.", "error");
		} finally {
			setLoadingZones(false);
		}
	}, []);

	// ── Derived lists ──────────────────────────────────────────────────────────

	// Unique country list — one entry per countryName
	const uniqueRegions = useMemo(() => {
		const map = new Map();
		allZones.forEach((z) => {
			if (!map.has(z.countryName)) map.set(z.countryName, z);
		});
		return Array.from(map.values());
	}, [allZones]);

	// Countries filtered by search
	const filteredRegions = useMemo(() => {
		if (!regionSearch.trim()) return uniqueRegions;
		const q = regionSearch.toLowerCase();
		return uniqueRegions.filter((z) => z.countryName?.toLowerCase().includes(q));
	}, [regionSearch, uniqueRegions]);

	// All timezones for selectedRegion
	const zonesForRegion = useMemo(
		() => allZones.filter((z) => z.countryName === selectedRegion),
		[allZones, selectedRegion],
	);

	// Timezones filtered by search
	const filteredZones = useMemo(() => {
		if (!timezoneSearch.trim()) return zonesForRegion;
		const q = timezoneSearch.toLowerCase();
		return zonesForRegion.filter(
			(z) => z.zoneName?.toLowerCase().includes(q) || getZoneLabel(z).toLowerCase().includes(q),
		);
	}, [timezoneSearch, zonesForRegion]);

	// ── Helpers ────────────────────────────────────────────────────────────────

	// Format offset seconds → "+05:30"
	const gmtSecondsToHHMM = (seconds) => {
		const sign = seconds >= 0 ? "+" : "-";
		const abs = Math.abs(seconds);
		const h = Math.floor(abs / 3600);
		const m = Math.floor((abs % 3600) / 60);
		return `${sign}${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
	};

	// "(UTC+05:30) Kolkata"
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

	// Permission guard
	const checkAccess = (fieldName) => {
		if (access != null && access !== "1") {
			toastShow(`You don't have permission to change the ${fieldName}.`, "error");
			return false;
		}
		return true;
	};

	// ── Trigger handlers ───────────────────────────────────────────────────────

	const handleRegionTriggerClick = async () => {
		if (!checkAccess("region")) return;
		if (openDropdown === "region") {
			closeAllDropdowns();
			return;
		}
		// Fetch lazily — only when user first opens the dropdown
		await fetchZones();
		setOpenDropdown("region");
		setRegionSearch("");
	};

	const handleTimezoneTriggerClick = async () => {
		if (!checkAccess("time zone")) return;
		if (openDropdown === "timezone") {
			closeAllDropdowns();
			return;
		}
		await fetchZones();
		setOpenDropdown("timezone");
		setTimezoneSearch("");
	};

	// ── Row click handlers ─────────────────────────────────────────────────────

	// User picks a country from the region dropdown
	const handleRegionRowClick = (zone) => {
		if (zone.countryName === currentRegion) {
			toastShow("You cannot select the same Region.", "error");
			return;
		}

		const countryZones = allZones.filter((z) => z.countryName === zone.countryName);

		setPendingRegion(zone);
		// If country has only one timezone, store it so handleConfirm can save immediately
		setPendingZone(countryZones.length === 1 ? countryZones[0] : null);
		setConfirmMode(countryZones.length === 1 ? "regionSingle" : "regionMulti");
		closeAllDropdowns();
		setShowConfirm(true);
	};

	// User picks a timezone from the timezone dropdown
	const handleTimezoneRowClick = (zone) => {
		if (zone.zoneName === currentTimezone) {
			toastShow("You cannot select the same timezone.", "error");
			return;
		}
		setPendingZone(zone);
		setConfirmMode("timezone");
		closeAllDropdowns();
		setShowConfirm(true);
	};

	// ── Confirm save (mirrors app's but2Func) ──────────────────────────────────
	const handleConfirm = async () => {
		try {
			setSaving(true);

			if (confirmMode === "regionMulti") {
				// Country has multiple timezones — update region locally and
				// open timezone dropdown so user can pick a specific zone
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

			// "regionSingle" or "timezone" — perform the full save
			const regionToSave =
				confirmMode === "regionSingle" ? pendingRegion.countryName : selectedRegion;
			const zoneToSave = pendingZone;

			// Step 1: Send time-sync to device (msg_id 17)
			await TimeSyncStatus({ offset: zoneToSave.gmtOffset, time_zone: 0, serial_no }, 1);

			// Step 2: Save to your own backend (apiService is correct here —
			// this is your internal API, not the timezonedb external API)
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
				// Step 3: Update Redux
				dispatch(
					updateDeviceSettings({
						serial_no,
						settings: {
							region: regionToSave,
							timezone: zoneToSave.zoneName,
						},
					}),
				);

				// Step 4: Update local device timezone store
				const existingTZ = getDeviceTimeZone();
				setDeviceTimeZone({
					installationEpoch: existingTZ?.installationEpoch,
					timezone: zoneToSave.zoneName,
				});

				// Step 5: Sync local display state
				setSelectedRegion(regionToSave);

				toastShow("Timezone updated successfully", "success");
			} else {
				toastShow("Failed to update timezone. Please try again.", "error");
			}
		} catch (err) {
			console.error("Timezone confirm failed:", err);
			toastShow("Failed to update timezone. Please try again.", "error");
		} finally {
			setSaving(false);
			setShowConfirm(false);
			setConfirmMode(null);
			setPendingRegion(null);
			setPendingZone(null);
		}
	};

	// User cancels the popup — discard pending selection
	const handleCancel = () => {
		setShowConfirm(false);
		setConfirmMode(null);
		setPendingRegion(null);
		setPendingZone(null);
	};

	// ── Display label for timezone trigger ────────────────────────────────────
	const savedZoneObj = allZones.find((z) => z.zoneName === currentTimezone);
	const savedZoneLabel = savedZoneObj
		? getZoneLabel(savedZoneObj)
		: currentTimezone || "Select Time Zone";

	// ── Render ─────────────────────────────────────────────────────────────────
	return (
		<div className="space-y-5">
			{/* Page header */}
			<div>
				<h2 className="text-2xl font-semibold text-[#1f1f1f]">Time Zone Configuration</h2>
				<p className="text-sm text-gray-500 mt-1">
					Configure the time zone to keep device operations and data timestamps accurate.
				</p>
			</div>

			{/* White card */}
			<div className="bg-white rounded-3xl p-6 space-y-8 shadow-sm border border-gray-100">
				{/* ── REGION DROPDOWN ─────────────────────────────────────────── */}
				<div ref={regionRef}>
					<h3 className="text-lg font-bold text-[#1a1a1a] mb-3">Region</h3>

					{/* Trigger */}
					<button
						onClick={handleRegionTriggerClick}
						className="w-full flex items-center justify-between bg-[#f2f2f2] rounded-xl px-4 py-3.5 text-sm hover:bg-[#ebebeb] transition-colors text-left"
					>
						<span className={!currentRegion ? "text-gray-400" : "text-[#444]"}>
							{currentRegion || "Select Region"}
						</span>
						<ChevronIcon open={openDropdown === "region"} />
					</button>

					{/* Dropdown panel */}
					{openDropdown === "region" && (
						<div className="mt-1 bg-[#f2f2f2] rounded-xl overflow-hidden shadow-sm">
							<div className="p-3 pb-0">
								<input
									autoFocus
									type="text"
									placeholder="Search by country ..."
									value={regionSearch}
									onChange={(e) => setRegionSearch(e.target.value)}
									className="w-full bg-[#e6e6e6] rounded-lg px-3 py-2.5 text-sm outline-none text-[#333] placeholder:text-gray-400"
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
											key={zone.zoneName}
											onClick={() => handleRegionRowClick(zone)}
											className={`w-full text-left px-4 py-3 text-sm transition-colors hover:bg-[#e8e8e8]
												${zone.countryName === currentRegion ? "text-[#c9a35f] font-medium" : "text-[#333]"}`}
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
					<h3 className="text-lg font-bold text-[#1a1a1a] mb-3">Time Zone</h3>

					{/* Trigger */}
					<button
						onClick={handleTimezoneTriggerClick}
						className="w-full flex items-center justify-between bg-[#f2f2f2] rounded-xl px-4 py-3.5 text-sm hover:bg-[#ebebeb] transition-colors text-left"
					>
						<span className={!currentTimezone ? "text-gray-400" : "text-[#444]"}>
							{savedZoneLabel}
						</span>
						<ChevronIcon open={openDropdown === "timezone"} />
					</button>

					{/* Dropdown panel */}
					{openDropdown === "timezone" && (
						<div className="mt-1 bg-[#f2f2f2] rounded-xl overflow-hidden shadow-sm">
							<div className="p-3 pb-0">
								<input
									autoFocus
									type="text"
									placeholder="Search by timezone ..."
									value={timezoneSearch}
									onChange={(e) => setTimezoneSearch(e.target.value)}
									className="w-full bg-[#e6e6e6] rounded-lg px-3 py-2.5 text-sm outline-none text-[#333] placeholder:text-gray-400"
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
											key={zone.zoneName}
											onClick={() => handleTimezoneRowClick(zone)}
											className={`w-full text-left px-4 py-3 text-sm transition-colors hover:bg-[#e8e8e8]
												${zone.zoneName === currentTimezone ? "text-[#c9a35f] font-medium" : "text-[#555]"}`}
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
					<div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm px-6 py-8 flex flex-col items-center gap-4">
						{/* Clock icon */}
						<div className="w-14 h-14 rounded-full bg-[#f7edd8] flex items-center justify-center">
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

						<h3 className="text-lg font-bold text-[#1f1f1f] text-center">
							Confirm Time Zone Change
						</h3>

						<p className="text-sm text-[#797979] text-center leading-relaxed">
							Changing the timezone will affect all scheduled activities and analytics. Make sure to
							select the correct timezone of your device to avoid incorrect data or missed schedules.
						</p>

						<div className="flex flex-col gap-3 w-full mt-1">
							<button
								onClick={handleConfirm}
								disabled={saving}
								className="w-full py-3 rounded-full bg-[#c9a35f] text-white text-sm font-semibold
									hover:opacity-90 transition disabled:opacity-50 disabled:cursor-not-allowed"
							>
								{saving ? "Saving…" : "Confirm"}
							</button>
							<button
								onClick={handleCancel}
								disabled={saving}
								className="w-full py-3 rounded-full border border-gray-300 text-sm font-medium
									text-[#444] hover:bg-gray-50 transition disabled:opacity-50"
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

// ── Shared sub-components ─────────────────────────────────────────────────────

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
