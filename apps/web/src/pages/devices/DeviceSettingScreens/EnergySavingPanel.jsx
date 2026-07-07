import { useState, useMemo, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toastShow } from "@packages/shared/src/commonService/toast";
import { Energy_Saving_Config } from "@packages/shared/src/commonService/commonConfiguration/commonConstants";
import {
	Energy_Configuration_Feature,
	updateDeviceSettings,
	useTheme,
	elementProps,
	auto_OnOff_Temperature,
	DialogService,
} from "@packages/shared";
import { sendSocketIOMessage } from "@packages/shared/src/commonService/messageTransfer/sendSocketIOMessage";
import { FONT } from "../../../config/fontConfig";

const modes = [
	{
		id: 1,
		configKey: "E_Mode1",
		title: `Upto ${Energy_Saving_Config.E_Mode1.percent}% Saving`,
		subtitle: "Less Cooling",
	},
	{
		id: 2,
		configKey: "E_Mode2",
		title: `Upto ${Energy_Saving_Config.E_Mode2.percent}% Saving`,
		subtitle: "Moderate Cooling",
	},
	{
		id: 3,
		configKey: "E_Mode3",
		title: `Upto ${Energy_Saving_Config.E_Mode3.percent}% Saving`,
		subtitle: "Proper Cooling",
	},
];

