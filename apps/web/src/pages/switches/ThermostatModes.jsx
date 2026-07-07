import {
	addPendingSetting,
	AutoModeIcon,
	clearPendingSettings,
	CoolModeIcon,
	HeatModeIcon,
	saveConsole,
	SERVER,
	SETTINGS_KEY,
	THERMO_MODE_STATUS,
	thermoStatSettings,
	updateDeviceSettings,
	VentModeIcon,
	elementProps,
	toastShow,
	setSettingsInfo,
} from "@packages/shared";
import { useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { sendSocketIOMessage } from "@packages/shared/src/commonService/messageTransfer/sendSocketIOMessage";
import { FONT } from "../../config/fontConfig";
import { createHoverHandlers } from "../../utils/hoverEffect";

const ThermostatModes = ({
	theme,
	activeMode,
	setActiveMode,
	serial_no,
	onChange,
	settingsDetails,
	switchData,
	connectivity,
	deviceId,
}) => {
	const dispatch = useDispatch();
	const thermoModes = useSelector(
		(state) =>
			state.settings_state?.settings_data[serial_no]?.[switchData?.switch_id || 1]?.hvac_mode_sts,
	);

	// ← removed the stray top-level useHoverEffect(isActive, ...) call;
	// isActive doesn't exist at this scope and hover handlers are now built per-button below

	const THERMOSTAT_MODES = useMemo(
		() => [
			{ key: "cool", label: "Cool", icon: CoolModeIcon, color: theme.colors.blue },
			{ key: "heat", label: "Heat", icon: HeatModeIcon, color: theme.colors.orange },
			{ key: "vent", label: "Vent", icon: VentModeIcon, color: theme.colors.green },
			{ key: "auto", label: "Auto", icon: AutoModeIcon, color: theme.colors.primaryBrand },
		],
		[theme],
	);

	const AVAILABLE_MODES = useMemo(() => {
		if (!switchData?.hvac_mode_options?.length) return THERMOSTAT_MODES;

		const allowedModes = switchData?.hvac_mode_options?.map((m) => m.toLowerCase());

		return THERMOSTAT_MODES.filter((mode) => allowedModes?.includes(mode.key));
	}, [switchData, THERMOSTAT_MODES]);

	const handlePress = async (modeKey) => {
		if (!connectivity) {
			return toastShow("Device is currently offline", "error");
		}
		setActiveMode(modeKey);
		const Modes = { auto: 0, heat: 1, cool: 2, vent: 3 };
		const selectedMode = Modes[modeKey];

		dispatch(
			updateDeviceSettings({
				serial_no,
				relayId: switchData?.switch_id || 1,
				settings: { hvac_mode_sts: selectedMode },
			}),
		);

		try {
			const frameData = { hvac_mode: selectedMode, paramId: 0, setorquery: 1 };
			const { frame, trancact } = await thermoStatSettings(frameData);
			setSettingsInfo({
				deviceId: deviceId,
				paramId: 0,
				key: SETTINGS_KEY.HVAC_MODE,
				value: selectedMode,
			});
			sendSocketIOMessage(frame, serial_no, SERVER, undefined, undefined, [84], trancact, "");
			onChange?.(modeKey);
		} catch (e) {
			saveConsole("error", "AutoFan Setting Update", e);
		}
	};

	return (
		<div
			{...elementProps("ThermostatModes_Container")}
			style={{
				display: "flex",
				flexDirection: "column",
				gap: 10,
			}}
		>
			{/* Top Left Title */}
			<span
				style={{
					fontSize: FONT.BASE,
					fontWeight: "600",
					color: theme.colors.text,
					marginLeft: 4,
				}}
			>
				Modes
			</span>

			{/* Buttons Row */}
			<div
				style={{
					display: "flex",
					flexDirection: "row",
					gap: 12,
				}}
			>
				{AVAILABLE_MODES.map((mode) => {
					const isActive = THERMO_MODE_STATUS[thermoModes] === mode.key;
					const Icon = mode.icon;

					const hoverHandlers = createHoverHandlers(isActive, {
						hoverBg: theme.colors.primaryHover,
						restBg: theme.colors.secondary ?? "#F5F0EB",
					});

					return (
						<button
							key={mode.key}
							{...elementProps(`ThermostatModes_Button_${mode.key}`)}
							onClick={() => handlePress(mode.key)}
							{...hoverHandlers}
							style={{
								flex: 1,
								padding: "20px 0",
								backgroundColor: isActive
									? theme.colors.primaryBrand
									: (theme.colors.secondary ?? "#F5F0EB"),
								borderRadius: 20,
								border: "none",
								cursor: "pointer",
								display: "flex",
								flexDirection: "column",
								alignItems: "center",
								justifyContent: "center",
								gap: 8,
								paddingBlock: 40,
								boxShadow: isActive ? "0 6px 14px rgba(0,0,0,0.15)" : "0 2px 6px rgba(0,0,0,0.08)",
								transition: "all 0.2s ease",
							}}
						>
							<Icon color={isActive ? "#FFF" : mode.color} />
							<span
								style={{
									fontSize: FONT.BASE,
									color: isActive ? "#FFF" : theme.colors.text,
									fontWeight: isActive ? "700" : "500",
								}}
							>
								{mode.label}
							</span>
						</button>
					);
				})}
			</div>
		</div>
	);
};

export default ThermostatModes;
