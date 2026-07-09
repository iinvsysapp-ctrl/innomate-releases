import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toastShow } from "@packages/shared/src/commonService/toast";
import {
	auto_OnOff_Temperature,
	isAnyScheduleEnabled,
	updateDeviceSettings,
	useTheme,
	elementProps,
	disableAllSchedules,
	Energy_Configuration_Feature,
	DialogService,
} from "@packages/shared";
import { sendSocketIOMessage } from "@packages/shared/src/commonService/messageTransfer/sendSocketIOMessage";
import { settings_API_update_func1 } from "@packages/shared/src/device_settings/src/helper/devicesettingsHelper";
import { FONT } from "../../../config/fontConfig";
import { Energy_Saving_Config } from "@packages/shared/src/commonService/commonConfiguration/commonConstants";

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
	const { theme } = useTheme();

	const deviceSettings = useSelector(
		(state) => state.settings_state.settings_data?.[serial_no],
	);
	// const connectivity = useSelector(
	// 	(state) => state.deviceStatus_state?.connection?.[serial_no]?.connection,
	// );
	console.log("Redux deviceSettings:", deviceSettings);

	const auto_onoff_enable = deviceSettings?.auto_onoff_enable ?? false;
	const high_temp_thrs = deviceSettings?.high_temp_thrs ?? "";
	const low_temp_thrs = deviceSettings?.low_temp_thrs ?? "";
	const sch_ovr_auto_onoff = deviceSettings?.sch_ovr_auto_onoff ?? 0;
	const energy_config_mode = deviceSettings?.energy_config_mode ?? 0;

	const [enabled, setEnabled] = useState(!!auto_onoff_enable);
	const [autoOn, setAutoOn] = useState(String(high_temp_thrs || ""));
	const [autoOff, setAutoOff] = useState(String(low_temp_thrs || ""));
	const [saving, setSaving] = useState(false);
	const [errors, setErrors] = useState({});
	const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

	useEffect(() => {
		const handleResize = () => setIsMobile(window.innerWidth < 768);

		window.addEventListener("resize", handleResize);
		return () => window.removeEventListener("resize", handleResize);
	}, []);

	useEffect(() => {
		console.log("Sync from Redux:", {
			auto_onoff_enable,
			high_temp_thrs,
			low_temp_thrs,
		});
		setEnabled(!!auto_onoff_enable);
		setAutoOn(String(high_temp_thrs || ""));
		setAutoOff(String(low_temp_thrs || ""));
	}, [auto_onoff_enable, high_temp_thrs, low_temp_thrs]);

	const validate = () => {
		console.log("Validating inputs:", { autoOn, autoOff, enabled });

		const newErrors = {};

		if (!enabled) return true;

		const onVal = Number(autoOn);
		const offVal = Number(autoOff);

		if (!autoOn || isNaN(onVal)) {
			newErrors.autoOn = "Value must be a number";
		} else if (!/^\d+$/.test(autoOn)) {
			newErrors.autoOn = "Cannot enter decimal value";
		} else if (onVal < 23) {
			newErrors.autoOn = "Enter value more than 23";
		} else if (onVal > 35) {
			newErrors.autoOn = "Enter value less than 35";
		}

		if (!autoOff || isNaN(offVal)) {
			newErrors.autoOff = "Value must be a number";
		} else if (!/^\d+$/.test(autoOff)) {
			newErrors.autoOff = "Cannot enter decimal value";
		} else if (offVal < 16) {
			newErrors.autoOff = "Enter value more than 16";
		} else if (offVal > 27) {
			newErrors.autoOff = "Enter value less than 27";
		}

		if (!newErrors.autoOn && !newErrors.autoOff) {
			if (Math.abs(onVal - offVal) < 3) {
				newErrors.autoOff = "Auto ON/OFF temperature difference must be at least 3°C";
			}
		}

		console.log("Validation errors:", newErrors);

		setErrors(newErrors);
		return Object.keys(newErrors).length === 0;
	};

	// const checkConditions = async () => {
	// 	console.log("Checking conditions...");

	// 	if (!enabled) return true;

	// 	const scheduleEnabled = await isAnyScheduleEnabled(serial_no);
	// 	console.log("Schedule enabled:", scheduleEnabled);

	// 	if (scheduleEnabled) {
	// 		toastShow(
	// 			"Auto ON/OFF configuration failed: Disable any active schedule before enabling temperature-based ON/OFF.",
	// 			"error",
	// 		);
	// 		return false;
	// 	}

	// 	if (energy_config_mode && energyId?.length) {
	// 		console.log("Energy mode conflict:", energy_config_mode);
	// 		toastShow(
	// 			"Disable Energy Saving Mode before enabling temperature-based Auto ON/OFF.",
	// 			"error",
	// 		);
	// 		return false;
	// 	}

	// 	return true;
	// };

	const checkConditions = async () => {
		if (!enabled) return true;

		// ── 1. Active schedule check ──────────────────────────────────
		const scheduleEnabled = await isAnyScheduleEnabled(serial_no);

		if (scheduleEnabled) {
			const proceed = await new Promise((resolve) => {
				DialogService.show({
					model: 3,
					title: "Disable Schedule?",
					desc:
						"An active schedule is currently running on this device. To enable temperature-based Auto ON/OFF, the schedule must be disabled first. Do you want to continue?",
					but1Text: "No",
					but2Text: "Yes",
					but1Func: () => resolve(false),
					but2Func: async () => {
						const frame = await disableAllSchedules(serial_no);

						sendSocketIOMessage(frame, serial_no, undefined, undefined, undefined, "19");
						resolve(true);
					},
				});
			});
			if (!proceed) return false;
		}

		// ── 2. Energy Saving Mode check ───────────────────────────────
		if (energy_config_mode) {
			const proceed = await new Promise((resolve) => {
				DialogService.show({
					model: 3,
					title: "Disable Energy Saving Mode?",
					desc:
						"Energy Saving Mode is currently active. To enable temperature-based Auto ON/OFF, Energy Saving Mode must be disabled first. Do you want to continue?",
					but1Text: "No",
					but2Text: "Yes",
					but1Func: () => resolve(false),
					but2Func: async () => {
						if (!connectivity) {
							toastShow(
								"Device lost connectivity. Please try again once the device is reconnected.",
								"error",
							);
							resolve(false);
							return;
						}
						const data = {
							serial_no,
							...Energy_Saving_Config.E_Default,
						};
						const { frame } = await Energy_Configuration_Feature(data);
						sendSocketIOMessage(frame, serial_no, undefined, undefined, undefined, "69");
						dispatch(
							updateDeviceSettings({
								serial_no,
								settings: { energy_config_mode: Energy_Saving_Config.E_Default?.energy_config_mode },
							}),
						);
						resolve(true);
					},
				});
			});
			if (!proceed) return false;
		}

		return true;
	};

	const handleSave = async () => {
		console.log("Handle Save triggered");

		if (access != null && access !== "1") {
			toastShow("You don't have permission to modify these settings.", "error");
			return;
		}

		if (!connectivity) {
			toastShow(
				"Device lost connectivity. Please try again once the device is reconnected.",
				"error",
			);
			return;
		}

		if (!validate()) return;

		const canProceed = await checkConditions();
		if (!canProceed) return;

		try {
			setSaving(true);
			setParentLoading?.(true);

			const onVal = enabled ? Number(autoOn) : Number(high_temp_thrs);
			const offVal = enabled ? Number(autoOff) : Number(low_temp_thrs);

			console.log("Final values:", { onVal, offVal, enabled });

			const modifyData = {
				auto_onoff_enable: enabled,
				high_temp_thrs: onVal,
				low_temp_thrs: offVal,
			};

			console.log("Dispatching Redux update:", modifyData);

			dispatch(
				updateDeviceSettings({
					serial_no,
					settings: modifyData,
				}),
			);

			await settings_API_update_func1({
				serial_no,
				...modifyData,
			});

			const frameData = {
				high_temp_thrs: onVal,
				auto_onoff_enable: enabled,
				sch_ovr_auto_onoff,
				low_temp_thrs: offVal,
				setorquery: 1,
			};

			console.log("Frame data:", frameData);

			const { frame, trancact, datas } = await auto_OnOff_Temperature(frameData);

			console.log("Socket frame:", frame, trancact, datas);

			sendSocketIOMessage(frame, serial_no, undefined, undefined, undefined, 48, "", "");

			setTransaction_info?.({ trancact, datas });

			if (enabled) {
				toastShow("Auto ON temperature updated successfully", "success");
			} else {
				toastShow("Auto Power ON feature disabled", "success");
			}
		} catch (err) {
			console.error("Temperature save failed:", err);
			toastShow("Failed to save. Please try again.", "error");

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
	return (
		<div {...elementProps("TemperaturePanel_Container")} className="space-y-6">
			{!isMobile && (
				<div className="flex items-start justify-between">
					<div>
						<h2
							style={{ color: theme.colors.textPrimary, fontSize: FONT.LARGE }}
							className="text-md font-semibold "
						>
							Temperature based ON/OFF
						</h2>
						<p style={{ color: theme.colors.textSecondary }} className="text-sm mt-1">
							Control device operation by defining temperature limits for automatic on/off.
						</p>
					</div>

					<button
						{...elementProps("TemperaturePanel_Save_Button")}
						onClick={handleSave}
						disabled={isSaveDisabled}
						className={`px-6 py-2 rounded-full shadow-md transition font-medium ${
							isSaveDisabled
								? "bg-gray-300 text-gray-500 cursor-not-allowed"
								: "bg-[#c9a35f] text-white hover:opacity-90 cursor-pointer"
						}`}
					>
						{saving ? "Saving…" : "Save"}
					</button>
				</div>
			)}

			<div
				style={{ backgroundColor: theme.colors.card1 }}
				className="rounded-3xl p-6 flex items-start justify-between"
			>
				<div className="max-w-xl">
					<h3 style={{ color: theme.colors.textPrimary }} className="text-lg font-semibold">
						Auto Power ON/OFF Enable
					</h3>
					<p style={{ color: theme.colors.textSecondary }} className="text-sm mt-2">
						Configuring the Auto ON/OFF temperature limit will update the device with the specified
						value.
					</p>
				</div>

				<button
					{...elementProps("TemperaturePanel_Toggleautopoweronoff_Button")}
					onClick={() => {
						console.log("Toggle changed:", !enabled);
						setEnabled((prev) => !prev);
						setErrors({});
					}}
					className={`flex-shrink-0 w-12 h-6 flex items-center rounded-full p-1 transition-colors duration-200 cursor-pointer ${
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

			{enabled && (
				<div style={{ backgroundColor: theme.colors.card1 }} className="rounded-3xl p-6 space-y-6">
					<div>
						<h3 style={{ color: theme.colors.textPrimary }} className="text-lg font-semibold mb-1">
							Auto ON
						</h3>
						<p style={{ color: theme.colors.textSecondary }} className="text-sm mb-3">
							Device turns <span className="font-medium text-[#c9a35f]">ON</span> when temperature
							exceeds this value.
						</p>

						{/* <input
							{...elementProps("TemperaturePanel_EG30_Input")}
							type="number"
							value={autoOn}
							onChange={(e) => {
								console.log("Auto ON changed:", e.target.value);
								setAutoOn(e.target.value);
								setErrors((prev) => ({ ...prev, autoOn: undefined }));
							}}
							placeholder="e.g. 30"
							maxLength={2}
							style={
								!errors.autoOn
									? { backgroundColor: theme.colors.card3, color: theme.colors.textPrimary }
									: {}
							}
							className={`w-full rounded-xl px-4 py-3 text-sm outline-none transition ${
								errors.autoOn
									? "bg-red-50 border border-red-300 text-red-700 placeholder-red-300"
									: "border border-transparent focus:border-[#c9a35f]"
							}`}
						/> */}

						<input
							{...elementProps("TemperaturePanel_EG30_Input")}
							type="text"
							inputMode="numeric"
							value={autoOn}
							onChange={(e) => {
								const val = e.target.value.replace(/[^0-9]/g, "");
								console.log("Auto ON changed:", val);
								setAutoOn(val);
								setErrors((prev) => ({ ...prev, autoOn: undefined }));
							}}
							placeholder="e.g. 30"
							maxLength={2}
							style={
								!errors.autoOn
									? { backgroundColor: theme.colors.card2, color: theme.colors.textPrimary }
									: {}
							}
							className={`w-full rounded-xl px-4 py-3 text-sm outline-none transition ${
								errors.autoOn
									? "bg-red-50 border border-red-300 text-red-700 placeholder-red-300"
									: "border border-transparent focus:border-[#c9a35f]"
							}`}
						/>

						{errors.autoOn ? (
							<p className="text-xs text-red-500 mt-1">{errors.autoOn}</p>
						) : (
							<p style={{ color: theme.colors.textSecondary }} className="text-xs mt-1">
								Value must be between <span className="text-[#c9a35f] font-medium">23</span> and{" "}
								<span className="text-[#c9a35f] font-medium">35</span> °C.
							</p>
						)}
					</div>

					<div style={{ borderColor: theme.colors.divider1 }} className="border-t" />

					<div>
						<h3 style={{ color: theme.colors.textPrimary }} className="text-lg font-semibold mb-1">
							Auto OFF
						</h3>
						<p style={{ color: theme.colors.textSecondary }} className="text-sm mb-3">
							Device turns <span className="font-medium text-[#c9a35f]">OFF</span> when temperature
							drops below this value.
						</p>

						{/* <input
							{...elementProps("TemperaturePanel_EG22_Input")}
							type="number"
							value={autoOff}
							onChange={(e) => {
								console.log("Auto OFF changed:", e.target.value);
								setAutoOff(e.target.value);
								setErrors((prev) => ({ ...prev, autoOff: undefined }));
							}}
							placeholder="e.g. 22"
							maxLength={2}
							style={
								!errors.autoOff
									? { backgroundColor: theme.colors.card3, color: theme.colors.textPrimary }
									: {}
							}
							className={`w-full rounded-xl px-4 py-3 text-sm outline-none transition ${
								errors.autoOff
									? "bg-red-50 border border-red-300 text-red-700 placeholder-red-300"
									: "border border-transparent focus:border-[#c9a35f]"
							}`}
						/> */}

						<input
							{...elementProps("TemperaturePanel_EG22_Input")}
							type="text"
							inputMode="numeric"
							value={autoOff}
							onChange={(e) => {
								const val = e.target.value.replace(/[^0-9]/g, "");
								console.log("Auto OFF changed:", val);
								setAutoOff(val);
								setErrors((prev) => ({ ...prev, autoOff: undefined }));
							}}
							placeholder="e.g. 22"
							maxLength={2}
							style={
								!errors.autoOff
									? { backgroundColor: theme.colors.card2, color: theme.colors.textPrimary }
									: {}
							}
							className={`w-full rounded-xl px-4 py-3 text-sm outline-none transition ${
								errors.autoOff
									? "bg-red-50 border border-red-300 text-red-700 placeholder-red-300"
									: "border border-transparent focus:border-[#c9a35f]"
							}`}
						/>

						{errors.autoOff ? (
							<p className="text-xs text-red-500 mt-1">{errors.autoOff}</p>
						) : (
							<p style={{ color: theme.colors.textSecondary }} className="text-xs mt-1">
								Value must be between <span className="text-[#c9a35f] font-medium">16</span> and{" "}
								<span className="text-[#c9a35f] font-medium">27</span> °C, and at least 3 °C below the
								Auto ON value.
							</p>
						)}
					</div>
				</div>
			)}
			{isMobile && (
				<div className="sticky bottom-[10px] ">
					<button
						onClick={handleSave}
						disabled={isSaveDisabled}
						className={`w-full py-3 rounded-full transition ${
							isSaveDisabled
								? "bg-gray-300 text-gray-500 cursor-not-allowed"
								: "bg-[#c9a35f] text-white"
						}`}
					>
						{saving ? "Saving…" : "Save"}
					</button>
				</div>
			)}
		</div>
	);
};

export default TemperaturePanel;
