import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { updateDeviceSettings } from "@packages/shared";
import { panel_energy_id } from "@packages/shared";
import { sendSocketIOMessage } from "@packages/shared/src/commonService/messageTransfer/sendSocketIOMessage";
import { toastShow } from "@packages/shared/src/commonService/toast";

/**
 * HighVoltagePanel
 *
 * Props:
 *  - serial_no  : string  – device serial number
 *  - energyId   : number[] – list of energy IC ids (from Object.keys(settingsDetails).filter(!isNaN))
 *  - connectivity: boolean – whether the device is online
 *  - access     : string|null – null = owner, "1" = shared-write, other = read-only
 *  - setTransaction_info : fn(obj) – same setter used in app for retry tracking
 *  - setLoading  : fn(bool) – parent loading state setter (optional)
 */
const HighVoltagePanel = ({
	serial_no,
	energyId = [],
	connectivity,
	access,
	setTransaction_info,
	setLoading: setParentLoading,
}) => {
	const dispatch = useDispatch();

	// ── Redux ──────────────────────────────────────────────────────────────────
	const settingsDetails = useSelector((state) => state.settings_state.settings_data[serial_no]);

	// ── Local state (mirrors SettingConfiguration.js) ─────────────────────────
	const [highVoltageToggle, setHighVoltageToggle] = useState(false);
	const [highVoltageValue, setHighVoltageValue] = useState("");
	const [highVoltageError, setHighVoltageError] = useState("");
	const [saving, setSaving] = useState(false);

	// ── Initialise from Redux once settingsDetails is available ───────────────
	useEffect(() => {
		if (!settingsDetails) return;
		setHighVoltageToggle(!!settingsDetails?.enable_high_volt);
		setHighVoltageValue(
			settingsDetails?.high_volt_thrsh !== undefined && settingsDetails?.high_volt_thrsh !== null
				? String(settingsDetails.high_volt_thrsh)
				: "",
		);
	}, [settingsDetails]);

	// ── Validation (same rules as app) ────────────────────────────────────────
	const validateHighVoltage = (val) => {
		if (!val) return "Required";
		if (!/^\d+$/.test(val)) return "Only numbers allowed";
		const num = parseInt(val, 10);
		if (num < 231 || num > 275) return "Value must be between 231 and 275";
		return "";
	};

	const handleVoltageChange = (e) => {
		const val = e.target.value.replace(/[^0-9]/g, "");
		setHighVoltageValue(val);
		setHighVoltageError(validateHighVoltage(val));
	};

	// ── Toggle handler ────────────────────────────────────────────────────────
	const handleToggle = () => {
		if (access != null && access !== "1") {
			toastShow("You don't have permission to modify these settings.");
			return;
		}
		setHighVoltageToggle((prev) => !prev);
	};

	// ── Save (mirrors handleSave → HighVoltage branch in SettingConfiguration) ─
	const handleSave = async () => {
		// 1. Connectivity guard (same as app)
		if (!connectivity) {
			toastShow("Device lost connectivity. Please try again once the device is reconnected.");
			return;
		}

		// 2. Permission guard
		if (access != null && access !== "1") {
			toastShow("You don't have permission to modify these settings.");
			return;
		}

		// 3. Validation when toggle is ON
		if (
			highVoltageToggle &&
			(!highVoltageValue ||
				isNaN(highVoltageValue) ||
				Number(highVoltageValue) < 231 ||
				Number(highVoltageValue) > 275)
		) {
			toastShow("Please enter a valid high voltage threshold.");
			return;
		}

		// 4. Optimistic Redux update (same as app)
		const deviceDetails_editedData = {
			enable_high_volt: Number(highVoltageToggle),
			high_volt_thrsh: Number(highVoltageValue),
		};
		dispatch(
			updateDeviceSettings({
				serial_no,
				settings: { ...deviceDetails_editedData },
			}),
		);

		// 5. Build frame and send to device via socket (same as app's panel_energy_id path)
		const msgData = {
			low_volt_thrs: settingsDetails?.low_volt_thrs,
			high_volt_thrsh: Number(highVoltageValue),
			enable_low_volt: Number(settingsDetails?.enable_low_volt),
			enable_high_volt: Number(highVoltageToggle),
		};

		try {
			setSaving(true);
			setParentLoading?.(true);

			const { frame, trancact, data } = await panel_energy_id(energyId, msgData);

			// Store transaction info for retry tracking (same as app)
			setTransaction_info?.({ transId: trancact, msg_id: 61, serial_no });

			// Send over socket — msg_id 61 matches app usage
			await sendSocketIOMessage(frame, serial_no, undefined, "", "", 61, trancact, data);

			toastShow("High voltage threshold value saved");
		} catch (err) {
			console.error("HighVoltage save failed:", err);
			toastShow("Failed to save. Please try again.");

			// Rollback Redux to server state on failure
			if (settingsDetails) {
				dispatch(
					updateDeviceSettings({
						serial_no,
						settings: JSON.parse(JSON.stringify(settingsDetails)),
					}),
				);
			}
		} finally {
			setSaving(false);
			setParentLoading?.(false);
		}
	};

	// ── Disable Save button logic ─────────────────────────────────────────────
	// Allow save when toggle is OFF (to disable feature), or when toggle is ON
	// and a valid value is entered — mirrors app hasChanges() logic.
	const isSaveDisabled =
		saving || (highVoltageToggle && (!highVoltageValue || !!highVoltageError));

	// ── Render ────────────────────────────────────────────────────────────────
	return (
		<div className="space-y-6">
			{/* Header + Save */}
			<div className="flex items-start justify-between">
				<div>
					<h2 className="text-2xl font-semibold text-[#1f1f1f]">High Voltage Cutoff</h2>
					<p className="text-sm text-gray-500 mt-1">
						Set a voltage threshold to automatically disconnect power and prevent damage from high
						voltage.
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
					<h3 className="text-lg font-semibold text-[#2b2b2b]">
						Enable auto cut off during High voltage
					</h3>
					<p className="text-sm text-gray-500 mt-2">
						When the voltage increases above the chosen threshold, the device will automatically cut
						off the supply and turn it back ON only when the voltage is within the desired operating
						range.
					</p>
					<p className="text-sm text-gray-500 mt-3">
						<span className="font-medium">Note:</span> Please consult an appropriate technician
						before modifying this value.
					</p>
				</div>

				{/* Toggle switch */}
				<button
					onClick={handleToggle}
					aria-pressed={highVoltageToggle}
					className={`flex-shrink-0 w-12 h-6 flex items-center rounded-full p-1 transition-colors duration-200 ${
						highVoltageToggle ? "bg-[#c9a35f]" : "bg-gray-300"
					}`}
				>
					<div
						className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
							highVoltageToggle ? "translate-x-6" : "translate-x-0"
						}`}
					/>
				</button>
			</div>

			{/* Input Card — visible only when toggle is ON */}
			{highVoltageToggle && (
				<div className="bg-[#f6f6f6] rounded-3xl p-6 transition-all duration-300">
					<h3 className="text-lg font-semibold text-[#2b2b2b] mb-4">High Voltage Threshold (V)</h3>

					<div className="flex items-center bg-[#eaeaea] rounded-xl px-4 py-3">
						<input
							type="text"
							inputMode="numeric"
							placeholder="Enter voltage value"
							value={highVoltageValue}
							onChange={handleVoltageChange}
							maxLength={3}
							className="flex-1 bg-transparent text-sm text-[#323232] outline-none"
						/>
						<span className="text-sm text-gray-500 ml-2">V</span>
					</div>

					{highVoltageError && <p className="text-sm text-red-500 mt-2">{highVoltageError}</p>}

					<p className="text-sm text-gray-500 mt-3">
						Note: Input value must be between <span className="text-[#c9a35f] font-medium">231</span>{" "}
						and <span className="text-[#c9a35f] font-medium">275</span>.
					</p>
				</div>
			)}
		</div>
	);
};

export default HighVoltagePanel;
