// import { useState, useEffect } from "react";
// import { useDispatch, useSelector } from "react-redux";
// import { updateDeviceSettings } from "@packages/shared";
// import { panel_energy_id } from "@packages/shared";
// import { sendSocketIOMessage } from "@packages/shared/src/commonService/messageTransfer/sendSocketIOMessage";
// import { toastShow } from "@packages/shared/src/commonService/toast";

// const EnergyMonitorPanel = ({
// 	serial_no,
// 	energyId = [],
// 	connectivity,
// 	access,
// 	setTransaction_info,
// 	setLoading: setParentLoading,
// }) => {
// 	const dispatch = useDispatch();

// 	// ── Redux ────────────────────────────────────────────────────────────────
// 	const settingsDetails = useSelector((state) => state.settings_state.settings_data[serial_no]);

// 	// ── Local State ──────────────────────────────────────────────────────────
// 	const [enabled, setEnabled] = useState(false);
// 	const [saving, setSaving] = useState(false);

// 	// ── Init from Redux ──────────────────────────────────────────────────────
// 	useEffect(() => {
// 		if (!settingsDetails) return;
// 		setEnabled(!!settingsDetails?.energy_monitor);
// 	}, [settingsDetails]);

// 	// ── Toggle Handler ───────────────────────────────────────────────────────
// 	const handleToggle = () => {
// 		if (access != null && access !== "1") {
// 			toastShow("You don't have permission to modify these settings.");
// 			return;
// 		}
// 		setEnabled((prev) => !prev);
// 	};

// 	// ── Save Handler ─────────────────────────────────────────────────────────
// 	const handleSave = async () => {
// 		if (!connectivity) {
// 			toastShow("Device lost connectivity. Please try again once the device is reconnected.");
// 			return;
// 		}

// 		if (access != null && access !== "1") {
// 			toastShow("You don't have permission to modify these settings.");
// 			return;
// 		}

// 		// Optimistic update
// 		const updatedData = {
// 			energy_monitor: Number(enabled),
// 		};

// 		dispatch(
// 			updateDeviceSettings({
// 				serial_no,
// 				settings: { ...updatedData },
// 			}),
// 		);

// 		try {
// 			setSaving(true);
// 			setParentLoading?.(true);

// 			const { frame, trancact, data } = await panel_energy_id(energyId, updatedData);

// 			setTransaction_info?.({
// 				transId: trancact,
// 				msg_id: 61,
// 				serial_no,
// 			});

// 			await sendSocketIOMessage(frame, serial_no, undefined, "", "", 61, trancact, data);

// 			toastShow("Energy monitoring setting saved");
// 		} catch (err) {
// 			console.error("EnergyMonitor save failed:", err);
// 			toastShow("Failed to save. Please try again.");

// 			// rollback
// 			if (settingsDetails) {
// 				dispatch(
// 					updateDeviceSettings({
// 						serial_no,
// 						settings: JSON.parse(JSON.stringify(settingsDetails)),
// 					}),
// 				);
// 			}
// 		} finally {
// 			setSaving(false);
// 			setParentLoading?.(false);
// 		}
// 	};

// 	const isSaveDisabled = saving;

// 	// ── UI ───────────────────────────────────────────────────────────────────
// 	return (
// 		<div className="space-y-6">
// 			{/* Header */}
// 			<div className="flex items-start justify-between">
// 				<div>
// 					<h2 className="text-2xl font-semibold text-[#1f1f1f]">Energy Monitor</h2>
// 					<p className="text-sm text-gray-500 mt-1">
// 						Set a Voltage Threshold to auto-disconnect and prevent low-voltage damage
// 					</p>
// 				</div>

// 				<button
// 					onClick={handleSave}
// 					disabled={isSaveDisabled}
// 					className={`px-6 py-2 rounded-full shadow-md transition ${
// 						isSaveDisabled
// 							? "bg-gray-300 text-gray-500 cursor-not-allowed"
// 							: "bg-[#c9a35f] text-white hover:opacity-90"
// 					}`}
// 				>
// 					{saving ? "Saving…" : "Save"}
// 				</button>
// 			</div>

// 			{/* Card */}
// 			<div className="bg-[#f6f6f6] rounded-3xl p-6 flex items-start justify-between gap-4">
// 				<div className="max-w-xl">
// 					<h3 className="text-lg font-semibold text-[#2b2b2b]">Enable Energy Monitoring</h3>

// 					<p className="text-sm text-gray-500 mt-2">
// 						When enabled, the device will automatically collect and store voltage, current, and power
// 						readings at regular intervals.
// 					</p>

// 					<p className="text-sm text-gray-500 mt-2">
// 						You can view these readings in real-time to monitor your electrical system’s performance.
// 					</p>
// 				</div>

