import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
// import { updateDeviceSettings } from "../redux/slices/settingsSlice"; // adjust path
// import { apiService } from "../utils/apiService"; // adjust path
// import { TimeSyncStatus } from "../utils/listeners"; // adjust path
// import { getDeviceTimeZone, setDeviceTimeZone, getAllDeviceList } from "../utils/deviceUtils"; // adjust path
// import { toastShow } from "../utils/toast"; // adjust path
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
// Desktop equivalent of:
//   TimeZoneDropdown.js  – two clickable rows (Region + Time Zone)
//   RegionList.js        – searchable country list
//   TimezoneList.js      – searchable timezone list for the selected region
//   TimeZonePopUp.js     – confirm dialog before saving
//
// Save flow (mirrors app exactly):
//   1. User clicks Region trigger  → region dropdown opens (searchable)
//   2. User clicks a country row
//        └── confirmation popup shows (same as app)
//        └── On Confirm:
//              single timezone?  → save immediately
//              multiple zones?   → close popup, auto-open timezone dropdown
//   3. User clicks Timezone trigger → timezone dropdown opens (searchable)
//   4. User clicks a timezone row   → confirmation popup shows
//   5. User confirms                → full save flow:
//        ├─ TimeSyncStatus(data, 1)             – sends msg_id 17 to device
//        ├─ apiService("devices/deviceDetials") – server save
//        ├─ dispatch(updateDeviceSettings(...)) – Redux update
//        └─ setDeviceTimeZone(...)              – local TZ store
//
// NO API call on mount — fixes the "check your internet connection" toast that
// was appearing when navigating to the page. Data is fetched only when the
// user first opens a dropdown.
//
// Props:
//   serial_no : string       – device serial number
//   device_Id : string       – device DB id (not used here but kept for symmetry)
//   index     : number       – index in associative_devices list
//   access    : string|null  – null = owner, "1" = shared-write, else read-only
// ─────────────────────────────────────────────────────────────────────────────
const TimeZonePanel = ({ serial_no, device_Id, index, access }) => {
	const dispatch = useDispatch();

	// ── Pull current region + timezone from Redux ──────────────────────────────
	const settingsDetails = useSelector((state) => state.settings_state.settings_data[serial_no]);
	const currentRegion = settingsDetails?.region || "";
	const currentTimezone = settingsDetails?.timezone || "";

	// ── Raw timezone data (fetched lazily on first dropdown open) ─────────────
	// Lazy fetch avoids the "check internet connection" toast on page load
	// because apiService is not called until the user explicitly opens a dropdown
	const [allZones, setAllZones] = useState([]);
	const [loadingZones, setLoadingZones] = useState(false);
	const hasFetched = useRef(false); // prevent duplicate fetches

	// ── Dropdown open state: "region" | "timezone" | null ─────────────────────
	const [openDropdown, setOpenDropdown] = useState(null);

	// ── Search text inside each open dropdown ──────────────────────────────────
	const [regionSearch, setRegionSearch] = useState("");
	const [timezoneSearch, setTimezoneSearch] = useState("");

	// ── The region the user has selected locally (may not yet be saved) ────────
	// Initialised from Redux; updated when user picks a region and confirms
	const [selectedRegion, setSelectedRegion] = useState(currentRegion);

	// ── Pending values awaiting confirmation in the popup ─────────────────────
	// pendingRegion: the country the user clicked (not yet confirmed)
	// pendingZone  : the full zone object the user clicked (not yet confirmed)
	const [pendingRegion, setPendingRegion] = useState(null);
	const [pendingZone, setPendingZone] = useState(null);

	// ── Confirmation popup state ───────────────────────────────────────────────
	// confirmMode: "regionSingle"  – region with single timezone selected
	//              "timezone"      – timezone row selected
	const [showConfirm, setShowConfirm] = useState(false);
	const [confirmMode, setConfirmMode] = useState(null);
	const [saving, setSaving] = useState(false);

	// ── Refs for click-outside-to-close behaviour ──────────────────────────────
	const regionRef = useRef(null);
	const timezoneRef = useRef(null);

	// Keep selectedRegion in sync when Redux data updates (e.g. after save)
	useEffect(() => {
		setSelectedRegion(currentRegion);
	}, [currentRegion]);

	// Close open dropdown when user clicks outside both dropdown containers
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
	// fetchZones – called lazily when user first opens a dropdown
	// Same API payload as RegionList.js / TimezoneList.js
	// NOT called on mount to avoid the unwanted connectivity toast
	// ─────────────────────────────────────────────────────────────────────────
	const fetchZones = useCallback(async () => {
		if (hasFetched.current) return; // already fetched, skip
		hasFetched.current = true;
		try {
			setLoadingZones(true);
			const payload = {
				baseUrl: "https://api.timezonedb.com",
				url: "/v2.1/list-time-zone?key=U82VVOG7KO06&format=json",
				method: "get",
			};
			const response = await apiService(payload);
			if (response?.data?.status === "OK") {
				setAllZones(response.data.zones || []);
			}
		} catch (err) {
			console.error("fetchZones failed:", err);
			hasFetched.current = false; // allow retry on next open
		} finally {
			setLoadingZones(false);
		}
	}, []);

	// ─────────────────────────────────────────────────────────────────────────
	// Derived lists
	// ─────────────────────────────────────────────────────────────────────────

	// Unique country list — one row per countryName
	// Mirrors: new Map(zones.map(item => [item.countryName, item])).values()
	const uniqueRegions = useMemo(() => {
		const map = new Map();
		allZones.forEach((z) => {
			if (!map.has(z.countryName)) map.set(z.countryName, z);
		});
		return Array.from(map.values());
	}, [allZones]);

	// Countries filtered by the region search input
	const filteredRegions = useMemo(() => {
		if (!regionSearch.trim()) return uniqueRegions;
		const q = regionSearch.toLowerCase();
		return uniqueRegions.filter((z) => z.countryName?.toLowerCase().includes(q));
	}, [regionSearch, uniqueRegions]);

	// All timezones for the confirmed selectedRegion
	const zonesForRegion = useMemo(
		() => allZones.filter((z) => z.countryName === selectedRegion),
		[allZones, selectedRegion],
	);

	// Timezones filtered by the timezone search input
	const filteredZones = useMemo(() => {
		if (!timezoneSearch.trim()) return zonesForRegion;
		const q = timezoneSearch.toLowerCase();
		return zonesForRegion.filter(
			(z) => z.zoneName?.toLowerCase().includes(q) || getZoneLabel(z).toLowerCase().includes(q),
		);
	}, [timezoneSearch, zonesForRegion]);

	// ─────────────────────────────────────────────────────────────────────────
	// Helpers
	// ─────────────────────────────────────────────────────────────────────────

	// Format offset seconds → "+05:30" string
	const gmtSecondsToHHMM = (seconds) => {
		const sign = seconds >= 0 ? "+" : "-";
		const abs = Math.abs(seconds);
		const h = Math.floor(abs / 3600);
		const m = Math.floor((abs % 3600) / 60);
		return `${sign}${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
	};

	// Build display label for a zone object: "(UTC+05:30) Kolkata"
	const getZoneLabel = (zone) => {
		const parts = (zone.zoneName || "").split("/");
		const name = parts[parts.length - 1].replace(/_/g, " ");
		return `(UTC${gmtSecondsToHHMM(zone.gmtOffset)}) ${name}`;
	};

	// Close all dropdowns and clear search
	const closeAllDropdowns = () => {
		setOpenDropdown(null);
		setRegionSearch("");
		setTimezoneSearch("");
	};

	// Permission check — same condition as app
	const checkAccess = (fieldName) => {
		if (access != null && access !== "1") {
			toastShow(`You don't have permission to change the ${fieldName}.`);
			return false;
		}
		return true;
	};

	// ─────────────────────────────────────────────────────────────────────────
	// Handlers
	// ─────────────────────────────────────────────────────────────────────────

	// Toggle Region dropdown open/close
	const handleRegionTriggerClick = async () => {
		if (!checkAccess("region")) return;
		if (openDropdown === "region") {
			closeAllDropdowns();
			return;
		}
		// Fetch zones lazily on first open
		await fetchZones();
		setOpenDropdown("region");
		setRegionSearch("");
	};

	// Toggle Timezone dropdown open/close
	const handleTimezoneTriggerClick = async () => {
		if (!checkAccess("time zone")) return;
		if (openDropdown === "timezone") {
			closeAllDropdowns();
			return;
		}
		// Fetch zones lazily on first open
		await fetchZones();
		setOpenDropdown("timezone");
		setTimezoneSearch("");
	};

	// User clicks a country row in the region list
	// Mirrors: onPress of each FlatList item in RegionList.js
	const handleRegionRowClick = (zone) => {
		if (zone.countryName === currentRegion) {
			toastShow("You cannot select the same Region.");
			return;
		}

		const countryZones = allZones.filter((z) => z.countryName === zone.countryName);

		// Store pending values and show confirm popup
		// App shows confirm popup for BOTH single and multi-timezone countries
		// (single → confirm → save; multi → confirm → open timezone dropdown)
		setPendingRegion(zone);
		setPendingZone(countryZones.length === 1 ? countryZones[0] : null);
		setConfirmMode(countryZones.length === 1 ? "regionSingle" : "regionMulti");
		closeAllDropdowns();
		setShowConfirm(true);
	};

	// User clicks a timezone row in the timezone list
	// Mirrors: onPress of each FlatList item in TimezoneList.js
	const handleTimezoneRowClick = (zone) => {
		if (zone.zoneName === currentTimezone) {
			toastShow("You cannot select the same timezone.");
			return;
		}
		setPendingZone(zone);
		setConfirmMode("timezone");
		closeAllDropdowns();
		setShowConfirm(true);
	};

	// User clicks "Confirm" in the popup
	// Mirrors: but2Func in RegionList.js and TimezoneList.js
	const handleConfirm = async () => {
		try {
			setSaving(true);

			if (confirmMode === "regionMulti") {
				// Country with multiple timezones — just update selectedRegion locally,
				// then open the timezone dropdown for the user to pick a zone.
				// The actual device save happens only after a timezone is selected.
				setSelectedRegion(pendingRegion.countryName);
				setShowConfirm(false);
				setConfirmMode(null);
				setPendingRegion(null);
				// Auto-open timezone dropdown (mirrors app navigating to TimeZoneList)
				setTimeout(() => {
					setOpenDropdown("timezone");
					setTimezoneSearch("");
				}, 100);
				return;
			}

			// For "regionSingle" and "timezone" — perform the full save
			const regionToSave =
				confirmMode === "regionSingle" ? pendingRegion.countryName : selectedRegion;
			const zoneToSave = pendingZone;

			// Step 1: Send time-sync message to device (msg_id 17)
			// forceSet = 1 → use the gmtOffset directly, skip stored timezone lookup
			await TimeSyncStatus({ offset: zoneToSave.gmtOffset, time_zone: 0, serial_no }, 1);

			// Step 2: Save to server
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
				// Step 3: Update Redux — all components now see the new values
				dispatch(
					updateDeviceSettings({
						serial_no,
						settings: {
							region: regionToSave,
							timezone: zoneToSave.zoneName,
						},
					}),
				);

				// Step 4: Update local device timezone store (used on reconnect)
				const existingTZ = getDeviceTimeZone();
				setDeviceTimeZone({
					installationEpoch: existingTZ?.installationEpoch,
					timezone: zoneToSave.zoneName,
				});

				// Step 5: Update local selectedRegion to match saved value
				setSelectedRegion(regionToSave);

				toastShow("Timezone updated successfully");
			} else {
				toastShow("Failed to update timezone. Please try again.");
			}
		} catch (err) {
			console.error("Timezone confirm failed:", err);
			toastShow("Failed to update timezone. Please try again.");
		} finally {
			setSaving(false);
			setShowConfirm(false);
			setConfirmMode(null);
			setPendingRegion(null);
			setPendingZone(null);
		}
	};

	// User clicks "Cancel" — discard pending selection
	const handleCancel = () => {
		setShowConfirm(false);
		setConfirmMode(null);
		setPendingRegion(null);
		setPendingZone(null);
	};

	// ── Display values for the trigger buttons ─────────────────────────────────
	// Show the saved values (currentRegion / currentTimezone) in the trigger rows
	const savedZoneObj = allZones.find((z) => z.zoneName === currentTimezone);
	const savedZoneLabel = savedZoneObj
		? getZoneLabel(savedZoneObj)
		: currentTimezone || "Select Time Zone";

	// ── Render ─────────────────────────────────────────────────────────────────
	return (
		<div className="space-y-5">
			{/* Page header */}
			<div className="flex items-start justify-between">
				<div>
					<h2 className="text-2xl font-semibold text-[#1f1f1f]">Time Zone Configuration</h2>
					<p className="text-sm text-gray-500 mt-1">
						Configure the time zone to keep device operations and data timestamps accurate.
					</p>
				</div>
				{/* No Save button — saves happen on popup Confirm, same as app */}
			</div>

			{/* ── White card containing both dropdowns ────────────────────────── */}
			<div className="bg-white rounded-3xl p-6 space-y-8 shadow-sm border border-gray-100">
				{/* ────────────────────────────────────────────────────────────────
				    REGION DROPDOWN
				    Trigger → searchable country list expands below
				    ─────────────────────────────────────────────────────────────── */}
				<div ref={regionRef}>
					<h3 className="text-lg font-bold text-[#1a1a1a] mb-3">Region</h3>

					{/* Trigger row — shows saved region; chevron flips when open */}
					<button
						onClick={handleRegionTriggerClick}
						className="w-full flex items-center justify-between bg-[#f2f2f2] rounded-xl px-4 py-3.5 text-sm hover:bg-[#ebebeb] transition-colors text-left"
					>
						<span className={!currentRegion ? "text-gray-400" : "text-[#444]"}>
							{currentRegion || "Select Region"}
						</span>
						<ChevronIcon open={openDropdown === "region"} />
					</button>

					{/* Region dropdown panel */}
					{openDropdown === "region" && (
						<div className="mt-1 bg-[#f2f2f2] rounded-xl overflow-hidden shadow-sm">
							{/* Search input */}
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

							{/* Country list */}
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

				{/* ────────────────────────────────────────────────────────────────
				    TIMEZONE DROPDOWN
				    Trigger → searchable timezone list expands below
				    Always shown (user can click timezone directly if region is
				    already saved), mirroring the app's TimeZoneDropdown that shows
				    both rows as long as a region is stored on the device
				    ─────────────────────────────────────────────────────────────── */}
				<div ref={timezoneRef}>
					<h3 className="text-lg font-bold text-[#1a1a1a] mb-3">Time Zone</h3>

					{/* Trigger row — shows saved timezone */}
					<button
						onClick={handleTimezoneTriggerClick}
						className="w-full flex items-center justify-between bg-[#f2f2f2] rounded-xl px-4 py-3.5 text-sm hover:bg-[#ebebeb] transition-colors text-left"
					>
						<span className={!currentTimezone ? "text-gray-400" : "text-[#444]"}>
							{savedZoneLabel}
						</span>
						<ChevronIcon open={openDropdown === "timezone"} />
					</button>

					{/* Timezone dropdown panel */}
					{openDropdown === "timezone" && (
						<div className="mt-1 bg-[#f2f2f2] rounded-xl overflow-hidden shadow-sm">
							{/* Search input */}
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

							{/* Timezone list */}
							<div className="max-h-56 overflow-y-auto mt-2">
								{loadingZones ? (
									<div className="flex justify-center py-6">
										<Spinner size={22} />
									</div>
								) : filteredZones.length === 0 && !selectedRegion ? (
									/* No region selected yet — prompt the user */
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

			{/* ────────────────────────────────────────────────────────────────────
			    CONFIRM POPUP
			    Exact replica of TimeZonePopUp.js
			    Appears after user selects a region row OR a timezone row
			    ─────────────────────────────────────────────────────────────────── */}
			{showConfirm && (
				<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
					<div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm px-6 py-8 flex flex-col items-center gap-4">
						{/* Clock icon in gold circle — matches screenshot */}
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

						{/* Title — same as TimeZonePopUp.js */}
						<h3 className="text-lg font-bold text-[#1f1f1f] text-center">
							Confirm Time Zone Change
						</h3>

						{/* Subtitle — same text as TimeZonePopUp.js */}
						<p className="text-sm text-[#797979] text-center leading-relaxed">
							Changing the timezone will affect all scheduled activities and analytics. Make sure to
							select the correct timezone of your device to avoid incorrect data or missed schedules.
						</p>

						{/* Buttons — Confirm (gold) on top, Cancel (outline) below
						    Matches the button order in the screenshot */}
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

// ── Small reusable components ─────────────────────────────────────────────────

/** Chevron SVG that rotates 180° when the dropdown is open */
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

/** Animated spinner used while timezone list is loading */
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
