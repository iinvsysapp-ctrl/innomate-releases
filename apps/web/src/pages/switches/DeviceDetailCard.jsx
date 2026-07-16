import {
	ArrowIcon,
	CircleEnergyIcon,
	DurationIcon,
	IR_ControlSvg,
	LockIcon,
	MotionSensor_SVG,
	MultiSensor_SVG,
	NoConnection,
	TemperatureIcon,
	WaterTank_SVG,
	elementProps,
	EcoModeIcon,
	SleepIcon,
	ValveIcon,
	WarningIcon,
	AutoFanIcon,
} from "@packages/shared";
import useBreakpoint from "../../hooks/useBreakpoint";
import Loader from "../../utils/Loader";
import { FONT } from "../../config/fontConfig";
import { useSelector } from "react-redux";
import { fanControlConfig } from "@packages/shared/src/commonService/commonConfiguration/commonConstants";
import ThermostatGauge from "../../components/switchInfo/ThermostatGauge";
import HighWaterLevelSVG from "@packages/shared/src/commonAssets/sensor_type/HighWaterLevelSVG";
import LowWaterLevelSVG from "@packages/shared/src/commonAssets/sensor_type/LowWaterLevelSVG";
import DefaultWaterLevelSVG from "@packages/shared/src/commonAssets/sensor_type/DefaultWaterLevelSVG";
import { getThermostatBadges } from "@packages/shared/src/switchInfo_module";
import ToggleSwitch from "../../components/common/on_off/on_off_toggle";

// ── Badge pill — web port of mobile's BadgePill ────────────────────────────
const BadgePill = ({ badge }) => (
	<div
		style={{
			display: "flex",
			alignItems: "center",
			padding: "8px 12px",
			backgroundColor: badge.bg,
			borderRadius: 20,
			marginRight: 6,
			marginBottom: 8,
		}}
	>
		{badge.Icon ? <badge.Icon width={12} height={12} color={badge.color} /> : null}
		<span
			style={{
				fontSize: 10,
				color: badge.color,
				fontWeight: 700,
				letterSpacing: 0.8,
				marginLeft: 5,
			}}
		>
			{badge.label}
		</span>
	</div>
);