// 				{/* Toggle */}
// 				<button
// 					onClick={handleToggle}
// 					aria-pressed={enabled}
// 					className={`shrink-0 w-12 h-6 flex items-center rounded-full p-1 transition ${
// 						enabled ? "bg-[#c9a35f]" : "bg-gray-300"
// 					}`}
// 				>
// 					<div
// 						className={`bg-white w-4 h-4 rounded-full shadow-md transform transition ${
// 							enabled ? "translate-x-6" : "translate-x-0"
// 						}`}
// 					/>
// 				</button>
// 			</div>
// 		</div>
// 	);
// };

// export default EnergyMonitorPanel;

import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
	getAllSwitchDetails_Temp,
	saveConsole,
	setSwitchesDetails_Temp,
	updateDeviceSettings,
} from "@packages/shared";
import { apiService } from "@packages/shared";
// import { getAllSwitchDetails_Temp, setSwitchesDetails_Temp } from "@packages/shared"; // adjust path
// import { socketEmit_Events } from "@packages/shared"; // adjust path
import { toastShow } from "@packages/shared/src/commonService/toast";

import { PRODUCT_TYPE } from "@packages/shared/src/commonService/commonConfiguration/commonConstants";
import { socketEmit_Events } from "../../../InstantSocket/InstantSocketIntialize";

