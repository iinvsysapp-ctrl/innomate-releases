import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toastShow } from "@packages/shared/src/commonService/toast";
// import { updateDeviceSettings } from "@/store/slices/settingsSlice"; // adjust path
// import { auto_OnOff_Temperature } from "@/functionjson"; // adjust path
// import { sendSocketIOMessage } from "@/socketService"; // adjust path
// import { settings_API_update_func1 } from "@/api/settingsApi"; // adjust path
// import { isAnyScheduleEnabled } from "@/utils/scheduleUtils"; // adjust path
import {
	auto_OnOff_Temperature,
	isAnyScheduleEnabled,
	updateDeviceSettings,
} from "@packages/shared";
import { sendSocketIOMessage } from "@packages/shared/src/commonService/messageTransfer/sendSocketIOMessage";
import { settings_API_update_func1 } from "@packages/shared/src/device_settings/src/helper/devicesettingsHelper";

const TemperaturePanel = ({
	serial_no,
	device_Id,
	deviceIndex,
	energyId,
	connectivity,
	access,
	setTransaction_info,
	setLoading: setParentLoading,
	settingsDetails,
}) => {
	const dispatch = useDispatch();

	// ── Read current values from Redux (settingsDetails is already this device's slice) ──
	const deviceSettings = useSelector(
		(state) => state.settings_state.settings_data?.[serial_no],
	);

	const auto_onoff_enable = deviceSettings?.auto_onoff_enable ?? false;
	const high_temp_thrs = deviceSettings?.high_temp_thrs ?? "";
	const low_temp_thrs = deviceSettings?.low_temp_thrs ?? "";
	const sch_ovr_auto_onoff = deviceSettings?.sch_ovr_auto_onoff ?? 0;
	const energy_config_mode = deviceSettings?.energy_config_mode ?? 0;

	// ── Local UI state ───────────────────────────────────────────────────────
	const [enabled, setEnabled] = useState(!!auto_onoff_enable);
	const [autoOn, setAutoOn] = useState(String(high_temp_thrs || ""));
	const [autoOff, setAutoOff] = useState(String(low_temp_thrs || ""));
	const [saving, setSaving] = useState(false);
	const [errors, setErrors] = useState({});

	// Sync local state if Redux changes externally (e.g. decode from socket)
	useEffect(() => {
		setEnabled(!!auto_onoff_enable);
		setAutoOn(String(high_temp_thrs || ""));
		setAutoOff(String(low_temp_thrs || ""));
	}, [auto_onoff_enable, high_temp_thrs, low_temp_thrs]);

	// ── Validation (mirrors app: Yup Double_input_validationSchema) ──────────
	const validate = () => {
		const newErrors = {};

		if (!enabled) return true; // toggle off → no field validation needed

		const onVal = Number(autoOn);
		const offVal = Number(autoOff);

		// Auto ON: 23–35, integer only
		if (!autoOn || isNaN(onVal)) {
			newErrors.autoOn = "Value must be a number";
		} else if (!/^\d+$/.test(autoOn)) {
			newErrors.autoOn = "Cannot enter decimal value";
		} else if (onVal < 23) {
			newErrors.autoOn = "Enter value more than 23";
		} else if (onVal > 35) {
			newErrors.autoOn = "Enter value less than 35";
		}

		// Auto OFF: 16–27, integer only
		if (!autoOff || isNaN(offVal)) {
			newErrors.autoOff = "Value must be a number";
		} else if (!/^\d+$/.test(autoOff)) {
			newErrors.autoOff = "Cannot enter decimal value";
		} else if (offVal < 16) {
			newErrors.autoOff = "Enter value more than 16";
		} else if (offVal > 27) {
			newErrors.autoOff = "Enter value less than 27";
		}

		// Cross-field: |autoOn - autoOff| >= 3  (mirrors Yup `is-range` test)
		if (!newErrors.autoOn && !newErrors.autoOff) {
			if (Math.abs(onVal - offVal) < 3) {
				newErrors.autoOff = "Auto ON/OFF temperature difference must be at least 3°C";
			}
		}

		setErrors(newErrors);
		return Object.keys(newErrors).length === 0;
	};

	// ── Guard: mirrors condition_Handler from app ────────────────────────────
	const checkConditions = async () => {
		if (!enabled) return true; // disabling is always allowed

		// 1. Schedule conflict
		const scheduleEnabled = await isAnyScheduleEnabled(serial_no);
		if (scheduleEnabled) {
			toastShow(
				"Auto ON/OFF configuration failed: Disable any active schedule before enabling temperature-based ON/OFF.",
			);
			return false;
		}

		// 2. Energy saving mode conflict (PRODUCT_TYPE === "6" equivalent for web)
		if (energy_config_mode && energyId?.length) {
			toastShow("Disable Energy Saving Mode before enabling temperature-based Auto ON/OFF.");
			return false;
		}

		return true;
	};

	// ── Save ─────────────────────────────────────────────────────────────────
	const handleSave = async () => {
		// Access guard
		if (access != null && access !== "1") {
			toastShow("You don't have permission to modify these settings.");
			return;
		}

		// Connectivity guard
		if (!connectivity) {
			toastShow("Device lost connectivity. Please try again once the device is reconnected.");
			return;
		}

		// Validation
		if (!validate()) return;

		// Business-rule guards (schedule / energy-saving conflicts)
		const canProceed = await checkConditions();
		if (!canProceed) return;

		try {
			setSaving(true);
			setParentLoading?.(true);

			const onVal = enabled ? Number(autoOn) : Number(high_temp_thrs);
			const offVal = enabled ? Number(autoOff) : Number(low_temp_thrs);

			// 1. Optimistic Redux update (mirrors app's dispatch before sendSocket)
			const modifyData = {
				auto_onoff_enable: enabled,
				high_temp_thrs: onVal,
				low_temp_thrs: offVal,
			};

			dispatch(
				updateDeviceSettings({
					serial_no,
					settings: modifyData,
				}),
			);

			// 2. API server sync (mirrors settings_API_update_func1 in app)
			await settings_API_update_func1({
				serial_no,
				...modifyData,
			});

			// 3. Build & send socket frame (mirrors auto_OnOff_Temperature flow)
			const frameData = {
				high_temp_thrs: onVal,
				auto_onoff_enable: enabled,
				sch_ovr_auto_onoff, // preserve existing value
				low_temp_thrs: offVal,
				setorquery: 1,
			};

			const { frame, trancact, datas } = await auto_OnOff_Temperature(frameData);

			sendSocketIOMessage(frame, serial_no);

			setTransaction_info?.({ trancact, datas });

			// Toast mirrors app behaviour
			if (enabled) {
				toastShow("Auto ON temperature updated successfully");
			} else {
				toastShow("Auto Power ON feature disabled");
			}
		} catch (err) {
			console.error("Temperature save failed:", err);
			toastShow("Failed to save. Please try again.");

			// Rollback Redux on failure
			dispatch(
				updateDeviceSettings({
					serial_no,
					settings: {
						auto_onoff_enable,
						high_temp_thrs,
						low_temp_thrs,
					},
				}),
			);
		} finally {
			setSaving(false);
			setParentLoading?.(false);
		}
	};

	// ── Derived ───────────────────────────────────────────────────────────────
	const isSaveDisabled =
		saving ||
		!connectivity ||
		(enabled &&
			(!autoOn ||
				!autoOff ||
				Number(autoOn) < 23 ||
				Number(autoOn) > 35 ||
				Number(autoOff) < 16 ||
				Number(autoOff) > 27 ||
				Math.abs(Number(autoOn) - Number(autoOff)) < 3));

	// ── Render ────────────────────────────────────────────────────────────────
	return (
		<div className="space-y-6">
			{/* ── Header + Save ── */}
			<div className="flex items-start justify-between">
				<div>
					<h2 className="text-2xl font-semibold text-[#1f1f1f]">Temperature based ON/OFF</h2>
					<p className="text-sm text-gray-500 mt-1">
						Control device operation by defining temperature limits for automatic on/off.
					</p>
				</div>

				<button
					onClick={handleSave}
					disabled={isSaveDisabled}
					className={`px-6 py-2 rounded-full shadow-md transition font-medium ${
						isSaveDisabled
							? "bg-gray-300 text-gray-500 cursor-not-allowed"
							: "bg-[#c9a35f] text-white hover:opacity-90"
					}`}
				>
					{saving ? "Saving…" : "Save"}
				</button>
			</div>

			{/* ── Connectivity warning ── */}
			{!connectivity && (
				<div className="bg-amber-50 border border-amber-200 rounded-2xl px-5 py-3 text-sm text-amber-700">
					Device is offline. Connect the device to apply changes.
				</div>
			)}

			{/* ── Toggle card ── */}
			<div className="bg-[#f6f6f6] rounded-3xl p-6 flex items-start justify-between">
				<div className="max-w-xl">
					<h3 className="text-lg font-semibold text-[#2b2b2b]">Auto Power ON/OFF Enable</h3>
					<p className="text-sm text-gray-500 mt-2">
						Configuring the Auto ON/OFF temperature limit will update the device with the specified
						value.
					</p>
				</div>

				{/* Toggle button */}
				<button
					onClick={() => {
						setEnabled((prev) => !prev);
						setErrors({});
					}}
					className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors duration-200 ${
						enabled ? "bg-[#c9a35f]" : "bg-gray-300"
					}`}
					aria-label="Toggle auto power on/off"
				>
					<div
						className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
							enabled ? "translate-x-6" : "translate-x-0"
						}`}
					/>
				</button>
			</div>

			{/* ── Auto ON / OFF inputs (only when enabled) ── */}
			{enabled && (
				<div className="bg-[#f6f6f6] rounded-3xl p-6 space-y-6">
					{/* Auto ON */}
					<div>
						<h3 className="text-lg font-semibold text-[#2b2b2b] mb-1">Auto ON</h3>
						<p className="text-sm text-gray-500 mb-3">
							Device turns <span className="font-medium text-[#c9a35f]">ON</span> when temperature
							exceeds this value.
						</p>

						<input
							type="number"
							value={autoOn}
							onChange={(e) => {
								setAutoOn(e.target.value);
								setErrors((prev) => ({ ...prev, autoOn: undefined }));
							}}
							placeholder="e.g. 30"
							maxLength={2}
							className={`w-full rounded-xl px-4 py-3 text-sm outline-none transition ${
								errors.autoOn
									? "bg-red-50 border border-red-300 text-red-700 placeholder-red-300"
									: "bg-[#eaeaea] border border-transparent focus:border-[#c9a35f]"
							}`}
						/>

						{errors.autoOn ? (
							<p className="text-xs text-red-500 mt-1">{errors.autoOn}</p>
						) : (
							<p className="text-xs text-gray-500 mt-1">
								Value must be between <span className="text-[#c9a35f] font-medium">23</span> and{" "}
								<span className="text-[#c9a35f] font-medium">35</span> °C.
							</p>
						)}
					</div>

					{/* Divider */}
					<div className="border-t border-gray-200" />

					{/* Auto OFF */}
					<div>
						<h3 className="text-lg font-semibold text-[#2b2b2b] mb-1">Auto OFF</h3>
						<p className="text-sm text-gray-500 mb-3">
							Device turns <span className="font-medium text-[#c9a35f]">OFF</span> when temperature
							drops below this value.
						</p>

						<input
							type="number"
							value={autoOff}
							onChange={(e) => {
								setAutoOff(e.target.value);
								setErrors((prev) => ({ ...prev, autoOff: undefined }));
							}}
							placeholder="e.g. 22"
							maxLength={2}
							className={`w-full rounded-xl px-4 py-3 text-sm outline-none transition ${
								errors.autoOff
									? "bg-red-50 border border-red-300 text-red-700 placeholder-red-300"
									: "bg-[#eaeaea] border border-transparent focus:border-[#c9a35f]"
							}`}
						/>

						{errors.autoOff ? (
							<p className="text-xs text-red-500 mt-1">{errors.autoOff}</p>
						) : (
							<p className="text-xs text-gray-500 mt-1">
								Value must be between <span className="text-[#c9a35f] font-medium">16</span> and{" "}
								<span className="text-[#c9a35f] font-medium">27</span> °C, and at least 3 °C below the
								Auto ON value.
							</p>
						)}
					</div>
				</div>
			)}
		</div>
	);
};

export default TemperaturePanel;
