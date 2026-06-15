import { useState, useEffect, useRef, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
	getAllSwitchDetails_Temp,
	saveConsole,
	setSwitchesDetails_Temp,
	updateDeviceSettings,
	useTheme,
	apiService,
	elementProps,
} from "@packages/shared";
import { toastShow } from "@packages/shared/src/commonService/toast";
import { PRODUCT_TYPE } from "@packages/shared/src/commonService/commonConfiguration/commonConstants";
import { socketEmit_Events } from "../../../InstantSocket/InstantSocketIntialize";
import { FONT } from "../../../config/fontConfig";

const EnergyMonitorPanel = ({
	serial_no,
	connectivity,
	access,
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

	const [energyMonitorToggle, setEnergyMonitorToggle] = useState(
		settingsDetails?.periodic_on_off ?? false,
	);
	const [saving, setSaving] = useState(false);

	const lastToastRef = useRef({ message: null, ts: 0 });

	const showToast = useCallback((message, type = "error") => {
		const now = Date.now();
		if (lastToastRef.current.message === message && now - lastToastRef.current.ts < 1500) {
			return;
		}
		lastToastRef.current = { message, ts: now };
		toastShow(message, type);
	}, []);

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
		toastShownRef.current = false;

		if (!connectivity) {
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

	const hasChanged = energyMonitorToggle !== (settingsDetails?.periodic_on_off ?? false);

	const isSaveDisabled = saving || !hasChanged;

	return (
		<div {...elementProps("EnergyMonitorPanel_Container")} className="space-y-6">
			{!isMobile && (
				<div className="flex items-start justify-between">
					<div>
						<h2
							style={{ color: theme.colors.textPrimary, fontSize: FONT.LARGE }}
							className="text-md font-semibold "
						>
							Energy Monitor
						</h2>
						<p style={{ color: theme.colors.textSecondary }} className="text-sm mt-1">
							Enable periodic collection of voltage, current, and power readings.
						</p>
					</div>

					<button
						{...elementProps("EnergyMonitorPanel_SaveButton")}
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
						Enable energy monitoring
					</h3>

					<p style={{ color: theme.colors.textSecondary }} className="text-sm mt-2">
						When enabled, the device will automatically collect and update voltage, current, and
						power readings at regular intervals. You can view these readings in real-time to monitor
						your electrical system's performance.
					</p>

					<p style={{ color: theme.colors.textSecondary }} className="text-sm mt-3">
						<span className="font-medium">Note:</span> The readings provide approximate insights with
						~50% accuracy.
					</p>
				</div>

				<button
					{...elementProps("EnergyMonitorPanel_Toggle_Button")}
					onClick={handleToggle}
					aria-pressed={energyMonitorToggle}
					className={`shrink-0 w-12 h-6 flex items-center rounded-full p-1 transition-colors duration-200 cursor-pointer ${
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

export default EnergyMonitorPanel;
