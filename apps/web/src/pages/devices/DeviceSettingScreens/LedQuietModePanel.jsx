// import { useState, useEffect } from "react";
// import { useDispatch, useSelector } from "react-redux";
// import { updateDeviceSettings } from "@packages/shared";
// import { let_quiet_mode } from "@packages/shared"; // adjust path — functionjson.js
// import { sendSocketIOMessage } from "@packages/shared/src/commonService/messageTransfer/sendSocketIOMessage";
// import { toastShow } from "@packages/shared/src/commonService/toast";

// // ─────────────────────────────────────────────────────────────────────────────
// // LedQuietModePanel
// //
// // Desktop equivalent of the LED Quiet Mode toggle in Settings.js (app).
// //
// // Key differences from other settings panels:
// //   - NO separate Save button — the toggle saves IMMEDIATELY on change,
// //     exactly like the app's inline ToggleSwitch with onToggle → SwitchButtonFunc
// //   - NO API call — only device message + Redux update (no server endpoint)
// //   - Uses let_quiet_mode() → sends frame via sendSocketIOMessage (msg_id 48,
// //     ackReqSts = 0 meaning no ack required — same as body([data], 0) in app)
// //
// // Save flow (mirrors app exactly):
// //   1. User flips the toggle
// //   2. let_quiet_mode({ dev_led_quiet_mode: newValue }) → builds frame
// //   3. sendSocketIOMessage(frame, serial_no, ...) — sends to device (msg_id 48)
// //   4. dispatch(updateDeviceSettings({ serial_no, settings: { dev_led_quiet_mode } }))
// //      — same as user_control_params_update2 in messageDistributor.js
// //
// // Decode side (already implemented — no change needed):
// //   Device responds → msg_id 48 → user_control_parameter() → parameterID 4
// //   → user_control_params_update2() → dispatch(updateDeviceSettings(...))
// //
// // Props:
// //   serial_no    : string       – device serial number
// //   connectivity : boolean      – whether device is online
// //   access       : string|null  – null = owner, "1" = shared-write, else read-only
// // ─────────────────────────────────────────────────────────────────────────────
// const LedQuietModePanel = ({ serial_no, connectivity, access }) => {
// 	const dispatch = useDispatch();

// 	// ── Pull dev_led_quiet_mode from Redux ────────────────────────────────────
// 	// This is seeded from the initial query response (msg_id 48, setorquery=0)
// 	// which runs on device connect via server_Intial_Querydata → parameterID decode
// 	const settingsDetails = useSelector((state) => state.settings_state.settings_data[serial_no]);

// 	// ── Local toggle state ────────────────────────────────────────────────────
// 	// Mirrors: isOn={associative_devices[selectedDeviceIndex]?.dev_led_quiet_mode}
// 	// in Settings.js — reads the current value from device state
// 	const [ledQuietMode, setLedQuietMode] = useState(!!settingsDetails?.dev_led_quiet_mode);

// 	// Sending state — disables toggle while message is in flight
// 	const [sending, setSending] = useState(false);

// 	// ── Seed from Redux when settingsDetails loads / changes ──────────────────
// 	// Handles page refresh or decode response updating the value after mount
// 	useEffect(() => {
// 		if (settingsDetails?.dev_led_quiet_mode !== undefined) {
// 			setLedQuietMode(!!settingsDetails.dev_led_quiet_mode);
// 		}
// 	}, [settingsDetails?.dev_led_quiet_mode]);

// 	// ─────────────────────────────────────────────────────────────────────────
// 	// handleToggle — called immediately when the user flips the switch
// 	//
// 	// Mirrors: onToggle={(e) => SwitchButtonFunc({ Key: "dev_led_quiet_mode", ToggleData: e })}
// 	// in Settings.js which internally calls let_quiet_mode and sendMessage
// 	//
// 	// No Save button — saves immediately, same as the app's inline toggle behaviour
// 	// ─────────────────────────────────────────────────────────────────────────
// 	const handleToggle = async () => {
// 		// Permission guard — same condition as all other panels
// 		if (access != null && access !== "1") {
// 			toastShow("You don't have permission to modify these settings.");
// 			return;
// 		}

// 		// Connectivity guard — can't send message to offline device
// 		if (!connectivity) {
// 			toastShow("Device lost connectivity. Please try again once the device is reconnected.");
// 			return;
// 		}

