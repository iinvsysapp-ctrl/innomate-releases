// import { useState, useEffect } from "react";
// import { useDispatch, useSelector } from "react-redux";
// import {
// 	getAllSwitchDetails_Temp,
// 	saveConsole,
// 	setSwitchesDetails_Temp,
// 	updateDeviceSettings,
// } from "@packages/shared";
// import { apiService } from "@packages/shared";
// import { toastShow } from "@packages/shared/src/commonService/toast";
// import { PRODUCT_TYPE } from "@packages/shared/src/commonService/commonConfiguration/commonConstants";
// import { socketEmit_Events } from "../../../InstantSocket/InstantSocketIntialize";

// const EnergyMonitorPanel = ({
// 	serial_no,
// 	connectivity,
// 	access,
// 	setLoading: setParentLoading,
// }) => {
// 	const dispatch = useDispatch();

// 	const settingsDetails = useSelector((state) => state.settings_state.settings_data[serial_no]);

// 	const [energyMonitorToggle, setEnergyMonitorToggle] = useState(
// 		settingsDetails?.periodic_on_off ?? false,
// 	);
// 	const [saving, setSaving] = useState(false);

// 	useEffect(() => {
// 		console.log("useEffect settingsDetails:", settingsDetails);
// 		if (settingsDetails?.periodic_on_off !== undefined) {
// 			console.log("Setting initial toggle:", settingsDetails.periodic_on_off);
// 			setEnergyMonitorToggle(settingsDetails.periodic_on_off);
// 		}
// 	}, [settingsDetails?.periodic_on_off]);

// 	const handleToggle = () => {
// 		console.log("handleToggle clicked", { access, energyMonitorToggle });

// 		if (access != null && access !== "1") {
// 			console.log("No permission to toggle");
// 			toastShow("You don't have permission to modify these settings.", "error");
// 			return;
// 		}

// 		setEnergyMonitorToggle((prev) => {
// 			console.log("Toggle new value:", !prev);
// 			return !prev;
// 		});
// 	};

// 	const handleSave = async () => {
// 		console.log("handleSave triggered");

// 		if (!connectivity) {
// 			console.log("No connectivity");
// 			toastShow(
// 				"Device lost connectivity. Please try again once the device is reconnected.",
// 				"error",
// 			);
// 			return;
// 		}

// 		if (access != null && access !== "1") {
// 			console.log("No permission to save");
// 			toastShow("You don't have permission to modify these settings.", "error");
// 			return;
// 		}

// 		try {
// 			setSaving(true);
// 			// setParentLoading?.(true);

// 			console.log("Calling API with:", {
// 				periodic_on_off: energyMonitorToggle,
// 				serial_no,
// 			});

// 			const response = await apiService({
// 				url: "devices/updatePeriodicFlag",
// 				data: {
// 					periodic_on_off: energyMonitorToggle,
// 					serial_no: serial_no,
// 				},
// 			});

// 			console.log("API response:", response);

// 			if (response?.status === 200) {
// 				const deviceDetails_editedData = {
// 					periodic_on_off: energyMonitorToggle,
// 				};

// 				try {
// 					const Switchdata = JSON.parse(JSON.stringify(getAllSwitchDetails_Temp()));
// 					console.log("Switchdata before update:", Switchdata);

// 					if (!Switchdata[serial_no]) {
// 						Switchdata[serial_no] = {};
// 					}

// 					Switchdata[serial_no].periodic_on_off = energyMonitorToggle;

// 					console.log("Switchdata after update:", Switchdata);

// 					setSwitchesDetails_Temp(Switchdata);

// 					dispatch(
// 						updateDeviceSettings({
// 							serial_no,
// 							settings: { ...deviceDetails_editedData },
// 						}),
// 					);

// 					console.log("Redux updated:", deviceDetails_editedData);

// 					toastShow("Energy Monitor setting updated successfully!", "success");

// 					socketEmit_Events(
// 						{
// 							product_type: PRODUCT_TYPE,
// 							serial_no: serial_no,
// 							toggle_sts: energyMonitorToggle,
// 						},
// 						"4",
// 					);

// 					console.log("Socket event emitted:", {
// 						product_type: PRODUCT_TYPE,
// 						serial_no,
// 						toggle_sts: energyMonitorToggle,
// 					});
// 				} catch (err) {
// 					console.error("Inner error:", err);
// 					saveConsole("error", "Energy Monitor Setting Update", err);
// 				}
// 			} else {
// 				console.log("API failed with response:", response);
// 				toastShow("Failed to update Energy Monitor setting. Please try again.", "error");
// 			}
// 		} catch (err) {
// 			console.error("EnergyMonitor save failed:", err);
// 			toastShow("Failed to save. Please try again.", "error");
// 		} finally {
// 			setSaving(false);
// 			// setParentLoading?.(false);
// 			console.log("handleSave completed");
// 		}
// 	};

// 	const isSaveDisabled = saving;

// 	return (
// 		<div className="space-y-6">
// 			<div className="flex items-start justify-between">
// 				<div>
// 					<h2 className="text-2xl font-semibold text-[#1f1f1f]">Energy Monitor</h2>
// 					<p className="text-sm text-gray-500 mt-1">
// 						Enable periodic collection of voltage, current, and power readings.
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

// 			<div className="bg-[#f6f6f6] rounded-3xl p-6 flex items-start justify-between gap-4">
// 				<div className="max-w-xl">
// 					<h3 className="text-lg font-semibold text-[#2b2b2b]">Enable energy monitoring</h3>