const EnergySavingPanel = ({
	serial_no,
	connectivity,
	access,
	setLoading: setParentLoading,
}) => {
	const dispatch = useDispatch();

	// const currentMode = useSelector(
	// 	(state) => state.settings_state?.settings_data?.[serial_no]?.energy_config_mode ?? 0,
	// );
	const settingsDetails = useSelector(
		(state) => state.settings_state?.settings_data?.[serial_no],
	);

	const currentMode = settingsDetails?.energy_config_mode ?? 0;

	const [enabled, setEnabled] = useState(currentMode !== 0);
	const [selectedMode, setSelectedMode] = useState(currentMode !== 0 ? currentMode : 1);
	const [saving, setSaving] = useState(false);
	const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

	useEffect(() => {
		const handleResize = () => setIsMobile(window.innerWidth < 768);

		window.addEventListener("resize", handleResize);
		return () => window.removeEventListener("resize", handleResize);
	}, []);

	const disableTemperatureModeForEnergySaving = async () => {
		const data = {
			high_temp_thrs: Number(settingsDetails?.high_temp_thrs),
			auto_onoff_enable: false,
			sch_ovr_auto_onoff: settingsDetails?.sch_ovr_auto_onoff ?? false,
			low_temp_thrs: Number(settingsDetails?.low_temp_thrs),
			setorquery: 1,
		};
		const { frame } = await auto_OnOff_Temperature(data);
		sendSocketIOMessage(frame, serial_no);
		dispatch(updateDeviceSettings({ serial_no, settings: { auto_onoff_enable: false } }));
	};

	const checkTempMode_forEnergySaving = () => {
		return new Promise((resolve) => {
			if (settingsDetails?.auto_onoff_enable) {
				DialogService.show({
					model: 3,
					title: "Temperature Based ON/OFF",
					desc:
						"Temperature-based Auto ON/OFF is currently active. To enable Energy Saving Mode, it must be disabled first. Do you want to continue?",
					but1Text: "No",
					but2Text: "Yes",
					but1Func: () => resolve(false),
					but2Func: async () => {
						await disableTemperatureModeForEnergySaving();
						resolve(true);
					},
				});
			} else {
				resolve(true);
			}
		});
	};

	const handleSave = async () => {
		console.log("EnergySaving Save Clicked", {
			serial_no,
			enabled,
			selectedMode,
			connectivity,
			access,
		});

		if (!connectivity) {
			toastShow(
				"Device lost connectivity. Please try again once the device is reconnected.",
				"error",
			);
			return;
		}

		if (access != null && access !== "1") {
			toastShow("You don't have permission to modify these settings.", "error");
			return;
		}

		const isProceed = await checkTempMode_forEnergySaving();
		if (!isProceed) return;

		try {
			setSaving(true);
			setParentLoading?.(true);

			let finalConfig;
			if (!enabled) {
				finalConfig = Energy_Saving_Config.E_Default;
			} else {
				const configKey = `E_Mode${selectedMode}`;
				finalConfig = Energy_Saving_Config[configKey];
			}

			console.log("Final Energy Config:", finalConfig);

			dispatch(
				updateDeviceSettings({
					serial_no,
					settings: {
						energy_config_mode: finalConfig.energy_config_mode,
					},
				}),
			);

			const { frame } = await Energy_Configuration_Feature({
				serial_no,
				...finalConfig,
			});

			console.log("Encoded Frame:", frame);

			sendSocketIOMessage(frame, serial_no, undefined, undefined, undefined, 69, "", "");

			toastShow("Energy saving mode updated successfully.", "success");
		} catch (err) {
			console.error("EnergySaving save failed:", err);
			toastShow("Failed to save. Please try again.", "error");
		} finally {
			setSaving(false);
			setParentLoading?.(false);
		}
	};

	const { theme } = useTheme();

	const hasChanged =
		enabled !== (currentMode !== 0) || (enabled && selectedMode !== currentMode);

	const isSaveDisabled = saving || !hasChanged || (enabled && !selectedMode);

	const modeDescription = useMemo(() => {
		if (!enabled) return null;
		const descriptions = {
			1: "AC will be kept turned ON for first 30 mins followed by alternate OFF and ON for 30 mins and 15 mins respectively. (Upto 60% saving)",
			2: "AC will be kept turned ON for first 40 mins followed by alternate OFF and ON for 15 mins and 15 mins respectively. (Upto 40% saving)",
			3: "AC will be kept turned ON for first 50 mins followed by alternate OFF and ON for 7 mins and 15 mins respectively. (Upto 20% saving)",
		};
		return descriptions[selectedMode] ?? null;
	}, [enabled, selectedMode]);

	return (
		<div {...elementProps("EnergySavingPanel_Container")} className="space-y-8">
			{!isMobile && (
				<div className="flex items-start justify-between">
					<div>
						<h2
							style={{ color: theme.colors.textPrimary, fontSize: FONT.LARGE }}
							className="text-md font-semibold "
						>
							Energy Saving
						</h2>
						<p style={{ color: theme.colors.textSecondary }} className="text-sm mt-1">
							Save energy without compromising comfort. Select an AC operating profile based on your
							preference.
						</p>
					</div>

					<button
						{...elementProps("EnergySavingPanel_Save_Button")}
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
				className="rounded-3xl p-6 flex items-start justify-between"
				style={{ backgroundColor: theme.colors.card1 }}
			>
				<div className="max-w-xl">
					<h3
						style={{ color: theme.colors.textPrimary }}
						className="text-lg font-semibold text-[#2b2b2b]"
					>
						Energy Saving Modes
					</h3>
					<p style={{ color: theme.colors.textSecondary }} className="text-sm mt-2">
						sZephyr helps AC save energy without compromising comfort. Select the AC operating
						profile below based on your preference. Selected mode will be applicable for all
						schedules and instant On.
					</p>
				</div>

				<button
					{...elementProps("EnergySavingPanel_Button2")}
					onClick={() => {
						console.log("Toggle Energy Saving:", !enabled);
						setEnabled((prev) => !prev);
					}}
					className={`flex-shrink-0 w-12 h-6 flex items-center rounded-full p-1 transition cursor-pointer ${
						enabled ? "bg-[#c9a35f]" : "bg-gray-300"
					}`}
				>
					<div
						className={`bg-white w-4 h-4 rounded-full shadow-md transform transition ${
							enabled ? "translate-x-6" : "translate-x-0"
						}`}
					/>
				</button>
			</div>

			{enabled && (
				<div
					style={{ backgroundColor: theme.colors.card1 }}
					className="rounded-3xl p-4 sm:p-6 space-y-4 sm:space-y-6 transition-all duration-300"
				>
					<h3
						style={{ color: theme.colors.textPrimary }}
						className="text-lg sm:text-xl font-semibold"
					>
						Mode Selection
					</h3>

					<div className="grid grid-cols-1 sm:grid-cols-2 lg:flex lg:flex-row gap-3 sm:gap-4 lg:gap-6">
						{modes.map((mode) => {
							const isActive = selectedMode === mode.id;

							return (
								<div
									key={mode.id}
									onClick={() => {
										console.log("Mode Selected:", mode.id);
										setSelectedMode(mode.id);
									}}
									className={`flex-1 cursor-pointer rounded-2xl p-6 text-center transition-all ${
										isActive
											? "bg-[#EFE4CF] border border-[#c9a35f] shadow-sm"
											: "bg-[#F8F6F2] hover:bg-[#f1ede6]"
									}`}
								>
									<p className="text-sm text-gray-600">{mode.title}</p>

									<div className="relative mx-auto my-4 w-12 h-12 flex items-center justify-center">
										<div
											className={`w-12 h-12 flex items-center justify-center rounded-full ${
												isActive ? "bg-[#c9a35f]" : "bg-gray-300"
											}`}
										>
											<svg
												xmlns="http://www.w3.org/2000/svg"
												viewBox="0 0 24 24"
												fill="white"
												className="w-5 h-5"
											>
												<path d="M13 2L3 14h7v8l10-12h-7z" />
											</svg>
										</div>

										{isActive && (
											<div className="absolute -top-1 -right-1 w-5 h-5 bg-[#c9a35f] rounded-full flex items-center justify-center border-2 border-white">
												<span className="text-white text-xs">✓</span>
											</div>
										)}
									</div>

									<p className={`text-sm font-medium ${isActive ? "text-[#1f1f1f]" : "text-gray-500"}`}>
										{mode.subtitle}
									</p>
								</div>
							);
						})}
					</div>

					{modeDescription && (
						<div className="flex items-start gap-2 text-sm text-gray-500">
							<span className="w-4 h-4 flex items-center justify-center rounded-full border border-[#c9a35f] text-[#c9a35f] text-[10px] font-semibold mt-0.5">
								i
							</span>
							<p style={{ color: theme.colors.textSecondary }}>{modeDescription}</p>
						</div>
					)}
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

export default EnergySavingPanel;