// 		// Compute new value before updating state
// 		const newValue = !ledQuietMode;

// 		// Optimistic local state update so the UI responds instantly
// 		setLedQuietMode(newValue);

// 		try {
// 			setSending(true);

// 			// Step 1: Build the frame using let_quiet_mode()
// 			// Same function used in app's SwitchButtonFunc1 for dev_led_quiet_mode
// 			// let_quiet_mode sets parameterID: 4 and ackReqSts = 0 (no ack needed)
// 			const { frame, trancact } = await let_quiet_mode({
// 				dev_led_quiet_mode: newValue ? 1 : 0,
// 			});

// 			// Step 2: Send frame to device via socket (msg_id 48)
// 			// App uses sendMessage(frame, serial_no, ...) — desktop uses sendSocketIOMessage
// 			await sendSocketIOMessage(frame, serial_no, undefined, "", "", 48, trancact, undefined);

// 			// Step 3: Optimistic Redux update — same as user_control_params_update2()
// 			// which dispatches updateDeviceSettings with dev_led_quiet_mode
// 			// The decode response will also fire this when device acks, but we update
// 			// immediately to keep UI in sync (same pattern as app's deviceStateUpdate)
// 			dispatch(
// 				updateDeviceSettings({
// 					serial_no,
// 					settings: {
// 						dev_led_quiet_mode: newValue ? 1 : 0,
// 					},
// 				}),
// 			);
// 		} catch (err) {
// 			console.error("LED Quiet Mode toggle failed:", err);
// 			toastShow("Failed to update LED Quiet Mode. Please try again.");

// 			// Rollback local state on failure
// 			setLedQuietMode(!newValue);

// 			// Rollback Redux to last known good state
// 			if (settingsDetails) {
// 				dispatch(
// 					updateDeviceSettings({
// 						serial_no,
// 						settings: JSON.parse(JSON.stringify(settingsDetails)),
// 					}),
// 				);
// 			}
// 		} finally {
// 			setSending(false);
// 		}
// 	};

// 	// ── Render ────────────────────────────────────────────────────────────────
// 	return (
// 		<div className="space-y-6">
// 			{/* Header — no Save button (toggle saves immediately like the app) */}
// 			<div>
// 				<h2 className="text-2xl font-semibold text-[#1f1f1f]">LED Quiet Mode</h2>
// 				<p className="text-sm text-gray-500 mt-1">
// 					Turn off device LEDs for a distraction-free environment.
// 				</p>
// 			</div>

// 			{/* Toggle card */}
// 			<div className="bg-[#f6f6f6] rounded-3xl p-6 flex items-start justify-between gap-4">
// 				<div className="max-w-xl">
// 					<h3 className="text-lg font-semibold text-[#2b2b2b]">Enable LED Quiet Mode</h3>

// 					<p className="text-sm text-gray-500 mt-2">
// 						Disables the LED indicators on your device for a more comfortable experience, especially
// 						during sleep.
// 					</p>

// 					<p className="text-sm text-gray-500 mt-2">
// 						The device will continue to function normally without any interruption.
// 					</p>

// 					<p className="text-sm text-gray-500 mt-2">
// 						Enable this mode anytime to turn off the LED light based on your preference.
// 					</p>
// 				</div>

// 				{/* Toggle switch — disabled while send is in flight to prevent double-tap */}
// 				<button
// 					onClick={handleToggle}
// 					disabled={sending}
// 					aria-pressed={ledQuietMode}
// 					className={`flex-shrink-0 w-12 h-6 flex items-center rounded-full p-1
// 						transition-colors duration-200
// 						${sending ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}
// 						${ledQuietMode ? "bg-[#c9a35f]" : "bg-gray-300"}`}
// 				>
// 					<div
// 						className={`bg-white w-4 h-4 rounded-full shadow-md transform
// 							transition-transform duration-200
// 							${ledQuietMode ? "translate-x-6" : "translate-x-0"}`}
// 					/>
// 				</button>
// 			</div>

// 			{/* Subtle status indicator shown while the message is sending */}
// 			{sending && <p className="text-xs text-gray-400 text-right">Updating…</p>}
// 		</div>
// 	);
// };

// export default LedQuietModePanel;

import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";

import { updateDeviceSettings } from "@packages/shared";
import { let_quiet_mode } from "@packages/shared";
import { sendSocketIOMessage } from "@packages/shared/src/commonService/messageTransfer/sendSocketIOMessage";
import { toastShow } from "@packages/shared/src/commonService/toast";

