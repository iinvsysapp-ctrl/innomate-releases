import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
	updateDeviceSettings,
	useTheme,
	elementProps,
	panel_energy_id,
} from "@packages/shared";

import { sendSocketIOMessage } from "@packages/shared/src/commonService/messageTransfer/sendSocketIOMessage";
import { toastShow } from "@packages/shared/src/commonService/toast";
import { FONT } from "../../../config/fontConfig";

const HighVoltagePanel = ({
	serial_no,
	energyId = [],
	connectivity,
	access,
	setTransaction_info,
	setLoading: setParentLoading,
}) => {
	const dispatch = useDispatch();
	const { theme } = useTheme();
	const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

	useEffect(() => {
		const handleResize = () => setIsMobile(window.innerWidth < 768);

		window.addEventListener("resize", handleResize);
		return () => window.removeEventListener("resize", handleResize);
	}, []);

	const settingsDetails = useSelector((state) => state.settings_state.settings_data[serial_no]);

	const [highVoltageToggle, setHighVoltageToggle] = useState(false);
	const [highVoltageValue, setHighVoltageValue] = useState("");
	const [highVoltageError, setHighVoltageError] = useState("");
	const [saving, setSaving] = useState(false);

	useEffect(() => {
		console.log("useEffect settingsDetails:", settingsDetails);
		if (!settingsDetails) return;
		setHighVoltageToggle(!!settingsDetails?.enable_high_volt);
		setHighVoltageValue(
			settingsDetails?.high_volt_thrsh !== undefined && settingsDetails?.high_volt_thrsh !== null
				? String(settingsDetails.high_volt_thrsh)
				: "",
		);
	}, [settingsDetails]);

	const validateHighVoltage = (val) => {
		console.log("validateHighVoltage:", val);
		if (!val) return "Required";
		if (!/^\d+$/.test(val)) return "Only numbers allowed";
		const num = parseInt(val, 10);
		if (num < 231 || num > 275) return "Value must be between 231 and 275";
		return "";
	};

	const handleVoltageChange = (e) => {
		const val = e.target.value.replace(/[^0-9]/g, "");
		console.log("handleVoltageChange:", val);
		setHighVoltageValue(val);
		setHighVoltageError(validateHighVoltage(val));
	};

	const handleToggle = () => {
		console.log("handleToggle clicked", { access, highVoltageToggle });
		if (access != null && access !== "1") {
			console.log("No permission to toggle");
			toastShow("You don't have permission to modify these settings.", "error");
			return;
		}
		setHighVoltageToggle((prev) => {
			console.log("Toggle new value:", !prev);
			return !prev;
		});
	};

	const handleSave = async () => {
		console.log("handleSave triggered");

		// if (!navigator.onLine) {
		// 	toastShow("Please check your internet connection and try again.", "error");
		// 	return;
		// }

		if (!connectivity) {
			console.log("No connectivity");
			toastShow(
				"Device lost connectivity. Please try again once the device is reconnected.",
				"error",
			);
			return;
		}

		if (access != null && access !== "1") {
			console.log("No permission to save");
			toastShow("You don't have permission to modify these settings.", "error");
			return;
		}

		if (
			highVoltageToggle &&
			(!highVoltageValue ||
				isNaN(highVoltageValue) ||
				Number(highVoltageValue) < 231 ||
				Number(highVoltageValue) > 275)
		) {
			console.log("Validation failed:", highVoltageValue);
			toastShow("Please enter a valid high voltage threshold.", "error");
			return;
		}

		const deviceDetails_editedData = {
			enable_high_volt: Number(highVoltageToggle),
			high_volt_thrsh: Number(highVoltageValue),
		};

		console.log("Dispatching updateDeviceSettings:", deviceDetails_editedData);

		dispatch(
			updateDeviceSettings({
				serial_no,
				settings: { ...deviceDetails_editedData },
			}),
		);

		const msgData = {
			low_volt_thrs: settingsDetails?.low_volt_thrs,
			high_volt_thrsh: Number(highVoltageValue),
			enable_low_volt: Number(settingsDetails?.enable_low_volt),
			enable_high_volt: Number(highVoltageToggle),
		};

		console.log("msgData:", msgData);
		console.log("energyId:", energyId);

		try {
			setSaving(true);
			setParentLoading?.(true);

			const { frame, trancact, data } = await panel_energy_id(energyId, msgData);

			console.log("panel_energy_id response:", { frame, trancact, data });

			setTransaction_info?.({ transId: trancact, msg_id: 61, serial_no });

			console.log("Transaction info set:", { trancact, serial_no });

			await sendSocketIOMessage(frame, serial_no, undefined, "", "", 61, trancact, data);

			console.log("Socket message sent", { frame, serial_no, trancact, data });

			toastShow("High voltage threshold value saved", "success");
		} catch (err) {
			console.error("HighVoltage save failed:", err);

			if (!navigator.onLine || err?.message === "Network Error" || err?.name === "NetworkError") {
				toastShow("Please check your internet connection and try again.", "error");
			} else {
				toastShow("Failed to save. Please try again.", "error");
			}
		} finally {
			setSaving(false);
			setParentLoading?.(false);
			console.log("handleSave completed");
		}
	};

	const hasChanged =
		highVoltageToggle !== !!settingsDetails?.enable_high_volt ||
		highVoltageValue !== String(settingsDetails?.high_volt_thrsh ?? "");

	const isSaveDisabled =
		saving || !hasChanged || (highVoltageToggle && (!highVoltageValue || !!highVoltageError));

	return (
		<div {...elementProps("HighVoltagePanel_Container")} className="space-y-6">
			{!isMobile && (
				<div className="flex items-start justify-between">
					<div>
						<h2
							style={{ color: theme.colors.textPrimary, fontSize: FONT.LARGE }}
							className="text-md font-semibold "
						>
							High Voltage Cutoff
						</h2>
						<p style={{ color: theme.colors.textSecondary }} className="text-sm mt-1">
							Set a voltage threshold to automatically disconnect power and prevent damage from high
							voltage.
						</p>
					</div>

					<button
						{...elementProps("HighVoltagePanel_Save_Button")}
						onClick={handleSave}
						disabled={isSaveDisabled}
						className={`px-6 py-2 rounded-full shadow-md transition ${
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
				className="rounded-3xl p-6 flex items-start justify-between gap-4"
			>
				<div className="max-w-xl">
					<h3 className="text-lg font-semibold" style={{ color: theme.colors.textPrimary }}>
						Enable auto cut off during High voltage
					</h3>
					<p style={{ color: theme.colors.textSecondary }} className="text-sm mt-2">
						When the voltage increases above the chosen threshold, the device will automatically cut
						off the supply and turn it back ON only when the voltage is within the desired operating
						range.
					</p>
					<p style={{ color: theme.colors.textSecondary }} className="text-sm mt-3">
						<span className="font-medium">Note:</span> Please consult an appropriate technician
						before modifying this value.
					</p>
				</div>

				<button
					{...elementProps("HighVoltagePanel_Toggle_Button")}
					onClick={handleToggle}
					aria-pressed={highVoltageToggle}
					className={`flex-shrink-0 w-12 h-6 flex items-center rounded-full p-1 transition-colors duration-200 cursor-pointer ${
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

			{highVoltageToggle && (
				<div
					style={{ backgroundColor: theme.colors.card1 }}
					className=" rounded-3xl p-6 transition-all duration-300"
				>
					<h3 className="text-lg font-semibold" style={{ color: theme.colors.textPrimary }}>
						High Voltage Threshold (V)
					</h3>

					<div
						style={{ backgroundColor: theme.colors.card2 }}
						className="flex items-center rounded-2xl px-3 h-10 mt-2"
					>
						<input
							{...elementProps("HighVoltagePanel_EnterVoltageValue_Input")}
							type="text"
							inputMode="numeric"
							placeholder="Enter voltage value"
							value={highVoltageValue}
							onChange={handleVoltageChange}
							maxLength={3}
							className="flex-1 bg-transparent text-sm outline-none"
							style={{ color: theme.colors.textPrimary }}
						/>
						<span className="text-sm text-gray-500">V</span>
					</div>

					{highVoltageError && <p className="text-sm text-red-500 mt-2">{highVoltageError}</p>}

					<p style={{ color: theme.colors.textSecondary }} className="text-sm mt-3">
						Note: Input value must be between <span className="text-[#c9a35f] font-medium">231</span>{" "}
						and <span className="text-[#c9a35f] font-medium">275</span>.
					</p>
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

export default HighVoltagePanel;
