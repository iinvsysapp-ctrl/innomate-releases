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