const LedQuietModePanel = ({
	serial_no,
	connectivity,
	access,
	setTransaction_info,
	setLoading: setParentLoading,
}) => {
	const dispatch = useDispatch();

	// ── Redux ─────────────────────────────────────────
	const settingsDetails = useSelector((state) => state.settings_state.settings_data[serial_no]);

	// ── Local State (like HighVoltagePanel) ───────────
	const [ledQuietMode, setLedQuietMode] = useState(false);
	const [saving, setSaving] = useState(false);

	// ── Initialize from Redux ─────────────────────────
	useEffect(() => {
		if (!settingsDetails) return;

		setLedQuietMode(!!settingsDetails?.dev_led_quiet_mode);
	}, [settingsDetails]);

	// ── Toggle handler (ONLY UI change) ───────────────
	const handleToggle = () => {
		if (access != null && access !== "1") {
			toastShow("You don't have permission to modify these settings.");
			return;
		}

		setLedQuietMode((prev) => !prev);
	};

	// ── Save (same pattern as HighVoltagePanel) ───────
	const handleSave = async () => {
		// 1. Connectivity check
		if (!connectivity) {
			toastShow("Device lost connectivity. Please try again once reconnected.");
			return;
		}

		// 2. Permission check
		if (access != null && access !== "1") {
			toastShow("You don't have permission to modify these settings.");
			return;
		}

		const valueToSend = ledQuietMode ? 1 : 0;

		// 3. Optimistic Redux update (same as HighVoltage)
		dispatch(
			updateDeviceSettings({
				serial_no,
				settings: {
					dev_led_quiet_mode: valueToSend,
				},
			}),
		);

		try {
			setSaving(true);
			setParentLoading?.(true);

			// 4. Build frame
			const { frame, trancact, datas } = await let_quiet_mode({
				dev_led_quiet_mode: valueToSend,
			});

			// 5. Transaction tracking (optional but recommended)
			setTransaction_info?.({
				transId: trancact,
				msg_id: 48,
				serial_no,
			});

			// 6. Send to device
			await sendSocketIOMessage(frame, serial_no, undefined, "", "", 48, trancact, datas);

			toastShow(ledQuietMode ? "LED Quiet Mode Enabled" : "LED Quiet Mode Disabled");
		} catch (err) {
			console.error("LED Quiet Mode save failed:", err);
			toastShow("Failed to save. Please try again.");

			// rollback (same pattern as HighVoltage)
			if (settingsDetails) {
				dispatch(
					updateDeviceSettings({
						serial_no,
						settings: {
							dev_led_quiet_mode: settingsDetails?.dev_led_quiet_mode ?? 0,
						},
					}),
				);
			}
		} finally {
			setSaving(false);
			setParentLoading?.(false);
		}
	};

	// ── Disable Save (optional improvement) ───────────
	const isSaveDisabled = saving;

	// ── UI ───────────────────────────────────────────
	return (
		<div className="space-y-6">
			{/* Header + Save */}
			<div className="flex items-start justify-between">
				<div>
					<h2 className="text-2xl font-semibold text-[#1f1f1f]">LED Quiet Mode</h2>
					<p className="text-sm text-gray-500 mt-1">
						Turn off device LEDs for a distraction-free environment.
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

			{/* Toggle Card */}
			<div className="bg-[#f6f6f6] rounded-3xl p-6 flex items-start justify-between gap-4">
				<div className="max-w-xl">
					<h3 className="text-lg font-semibold text-[#2b2b2b]">Enable LED Quiet Mode</h3>

					<p className="text-sm text-gray-500 mt-2">
						Disables LED indicators on your device for a more comfortable experience, especially
						during sleep.
					</p>

					<p className="text-sm text-gray-500 mt-2">Device will continue functioning normally.</p>
				</div>

				{/* Toggle */}
				<button
					onClick={handleToggle}
					aria-pressed={ledQuietMode}
					className={`flex-shrink-0 w-12 h-6 flex items-center rounded-full p-1 transition-colors duration-200 ${
						ledQuietMode ? "bg-[#c9a35f]" : "bg-gray-300"
					}`}
				>
					<div
						className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
							ledQuietMode ? "translate-x-6" : "translate-x-0"
						}`}
					/>
				</button>
			</div>
		</div>
	);
};

export default LedQuietModePanel;