// 					<p className="text-sm text-gray-500 mt-2">
// 						When enabled, the device will automatically collect and update voltage, current, and
// 						power readings at regular intervals. You can view these readings in real-time to monitor
// 						your electrical system's performance.
// 					</p>

// 					<p className="text-sm text-gray-500 mt-3">
// 						<span className="font-medium">Note:</span> The readings provide approximate insights with
// 						~50% accuracy.
// 					</p>
// 				</div>

// 				<button
// 					onClick={handleToggle}
// 					aria-pressed={energyMonitorToggle}
// 					className={`shrink-0 w-12 h-6 flex items-center rounded-full p-1 transition-colors duration-200 ${
// 						energyMonitorToggle ? "bg-[#c9a35f]" : "bg-gray-300"
// 					}`}
// 				>
// 					<div
// 						className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
// 							energyMonitorToggle ? "translate-x-6" : "translate-x-0"
// 						}`}
// 					/>
// 				</button>
// 			</div>
// 		</div>
// 	);
// };

// export default EnergyMonitorPanel;

import { useState, useEffect, useRef, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
	getAllSwitchDetails_Temp,
	saveConsole,
	setSwitchesDetails_Temp,
	updateDeviceSettings,
} from "@packages/shared";
import { apiService } from "@packages/shared";
import { toastShow } from "@packages/shared/src/commonService/toast";
import { PRODUCT_TYPE } from "@packages/shared/src/commonService/commonConfiguration/commonConstants";
import { socketEmit_Events } from "../../../InstantSocket/InstantSocketIntialize";

const EnergyMonitorPanel = ({
	serial_no,
	connectivity,
	access,
	setLoading: setParentLoading,
}) => {
	const dispatch = useDispatch();

	const settingsDetails = useSelector((state) => state.settings_state.settings_data[serial_no]);

	const [energyMonitorToggle, setEnergyMonitorToggle] = useState(
		settingsDetails?.periodic_on_off ?? false,
	);
	const [saving, setSaving] = useState(false);

	// Prevents multiple identical toasts when user rapidly clicks save or toggle.
	const lastToastRef = useRef({ message: null, ts: 0 });

	const showToast = useCallback((message, type = "error") => {
		const now = Date.now();
		if (lastToastRef.current.message === message && now - lastToastRef.current.ts < 1500) {
			return;
		}
		lastToastRef.current = { message, ts: now };
		toastShow(message, type);
	}, []);

	// Tracks whether a toast has already been shown in the current save attempt,
	// so the catch block never fires a second one on top of it.
	const toastShownRef = useRef(false);

	useEffect(() => {
		if (settingsDetails?.periodic_on_off !== undefined) {
			setEnergyMonitorToggle(settingsDetails.periodic_on_off);
		}
	}, [settingsDetails?.periodic_on_off]);

	const handleToggle = () => {
		if (access != null && access !== "1") {
			showToast("You don't have permission to modify these settings.", "error");
			return;
		}
		setEnergyMonitorToggle((prev) => !prev);
	};

	const handleSave = async () => {
		// Reset the guard at the start of every save attempt
		toastShownRef.current = false;

		if (!connectivity) {
			// Only show the connectivity toast when ENABLING.
			// When disabling, silently skip — no toast needed.
			if (energyMonitorToggle) {
				showToast(
					"Device lost connectivity. Please try again once the device is reconnected.",
					"error",
				);
			}
			toastShownRef.current = true;
			return;
		}

		if (access != null && access !== "1") {
			showToast("You don't have permission to modify these settings.", "error");
			toastShownRef.current = true;
			return;
		}

		try {
			setSaving(true);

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
					const Switchdata = JSON.parse(JSON.stringify(getAllSwitchDetails_Temp()));

					if (!Switchdata[serial_no]) {
						Switchdata[serial_no] = {};
					}

					Switchdata[serial_no].periodic_on_off = energyMonitorToggle;

					setSwitchesDetails_Temp(Switchdata);

					dispatch(
						updateDeviceSettings({
							serial_no,
							settings: { ...deviceDetails_editedData },
						}),
					);

					showToast("Energy Monitor setting updated successfully!", "success");
					toastShownRef.current = true;

					socketEmit_Events(
						{
							product_type: PRODUCT_TYPE,
							serial_no: serial_no,
							toggle_sts: energyMonitorToggle,
						},
						"4",
					);
				} catch (err) {
					console.error("Inner error:", err);
					saveConsole("error", "Energy Monitor Setting Update", err);
				}
			} else {
				showToast("Failed to update Energy Monitor setting. Please try again.", "error");
				toastShownRef.current = true;
			}
		} catch (err) {
			console.error("EnergyMonitor save failed:", err);
			if (!toastShownRef.current && energyMonitorToggle) {
				showToast("Please check your internet connection and try again.", "error");
			}
		} finally {
			setSaving(false);
		}
	};

	const isSaveDisabled = saving;

	return (
		<div className="space-y-6">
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

			<div className="bg-[#f6f6f6] rounded-3xl p-6 flex items-start justify-between gap-4">
				<div className="max-w-xl">
					<h3 className="text-lg font-semibold text-[#2b2b2b]">Enable energy monitoring</h3>

					<p className="text-sm text-gray-500 mt-2">
						When enabled, the device will automatically collect and update voltage, current, and
						power readings at regular intervals. You can view these readings in real-time to monitor
						your electrical system's performance.
					</p>

					<p className="text-sm text-gray-500 mt-3">
						<span className="font-medium">Note:</span> The readings provide approximate insights with
						~50% accuracy.
					</p>
				</div>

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