const DeviceDetailCard = ({
	theme,
	BRAND,
	connectivity,
	isLoading,
	switchImageUrl,
	selectedSwitch,
	panelInfo,
	deviceData,
	energySavingMode,
	autoOnoffEnable,
	onOffStatus,
	handleOnOff,
	appLockOn,
	canControl,
	isFan,
	isDimmer,
	localLevel,
	isProcessing,
	energyConsumed,
	handleNavigateAnalytics,
	serial_no,
	relayId,
	product_id,
	currentSwitch,
	activeMode,
	showMetrics,
	settingsDetails,
	// ── new: opens SetTemperatureModal ───────────────────────────────────────
	onTempBadgePress,
}) => {
	const sense_type = selectedSwitch?.sense_type?.[0] ?? 0;
	const floatSettings = useSelector(
		(state) => state.settings_state?.settings_data[serial_no][relayId] ?? {},
	);
	const suppoted_sensors_relay = selectedSwitch?.is_sense_sup;
	const width = useBreakpoint();
	const isDesktop = width >= 768;

	const AppswitchLockStaus = useSelector(
		(state) => state.settings_state.settings_data?.[serial_no]?.[relayId],
	);

	const periodicStatus = useSelector(
		(state) => state.deviceStatus_state.periodic_data[serial_no]?.[relayId],
	);

	// ── Thermostat temperature logic — mirrors mobile DeviceDetailCard ────────
	// switchSetting = settingsDetails per relayId (same as mobile's switchSetting)
	const switchSetting = settingsDetails?.[relayId] ?? {};

	const room_temp = useSelector(
		(s) => s.deviceStatus_state?.periodic_data?.[serial_no]?.[relayId]?.room_temp ?? 0,
	);
	const setPointStatus = switchSetting?.setpoint_sts ?? 0;

	// mobile: useSetTemp = display_temp_sel_sts === undefined
	const useSetTemp =
		switchSetting?.display_temp_sel_sts === undefined ||
		switchSetting?.display_temp_sel_sts == false ||
		switchSetting?.display_temp_sel_sts == 0;
	const thermoTemp = useSetTemp ? setPointStatus : room_temp;
	const displayTemp = useSetTemp ? "SET TEMPERATURE" : "ROOM TEMPERATURE";

	const thermoModes = switchSetting?.hvac_mode_sts;

	const tempStatus = periodicStatus?.temperQueryStatus ? periodicStatus?.temp : null;

	const tempAvailable = connectivity && tempStatus !== null && tempStatus != 255;

	const mobileCardOpacity = !isDesktop && !connectivity ? 0.3 : 1;
	const desktopFieldOpacity = isDesktop && !connectivity ? 0.3 : 1;

	const isThermostat = product_id == "9";
	// A thermostat exposes a power On/Off toggle only when the on/off feature is
	// present in its data (server maps on_off_sts -> "onOff"); normal switches
	// keep their existing on/off toggle. Gate on presence, not truthiness, so an
	// off thermostat still shows the toggle.
	const thermoOnOff = currentSwitch?.onOff ?? currentSwitch?.on_off_sts;
	const thermoHasOnOff =
		isThermostat &&
		(currentSwitch?.onOff !== undefined || currentSwitch?.on_off_sts !== undefined);
	const showOnOffToggle =
		connectivity && (thermoHasOnOff || (!isThermostat && onOffStatus !== undefined));
	const onOffToggleActive = thermoHasOnOff ? !!thermoOnOff : onOffStatus;

	// ── Badge flags — mirrors mobile DeviceDetailCard exactly ─────────────────
	const valveOpen = switchSetting?.cooling_valve_sts;
	const lowTemp = switchSetting?.low_temp_protect_sts;
	const autoFan = switchSetting?.auto_fan;
	const sleepMode = switchSetting?.sleep_mode_sts;
	const lockOn = switchSetting?.lock_on;
	const ecomode = switchSetting?.eco_mode_sts;
	const buttonLock = switchSetting?.button_lock_sts;

	const badges = getThermostatBadges({
		energySavingMode,
		sleepMode,
		autoOnoffEnable,
		valveOpen,
		lockOn,
		lowTemp,
		autoFan,
		ecomode,
		buttonLock,
		theme,
	});

	const isTabletUp = width >= 640;

	const showBadgesInline = isTabletUp || badges.length <= 2;
	const showBadgesBelow = !isTabletUp && badges.length > 2;

	return (
		<div
			{...elementProps("DeviceDetailCard_Container")}
			className="relative"
			style={{ borderRadius: isDesktop ? 56 : 28 }}
		>
			{/* Card surface */}
			<div
				style={{
					borderRadius: isDesktop ? 56 : 28,
					background: theme.colors.card1,
					display: "flex",
					flexDirection: "column",
					minHeight: isDesktop ? 250 : 200,
					overflow: "hidden",
				}}
			>
				<div style={{ display: "flex", minHeight: isDesktop ? 250 : 200, position: "relative" }}>
					{/* Mobile disconnect overlay */}
					{!isDesktop && !connectivity && (
						<div className="absolute inset-0 z-20 flex flex-row items-center justify-center gap-2 pointer-events-none">
							<NoConnection color={theme.colors.red} />
							<p className="font-semibold" style={{ color: theme.colors.red, fontSize: FONT.BASE }}>
								Device Connection lost
							</p>
						</div>
					)}

					{/* ── LEFT: image / gauge panel ──────────────────────────── */}
					<div
						className="flex flex-col items-center justify-center relative shrink-0"
						style={{
							width: isDesktop ? "clamp(140px, 42%, 300px)" : "45%",
							minHeight: isDesktop ? 280 : 200,
							background: isDesktop ? theme.colors.card2 : "transparent",
							padding: isDesktop ? 24 : "20px 16px",
						}}
					>
						{isLoading && <Loader background={isDesktop} />}

						{isThermostat ? (
							<>
								{/* Gauge — receives real temperature, same as mobile */}
								<ThermostatGauge
									temperature={thermoTemp}
									connectivity={connectivity}
									theme={theme}
									activeMode={thermoModes}
									displayTemp={displayTemp}
								/>

								{/* "Set Temp °C" pill — mirrors mobile onTempBadgePress pill */}
								{connectivity && (
									<button
										{...elementProps("DeviceDetailCard_SetTempButton")}
										onClick={onTempBadgePress}
										style={{
											display: "flex",
											alignItems: "center",
											gap: 5,
											marginTop: 16,
											backgroundColor: "rgba(201,149,42,0.10)",
											border: "1px solid rgba(201,149,42,0.28)",
											borderRadius: 20,
											padding: "5px 12px",
											cursor: "pointer",
											transition: "background 0.15s, transform 0.1s",
										}}
										onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(201,149,42,0.18)")}
										onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(201,149,42,0.10)")}
										onMouseDown={(e) => (e.currentTarget.style.transform = "scale(0.97)")}
										onMouseUp={(e) => (e.currentTarget.style.transform = "scale(1)")}
									>
										<TemperatureIcon width={12} height={12} color={theme.colors.primaryBrand} />
										<span
											style={{
												fontSize: 12,
												color: theme.colors.primaryBrand,
												fontWeight: 500,
												fontFamily: "system-ui, sans-serif",
											}}
										>
											Set Temp °C
										</span>
										<ArrowIcon
											direction="right"
											width={9}
											height={9}
											color={theme.colors.primaryBrand}
										/>
									</button>
								)}
							</>
						) : (
							<img
								src={switchImageUrl}
								alt="device"
								style={{
									width: "100%",
									maxWidth: isDesktop ? 160 : 140,
									height: "auto",
									maxHeight: isDesktop ? 160 : 180,
									objectFit: "contain",
									opacity: connectivity ? 1 : 0.35,
								}}
							/>
						)}

						{/* Desktop disconnect overlay */}
						{isDesktop && !connectivity && (
							<div
								className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2"
								style={{ background: "rgba(0,0,0,0.04)" }}
							>
								<NoConnection color={theme.colors.red} size={40} />
								<p
									className="font-semibold text-center px-3"
									style={{ color: theme.colors.red, fontSize: FONT.BASE }}
								>
									Device Connection lost
								</p>
							</div>
						)}
					</div>

					{/* ── RIGHT: info panel ──────────────────────────────────── */}
					<div
						className="flex flex-col justify-between gap-3 min-w-0"
						style={{
							flex: 1,
							padding: isDesktop ? 20 : 12,
							opacity: mobileCardOpacity,
						}}
					>
						{/* Name + badge + toggle */}
						<div
							className="flex items-start justify-between gap-2"
							style={{ opacity: desktopFieldOpacity }}
						>
							<div className="min-w-0 flex-1">
								<h2
									className="font-bold leading-tight truncate"
									style={{ color: theme.colors.textPrimary, fontSize: FONT.SCREENTITLE }}
								>
									{selectedSwitch?.switch_name || "Device"}
								</h2>
								<p
									className="mt-0.5 font-bold truncate"
									style={{ color: theme.colors.textSecondary, fontSize: FONT.BASE }}
								>
									{currentSwitch?.switch_type}
								</p>
								<p
									className="mt-0.5 font-semibold truncate"
									style={{ color: theme.colors.textSecondary, fontSize: FONT.BASE }}
								>
									{panelInfo?.name || deviceData?.name}
								</p>
								{currentSwitch?.sense_type?.includes(1) &&
									currentSwitch?.is_sense_sup &&
									(floatSettings?.float_status ? (
										<span style={{ color: "#f44444", fontWeight: 700, fontSize: "24px" }}>LOW</span>
									) : (
										<span style={{ color: "#4ade80", fontWeight: 700, fontSize: "24px" }}>FULL</span>
									))}
								{energySavingMode ? (
									<div
										className="mt-2 flex items-center w-fit rounded-2xl px-3 py-1.5"
										style={{ backgroundColor: theme.colors.greenLight }}
									>
										<CircleEnergyIcon />
										<span
											className="ml-1.5 font-semibold"
											style={{ color: theme.colors.green, fontSize: FONT.SMALL }}
										>
											Energy Saving
										</span>
									</div>
								) : autoOnoffEnable ? (
									<div
										className="mt-2 flex items-center w-fit rounded-2xl px-3 py-1.5"
										style={{ backgroundColor: theme.colors.blueVeryLight }}
									>
										<TemperatureIcon />
										<span
											className="ml-1.5 font-semibold"
											style={{ color: theme.colors.blue, fontSize: FONT.SMALL }}
										>
											Temperature Mode
										</span>
									</div>
								) : sense_type == 1 && suppoted_sensors_relay ? (
									<div
										className="mt-2 flex items-center w-fit rounded-2xl px-3 py-1.5"
										style={{ backgroundColor: theme.colors.blueVeryLight }}
									>
										<WaterTank_SVG size={30} />

										<span
											className="ml-1.5 font-semibold"
											style={{ color: theme.colors.blue, fontSize: FONT.SMALL }}
										>
											Floot Sensor Connected
										</span>
									</div>
								) : sense_type == 2 && suppoted_sensors_relay ? (
									<div
										className="mt-2 flex items-center w-fit rounded-2xl px-3 py-1.5"
										style={{ backgroundColor: theme.colors.blueVeryLight }}
									>
										<MotionSensor_SVG />
										<span
											className="ml-1.5 font-semibold"
											style={{ color: theme.colors.blue, fontSize: FONT.SMALL }}
										>
											Motion Sensor Connected
										</span>
									</div>
								) : sense_type == 3 && suppoted_sensors_relay ? (
									<div
										className="mt-2 flex items-center w-fit rounded-2xl px-3 py-1.5"
										style={{ backgroundColor: theme.colors.blueVeryLight }}
									>
										<IR_ControlSvg size={30} />
										<span
											className="ml-1.5 font-semibold"
											style={{ color: theme.colors.blue, fontSize: FONT.SMALL }}
										>
											IR Sensor Connected
										</span>
									</div>
								) : sense_type == 4 && suppoted_sensors_relay ? (
									<div
										className="mt-2 flex items-center w-fit rounded-2xl px-3 py-1.5"
										style={{ backgroundColor: theme.colors.blueVeryLight }}
									>
										<MultiSensor_SVG />
										<span
											className="ml-1.5 font-semibold"
											style={{ color: theme.colors.blue, fontSize: FONT.SMALL }}
										>
											Multi Sensor Connected
										</span>
									</div>
								) : null}

								{/* ── Inline badges (≤2) — mirrors mobile placement ──────── */}
								{showBadgesInline && badges.length > 0 && (
									<div className="flex flex-wrap mt-2.5">
										{badges.map((b) => (
											<BadgePill key={b.key} badge={b} />
										))}
									</div>
								)}

								{/* Temperature reading for product 6 */}
								{(product_id == "6" || product_id == "1") && showMetrics && (
									<p
										style={{
											fontSize: "clamp(36px, 8vw, 40px)",
											color: theme.colors.primaryBrand,
											opacity: tempAvailable ? 1 : 0.7,
											fontWeight: 600,
											margin: 0,
										}}
									>
										{tempAvailable ? `${tempStatus}°C` : "--°C"}
									</p>
								)}
							</div>

							{/* Toggle — desktop */}
							<div className="hidden md:flex flex-col items-center gap-1.5 shrink-0">
								{showOnOffToggle && (
									<ToggleSwitch
										theme={theme}
										isOn={onOffStatus}
										onToggle={handleOnOff}
										loading={isLoading}
										connectivity={connectivity}
										appSwitchLock={appLockOn || !canControl}
									/>
								)}
								{appLockOn && (
									<span title="App switch locked">
										<LockIcon color={theme.colors.textSecondary} />
									</span>
								)}
							</div>
						</div>

						{/* Level badge (fan / dimmer) */}
						{(isFan || isDimmer) && (
							<div style={{ opacity: desktopFieldOpacity }}>
								<p
									className="font-black leading-none mb-0.5"
									style={{ color: BRAND, fontSize: isDesktop ? "clamp(24px, 2.6vw, 30px)" : 26 }}
								>
									{isDimmer ? `${localLevel}%` : fanControlConfig(localLevel)}
								</p>
								<p
									className="text-[10px] font-bold uppercase tracking-[0.15em] mt-2"
									style={{ color: BRAND }}
								>
									{isDimmer ? "BRIGHTNESS" : "SPEED LEVEL"}
								</p>
							</div>
						)}

						{/* Toggle — mobile */}
						<div className="md:hidden flex flex-col items-start gap-1.5 shrink-0 mt-3">
							{showOnOffToggle && (
								<ToggleSwitch
									theme={theme}
									isOn={onOffStatus}
									onToggle={handleOnOff}
									loading={isLoading}
									connectivity={connectivity}
									appSwitchLock={appLockOn || !canControl}
								/>
							)}
							{appLockOn && (
								<span title="App switch locked">
									<LockIcon color={theme.colors.textSecondary} />
								</span>
							)}
						</div>

						{/* Active today strip — non-thermostat only */}
						{!isThermostat && (
							<div
								className="hidden md:flex items-center justify-between p-3 rounded-[36px] flex-wrap gap-2"
								style={{
									background: theme.colors.card1 || "#F5F0E8",
									opacity: isDesktop && !connectivity ? 1 / mobileCardOpacity : 1,
								}}
							>
								<div className="flex items-center gap-2">
									<DurationIcon height={25} color={theme.colors.green} />
									<div>
										<p
											className="font-bold"
											style={{ color: theme.colors.textPrimary, fontSize: FONT.BASE }}
										>
											Active Today
										</p>
										<p
											className="font-extrabold"
											style={{ fontSize: FONT.BASE, color: theme.colors.green }}
										>
											{isProcessing ? "Fetching…" : energyConsumed || "—"}
										</p>
									</div>
								</div>
								<button
									{...elementProps("DeviceDetailCard_NavigateAnalytics_Button")}
									onClick={handleNavigateAnalytics}
									className="flex items-center gap-1 font-semibold hover:opacity-70 transition-opacity shrink-0"
									style={{
										background: "none",
										border: "none",
										color: BRAND,
										cursor: "pointer",
										fontFamily: "inherit",
										fontSize: isDesktop ? 12 : 13,
										paddingLeft: 10,
									}}
								>
									View Statistics
									<ArrowIcon direction="right" color={theme.colors.primaryBrand} />
								</button>
							</div>
						)}
					</div>
				</div>

				{/* ── Stacked badges (>2) — rendered below device row, mirrors mobile ──── */}
				{showBadgesBelow && (
					<div className="flex flex-wrap" style={{ padding: "10px 18px" }}>
						{badges.map((b) => (
							<BadgePill key={b.key} badge={b} />
						))}
					</div>
				)}
			</div>
		</div>
	);
};

export default DeviceDetailCard;