// ─────────────────────────────────────────────────────────────────────────────
// EnergyMonitorPanel
//
// Desktop equivalent of the "Energy Monitor" branch in SettingConfiguration.js
//
// Save flow (mirrors app exactly — no device frame/socket message needed):
//   1. User toggles the switch
//   2. User clicks Save
//   3. apiService({ url: "devices/updatePeriodicFlag", data: { periodic_on_off, serial_no } })
//   4. On 200 response:
//        ├─ setSwitchesDetails_Temp(...)          – update in-memory switch store
//        ├─ dispatch(updateDeviceSettings(...))   – update Redux
//        ├─ toastShow("Energy Monitor setting updated successfully!")
//        └─ socketEmit_Events({ product_type, serial_no, toggle_sts }, "4")
//
// The Redux field is `periodic_on_off` (NOT `energy_monitor`) — same key
// used in SettingConfiguration.js and panelSettingsUpdate in messageDistributor.
//
// When the page loads, `periodic_on_off` is read from Redux settingsDetails
// and used to seed the local toggle state — so the last saved value is always
// shown on re-entry.
//
// Props:
//   serial_no        : string       – device serial number
//   access           : string|null  – null = owner, "1" = shared-write, else read-only
//   setLoading       : fn(bool)     – parent loading overlay setter (optional)
// ─────────────────────────────────────────────────────────────────────────────
const EnergyMonitorPanel = ({
	serial_no,
	connectivity,
	access,
	setLoading: setParentLoading,
}) => {
	const dispatch = useDispatch();

	// ── Pull current periodic_on_off from Redux ────────────────────────────────
	// This is the source of truth for the toggle's initial state on page load.
	// The field name matches what SettingConfiguration.js reads:
	//   const [energyMonitorToggle, setEnergyMonitorToggle] = useState(
	//     settingsDetails?.periodic_on_off,
	//   );
	const settingsDetails = useSelector((state) => state.settings_state.settings_data[serial_no]);

	// ── Local toggle state ─────────────────────────────────────────────────────
	// Mirrors: const [energyMonitorToggle, setEnergyMonitorToggle] = useState(...)
	const [energyMonitorToggle, setEnergyMonitorToggle] = useState(
		settingsDetails?.periodic_on_off ?? false,
	);
	const [saving, setSaving] = useState(false);

	// ── Seed toggle from Redux when settingsDetails becomes available ──────────
	// This handles the case where settingsDetails loads after the component mounts
	// (e.g. on page refresh after Redux reconstruction)
	useEffect(() => {
		if (settingsDetails?.periodic_on_off !== undefined) {
			setEnergyMonitorToggle(settingsDetails.periodic_on_off);
		}
	}, [settingsDetails?.periodic_on_off]);

	// ── Toggle click handler ───────────────────────────────────────────────────
	// Mirrors: onToggle in renderEnergyMonitorContent in SettingConfiguration.js
	//   if (access == null || access == "1") { setEnergyMonitorToggle(val); }
	//   else { toastShow("You don't have permission...") }
	const handleToggle = () => {
		if (access != null && access !== "1") {
			toastShow("You don't have permission to modify these settings.");
			return;
		}
		setEnergyMonitorToggle((prev) => !prev);
	};

	// ── Save handler ───────────────────────────────────────────────────────────
	// Mirrors: the voltageType === "Energy Monitor" branch in handleSave()
	// inside SettingConfiguration.js, line by line
	const handleSave = async () => {
		if (!connectivity) {
			toastShow("Device lost connectivity. Please try again once the device is reconnected.");
			return;
		}

		// Permission guard — same condition as app
		if (access != null && access !== "1") {
			toastShow("You don't have permission to modify these settings.");
			return;
		}

		try {
			setSaving(true);
			setParentLoading?.(true);

			// Step 1: Call server API to persist the toggle value
			// Same payload as app:
			//   let payload = {
			//     url: "devices/updatePeriodicFlag",
			//     data: { periodic_on_off: energyMonitorToggle, serial_no: serial_no },
			//   };
			const response = await apiService({
				url: "devices/updatePeriodicFlag",
				data: {
					periodic_on_off: energyMonitorToggle,
					serial_no: serial_no,
				},
			});

			if (response?.status === 200) {
				const deviceDetails_editedData = {
					periodic_on_off: energyMonitorToggle,
				};

				try {
					// Step 2: Update in-memory switch store (same as app)
					// let Switchdata = JSON.parse(JSON.stringify(getAllSwitchDetails_Temp()));
					// if (!Switchdata[serial_no]) { Switchdata[serial_no] = {}; }
					// Switchdata[serial_no].periodic_on_off = energyMonitorToggle;
					// setSwitchesDetails_Temp(Switchdata);
					const Switchdata = JSON.parse(JSON.stringify(getAllSwitchDetails_Temp()));
					if (!Switchdata[serial_no]) {
						Switchdata[serial_no] = {};
					}
					Switchdata[serial_no].periodic_on_off = energyMonitorToggle;
					setSwitchesDetails_Temp(Switchdata);

					// Step 3: Update Redux store — all components now see the new value
					// Same dispatch as app:
					//   dispatch(updateDeviceSettings({ serial_no, settings: { periodic_on_off } }))
					dispatch(
						updateDeviceSettings({
							serial_no,
							settings: { ...deviceDetails_editedData },
						}),
					);

					// Step 4: Show success toast (same string as app)
					toastShow("Energy Monitor setting updated successfully!");

					// Step 5: Emit socket event (same as app)
					// socketEmit_Events(
					//   { product_type: PRODUCT_TYPE, serial_no, toggle_sts: energyMonitorToggle },
					//   "4",
					// );
					socketEmit_Events(
						{
							product_type: PRODUCT_TYPE,
							serial_no: serial_no,
							toggle_sts: energyMonitorToggle,
						},
						"4",
					);
				} catch (err) {
					// Same catch block as app
					saveConsole("error", "Energy Monitor Setting Update", err);
				}
			} else {
				toastShow("Failed to update Energy Monitor setting. Please try again.");
			}
		} catch (err) {
			console.error("EnergyMonitor save failed:", err);
			toastShow("Failed to save. Please try again.");
		} finally {
			setSaving(false);
			setParentLoading?.(false);
		}
	};

	// Save button is disabled only while the save is in flight
	const isSaveDisabled = saving;

	// ── Render ─────────────────────────────────────────────────────────────────
	return (
		<div className="space-y-6">
			{/* Header + Save button */}
			<div className="flex items-start justify-between">
				<div>
					<h2 className="text-2xl font-semibold text-[#1f1f1f]">Energy Monitor</h2>
					<p className="text-sm text-gray-500 mt-1">
						Enable periodic collection of voltage, current, and power readings.
					</p>
				</div>

				<button
					onClick={handleSave}
					disabled={isSaveDisabled}
					className={`px-6 py-2 rounded-full shadow-md transition ${
						isSaveDisabled
							? "bg-gray-300 text-gray-500 cursor-not-allowed"
							: "bg-[#c9a35f] text-white hover:opacity-90"
					}`}
				>
					{saving ? "Saving…" : "Save"}
				</button>
			</div>

			{/* Toggle card — mirrors renderEnergyMonitorContent() in SettingConfiguration.js */}
			<div className="bg-[#f6f6f6] rounded-3xl p-6 flex items-start justify-between gap-4">
				<div className="max-w-xl">
					<h3 className="text-lg font-semibold text-[#2b2b2b]">Enable energy monitoring</h3>

					{/* Same description text as app's renderEnergyMonitorContent */}
					<p className="text-sm text-gray-500 mt-2">
						When enabled, the device will automatically collect and update voltage, current, and
						power readings at regular intervals. You can view these readings in real-time to monitor
						your electrical system's performance.
					</p>

					{/* Same note text as app — shown when node_type != 1
					    On web we always show it since we may not always know node_type */}
					<p className="text-sm text-gray-500 mt-3">
						<span className="font-medium">Note:</span> The readings provide approximate insights with
						~50% accuracy.
					</p>
				</div>

				{/* Toggle switch — same visual style as HighVoltage/LowVoltage panels */}
				<button
					onClick={handleToggle}
					aria-pressed={energyMonitorToggle}
					className={`shrink-0 w-12 h-6 flex items-center rounded-full p-1 transition-colors duration-200 ${
						energyMonitorToggle ? "bg-[#c9a35f]" : "bg-gray-300"
					}`}
				>
					<div
						className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
							energyMonitorToggle ? "translate-x-6" : "translate-x-0"
						}`}
					/>
				</button>
			</div>
		</div>
	);
};

export default EnergyMonitorPanel;
