import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
	updateDeviceSettings,
	useTheme,
	elementProps,
	let_quiet_mode,
} from "@packages/shared";

import { sendSocketIOMessage } from "@packages/shared/src/commonService/messageTransfer/sendSocketIOMessage";
import { toastShow } from "@packages/shared/src/commonService/toast";
import { FONT } from "../../../config/fontConfig";

const LedQuietModePanel = ({
	serial_no,
	connectivity,
	access,
	setTransaction_info,
	setLoading: setParentLoading,
}) => {
	const dispatch = useDispatch();
	const { theme } = useTheme();

	const settingsDetails = useSelector((state) => state.settings_state.settings_data[serial_no]);

	const [ledQuietMode, setLedQuietMode] = useState(false);
	const [saving, setSaving] = useState(false);
	const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

	useEffect(() => {
		const handleResize = () => setIsMobile(window.innerWidth < 768);

		window.addEventListener("resize", handleResize);
		return () => window.removeEventListener("resize", handleResize);
	}, []);

	useEffect(() => {
		console.log("useEffect settingsDetails:", settingsDetails);
		if (!settingsDetails) return;

		setLedQuietMode(!!settingsDetails?.dev_led_quiet_mode);
	}, [settingsDetails]);

	const handleToggle = () => {
		console.log("handleToggle clicked", { access, ledQuietMode });

		if (access != null && access !== "1") {
			console.log("No permission to toggle");
			toastShow("You don't have permission to modify these settings.", "error");
			return;
		}

		setLedQuietMode((prev) => {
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
			toastShow("Device lost connectivity. Please try again once reconnected.", "error");
			return;
		}

		if (access != null && access !== "1") {
			console.log("No permission to save");
			toastShow("You don't have permission to modify these settings.", "error");
			return;
		}

		const valueToSend = ledQuietMode ? 1 : 0;

		console.log("Value to send:", valueToSend);

		dispatch(
			updateDeviceSettings({
				serial_no,
				settings: {
					dev_led_quiet_mode: valueToSend,
				},
			}),
		);

		console.log("Dispatched updateDeviceSettings", {
			serial_no,
			dev_led_quiet_mode: valueToSend,
		});

		try {
			setSaving(true);
			setParentLoading?.(true);

			const { frame, trancact, datas } = await let_quiet_mode({
				dev_led_quiet_mode: valueToSend,
			});

			console.log("let_quiet_mode response:", { frame, trancact, datas });

			setTransaction_info?.({
				transId: trancact,
				msg_id: 48,
				serial_no,
			});

			console.log("Transaction info set:", { trancact, serial_no });

			await sendSocketIOMessage(frame, serial_no, undefined, "", "", 48, trancact, datas);

			console.log("Socket message sent", {
				frame,
				serial_no,
				trancact,
				datas,
			});

			toastShow(ledQuietMode ? "LED Quiet Mode Enabled" : "LED Quiet Mode Disabled", "success");
		} catch (err) {
			console.error("LED Quiet Mode save failed:", err);

			// toastShow("Failed to save. Please try again.", "error");
			if (!navigator.onLine || err?.message === "Network Error" || err?.name === "NetworkError") {
				toastShow("Please check your internet connection and try again.", "error");
			} else {
				toastShow("Failed to save. Please try again.", "error");
			}

			if (settingsDetails) {
				console.log("Rollback settings:", settingsDetails);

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
			console.log("handleSave completed");
		}
	};
	const hasChanged = ledQuietMode !== !!settingsDetails?.dev_led_quiet_mode;

	const isSaveDisabled = saving || !hasChanged;

	return (
		<div {...elementProps("LedQuietModePanel_Container")} className="space-y-6">
			{!isMobile && (
				<div className="flex items-start justify-between">
					<div>
						<h2
							style={{ color: theme.colors.textPrimary, fontSize: FONT.LARGE }}
							className="text-md font-semibold "
						>
							LED Quiet Mode
						</h2>
						<p style={{ color: theme.colors.textSecondary }} className="text-sm mt-1">
							Turn off device LEDs for a distraction-free environment.
						</p>
					</div>

					<button
						{...elementProps("LedQuietModePanel_Save_Button")}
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
					<h3 style={{ color: theme.colors.textPrimary }} className="text-lg font-semibold">
						Enable LED Quiet Mode
					</h3>

					<p style={{ color: theme.colors.textSecondary }} className="text-sm mt-2">
						Disables LED indicators on your device for a more comfortable experience, especially
						during sleep.
					</p>

					<p style={{ color: theme.colors.textSecondary }} className="text-sm mt-2">
						Device will continue functioning normally.
					</p>
				</div>

				<button
					{...elementProps("LedQuietModePanel_Toggle_Button")}
					onClick={handleToggle}
					aria-pressed={ledQuietMode}
					className={`flex-shrink-0 w-12 h-6 flex items-center rounded-full p-1 transition-colors duration-200 cursor-pointer ${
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

export default LedQuietModePanel;
