import {
	ArrowIcon,
	AutoFanIcon,
	BASEURL,
	DEFAULT_LIGHT_DIMMER,
	EcoModeIcon,
	FAN_CONTROL,
	ir_command_control,
	IR_ControlSvg,
	LockIcon,
	MotionSensor_SVG,
	MultiSensor_SVG,
	SleepIcon,
	TemperatureIcon,
	ValveIcon,
	WarningIcon,
	WaterTank_SVG,
	elementProps,
	NoConnection,
	DialogService,
	auto_OnOff_Temperature,
	isScheduleRunningNow,
	disableCurrentRunningSchedule,
	Globalstrings,
} from "@packages/shared";
import LottieView from "lottie-react-native";
import {
	Image,
	View,
	Text,
	StyleSheet,
	Animated,
	TouchableOpacity,
	Platform,
} from "react-native";
import { FONT_FAMILY_BOLD, FONT_FAMILY_REGULAR } from "../../config/theme";
import { fanControlConfig } from "@packages/shared/src/commonService/commonConfiguration/commonConstants";
import SwitchToggle from "react-native-switch-toggle";
import DimmerSlider from "../../Application_Configuration_Modules/Scheduler_Module/Components/dimmerSlider";
import ThermostatGauge from "./ThermostatGauge";
import React, { useState } from "react";
import { useSelector } from "react-redux";
import IRRemoteModal from "../../Application_Configuration_Modules/Scheduler_Module/scheduler_component/IRRemoteModal";
import { sendMessage } from "../../Application_Configuration_Modules/Pairing_Communication_Module/messageSender/messageSender";
import { THERMOSTAT } from "../../constants";
import RemoteControlSvg from "../../Application_Configuration_Modules/Scheduler_Module/Components/RemoteControlSvg";
import WaterTankLowLevelSVG from "../../assets/Svg/WaterTankLowLevelSVG";
import WaterTankHighLevelSVG from "../../assets/Svg/WaterTankHighLevelSVG";
import DefaultWaterTankSVG from "../../assets/Svg/DefaultWaterTankSVG";

const mapThermostatFanLabel = (value) => {
	if (value <= 0) return "Off";
	if (value <= 25) return "Low";
	if (value <= 50) return "Medium";
	if (value <= 75) return "High";
	if (value <= 100) return "Maximum";
	return "Auto";
};

const BadgePill = ({ badge, rfFromPx, wpFromPx }) => (
	<View
		style={{
			flexDirection: "row",
			alignItems: "center",
			paddingVertical: 8,
			paddingHorizontal: wpFromPx(12),
			backgroundColor: badge.bg,
			borderRadius: 20,
			marginRight: wpFromPx(6),
			marginBottom: 12,
		}}
	>
		{badge.Icon ? <badge.Icon width={12} height={12} color={badge.color} /> : null}
		<Text
			style={{
				fontSize: rfFromPx(10),
				color: badge.color,
				fontFamily: FONT_FAMILY_BOLD,
				letterSpacing: 0.8,
				fontWeight: "700",
				marginLeft: 5,
			}}
		>
			{badge.label}
		</Text>
	</View>
);

const getThermostatBadges = ({
	energySavingMode,
	sleepMode,
	autoOnoffEnable,
	valveOpen,
	lockOn,
	lowTemp,
	autoFan,
	theme,
}) => {
	const badges = [];
	if (energySavingMode) {
		badges.push({
			key: "eco",
			label: "ECO",
			color: theme.colors.green,
			bg: "#DCFCE766",
			Icon: EcoModeIcon,
		});
	}
	if (sleepMode) {
		badges.push({
			key: "sleep",
			label: "SLEEP",
			color: theme.colors.purple ?? "#7C3AED",
			bg: "#F3E8FF66",
			Icon: SleepIcon,
		});
	}
	if (autoOnoffEnable) {
		badges.push({
			key: "Temp Auto On/Off",
			label: "AUTO ON/OFF",
			color: theme.colors.blue ?? "#7C3AED",
			bg: "#E5EEF8",
			Icon: TemperatureIcon,
		});
	}
	if (valveOpen) {
		badges.push({
			key: "valve",
			label: "VALVE",
			color: theme.colors.darkBlue ?? "#2563EB",
			bg: "#DBEAFE66",
			Icon: ValveIcon,
		});
	}
	if (lockOn) {
		badges.push({
			key: "lock",
			label: "LOCK",
			color: theme.colors.red,
			bg: "#F8858533",
			Icon: LockIcon,
		});
	}
	if (lowTemp) {
		badges.push({
			key: "lowtemp",
			label: "LOW TEMP",
			color: theme.colors.darkRed,
			bg: "#FFEDD566",
			Icon: WarningIcon,
		});
	}
	if (autoFan) {
		badges.push({
			key: "autofan",
			label: "AUTO FAN",
			color: theme.colors.brown,
			bg: "#FFDEA64D",
			Icon: AutoFanIcon,
		});
	}
	return badges;
};

const OfflineOverlay = ({ theme, wpFromPx, hpFromPx, rfFromPx }) => (
	<View
		pointerEvents="none"
		style={{
			...StyleSheet.absoluteFillObject,
			alignItems: "center",
			justifyContent: "center",
			zIndex: 20,
		}}
	>
		<NoConnection width={40} height={40} color={theme.colors.red ?? "#DC2626"} />
		<Text
			style={{
				marginTop: hpFromPx(8),
				fontSize: rfFromPx(15),
				color: theme.colors.red ?? "#DC2626",
				fontFamily: FONT_FAMILY_BOLD,
				fontWeight: "700",
				letterSpacing: 0.8,
				textAlign: "center",
			}}
		>
			DEVICE OFFLINE
		</Text>
	</View>
);

const DeviceDetailCard = ({
	// data
	selectedSwitch,
	switchType,
	serial_no,
	DeviceName,
	onOffStatus,
	connectivity,
	loadingStatus,
	dimmerValue,
	currentLevel,
	settingsDetails,
	relayId,
	panelInfo,
	tempStatus,
	tempAvailable,
	AppLockOn,
	switchSetting,
	productId,
	// flags
	isFan,
	isDimmer,
	isTablet,
	nodeType,
	// handlers
	debouncedOnOff,
	onSliderValueChange,
	onSliderValueChangeComplete,
	toastShow,
	// responsive
	wpFromPx,
	hpFromPx,
	rfFromPx,
	// theme
	theme,
	// animated
	toggleFadeAnim,
	// slider connectivity
	sliderConnectivity,

	onTempBadgePress,
	sensType,
	switch_index,
}) => {
	const IrRemote = sensType == 3;
	const isThermostat = productId == "9";
	const room_temp = useSelector(
		(state) => state.deviceStatus_state?.periodic_data?.[serial_no]?.[relayId]?.room_temp ?? 0,
	);
	const floatSettings = useSelector(
		(state) => state.settings_state?.settings_data[serial_no]?.[relayId] ?? {},
	);
	const AppswitchLockStaus = useSelector(
		(state) => state.settings_state.settings_data?.[serial_no]?.[relayId]?.app_switch_lock,
	);
	const suported_sensors_relay_falbck = selectedSwitch?.is_sense_sup;
	// Settings badges
	const energySavingMode = settingsDetails?.energy_config_mode;
	const autoOnoffEnable = settingsDetails?.auto_onoff_enable;
	const showMetrics = settingsDetails?.periodic_on_off;
	// Thermostat-specific flags (read from settingsDetails or panelInfo as available)
	const valveOpen = switchSetting?.valve_open;
	const lowTemp = switchSetting?.low_temp_alert;
	const autoFan = switchSetting?.auto_fan;
	const sleepMode = switchSetting?.sleep_mode;
	const lockOn = switchSetting?.lock_on;
	const thermoModes = settingsDetails?.[relayId]?.hvac_mode_sts;

	const useSetTemp =
		selectedSwitch?.display_temp_sel_sts === undefined ||
		selectedSwitch?.display_temp_sel_sts == false;
	const setpoint = switchSetting?.setpoint_sts ?? selectedSwitch?.setpoint_sts;

	const thermoTemp = useSetTemp ? setpoint : room_temp;
	const thermoFanStatus = Number(settingsDetails?.[relayId]?.fan_speed_sts ?? 0);

	const displayTemp = useSetTemp ? "SET TEMPERATURE" : "ROOM TEMPERATURE";
	const showOnOff = productId == "9" ? selectedSwitch?.onOff : true;

	const badges = getThermostatBadges({
		energySavingMode,
		sleepMode,
		autoOnoffEnable,
		valveOpen,
		lockOn,
		lowTemp,
		autoFan,
		theme,
	});

	const showBadgesInline = badges.length <= 2;
	const showBadgesBelow = badges.length > 2;
	const [irModalVisible, setIrModalVisible] = useState(false);
	const handleModeChange = async (mode) => {
		const { frame, trancact, data } = await ir_command_control({
			ir_command: mode,
		});
		sendMessage(frame, serial_no, undefined, undefined, undefined, 48, "", trancact, data);
	};

	const handleTogglePress = async (toggleValue) => {
		if (!connectivity) return;
		if (AppswitchLockStaus) {
			toastShow("App switch is locked. Please unlock to operate.");
			return;
		}

		const turningOff = toggleValue === false;

		if (autoOnoffEnable) {
			DialogService.show({
				model: 3,
				title: Globalstrings.autoonoff,
				desc: Globalstrings.disableAutoTemp_to_ONOFF,
				but1Text: Globalstrings.no,
				but2Text: Globalstrings.yes,
				but1Func: () => {},
				but2Func: async () => {
					const data = {
						high_temp_thrs: Number(settingsDetails?.high_temp_thrs),
						auto_onoff_enable: false,
						sch_ovr_auto_onoff: settingsDetails?.sch_ovr_auto_onoff,
						low_temp_thrs: Number(settingsDetails?.low_temp_thrs),
					};
					data.setorquery = 1;
					const { frame } = await auto_OnOff_Temperature(data);
					sendMessage(frame, serial_no);
					debouncedOnOff(toggleValue, connectivity, loadingStatus);
				},
			});
			return;
		}

		if (turningOff) {
			const isRunning = await isScheduleRunningNow(serial_no);
			if (isRunning) {
				DialogService.show({
					model: 3,
					title: "Schedule In Progress",
					desc: Globalstrings.AscheduleiscurrentlyactiveTurningoffthedevicewilldisableit,
					but1Text: Globalstrings.cancel,
					but2Text: Globalstrings.TurnOffs,
					but1Func: () => {},
					but2Func: async () => {
						const frame = await disableCurrentRunningSchedule(serial_no);
						if (frame) sendMessage(frame, serial_no);
						debouncedOnOff(false, connectivity, loadingStatus);
					},
				});
				return;
			}
		}

		debouncedOnOff(toggleValue, connectivity, loadingStatus);
	};
	return (
		<View
			style={{
				backgroundColor: theme.colors.card1,
				borderRadius: wpFromPx(24),
				overflow: "hidden",
				position: "relative",
			}}
		>
			{/* ── Dimmed content (kept visible underneath, but non-interactive when offline) ── */}
			<View
				pointerEvents={connectivity ? "auto" : "none"}
				style={{
					opacity: connectivity ? 1 : 0.35,
					paddingVertical: hpFromPx(20),
				}}
			>
				{/* ── Device image row ─────────────────────────────────────── */}
				<View
					style={[
						deviceCardStyles.deviceRow,
						{
							paddingHorizontal: wpFromPx(18),
							paddingTop: hpFromPx(10),
							paddingBottom: hpFromPx(isThermostat ? 10 : 25),
							columnGap: isTablet ? 0 : wpFromPx(20),
						},
					]}
				>
					{/* Left: device image */}
					<View
						style={{
							position: "relative",
							width: "50%",
							alignItems: "center",
							justifyContent: "center",
							paddingLeft: isTablet ? 0 : wpFromPx(20),
						}}
					>
						{loadingStatus && (
							<LottieView
								style={{
									position: "absolute",
									zIndex: 10,
									width: Platform.OS === "android" ? 200 : 150,
									height: "100%",
								}}
								source={require("../../Application_Configuration_Modules/commonAssets/lottie/sync1.json")}
								autoPlay
								resizeMode="contain"
							/>
						)}
						{productId == "9" ? (
							<>
								<ThermostatGauge
									temperature={thermoTemp}
									connectivity={connectivity}
									theme={theme}
									activeMode={thermoModes}
									displayTemp={displayTemp}
								/>
								{connectivity ? (
									<TouchableOpacity
										{...elementProps("DeviceDetailCard_TempBadgePress_Button")}
										onPress={onTempBadgePress}
										style={{
											flexDirection: "row",
											alignItems: "center",
											gap: 5,
											alignSelf: "center",
											marginTop: hpFromPx(20),
											backgroundColor: "rgba(201,149,42,0.12)",
											borderColor: "rgba(201,149,42,0.30)",
											borderWidth: 1,
											borderRadius: 20,
											paddingHorizontal: wpFromPx(12),
											paddingVertical: 5,
										}}
									>
										<TemperatureIcon width={12} height={12} color={theme.colors.primaryBrand} />
										<Text
											style={{
												fontSize: rfFromPx(12),
												color: theme.colors.primaryBrand,
												fontWeight: "500",
											}}
										>
											Set Temp °C
										</Text>
										<ArrowIcon
											direction="right"
											width={9}
											height={9}
											color={theme.colors.primaryBrand}
										/>
									</TouchableOpacity>
								) : null}
							</>
						) : panelInfo?.switches?.[switch_index]?.sense_type?.includes(1) &&
						  panelInfo?.switches?.[switch_index]?.is_sense_sup &&
						  floatSettings?.float_status ? (
							<WaterTankLowLevelSVG />
						) : panelInfo?.switches?.[switch_index]?.sense_type?.includes(1) &&
						  panelInfo?.switches?.[switch_index]?.is_sense_sup &&
						  !floatSettings?.float_status ? (
							<WaterTankHighLevelSVG />
						) : panelInfo?.switches?.[switch_index]?.sense_type?.includes(1) &&
						  panelInfo?.switches?.[switch_index]?.is_sense_sup ? (
							<DefaultWaterTankSVG />
						) : (
							<Image
								resizeMode="contain"
								style={{ width: "100%", height: hpFromPx(isTablet ? 200 : 160) }}
								source={{
									uri: `${BASEURL}devices/download-switch-image?file_name=${selectedSwitch?.switch_image}`,
								}}
							/>
						)}
					</View>

					{/* Right: name + meta + (inline badges if ≤2) + toggle */}
					<View style={{ position: "absolute", right: 0, top: 0, zIndex: 9999, padding: 5 }}>
						{sensType == 1 && suported_sensors_relay_falbck ? (
							<View
								style={{
									alignItems: "center",
									justifyContent: "center",
									backgroundColor: "#FFF5E3",
									borderRadius: 50,
									padding: 2.5,
									display: "flex",
								}}
							>
								<WaterTank_SVG size={25} />
							</View>
						) : sensType == 2 && suported_sensors_relay_falbck ? (
							<MotionSensor_SVG />
						) : sensType == 3 && suported_sensors_relay_falbck ? (
							<IR_ControlSvg />
						) : sensType == 4 && suported_sensors_relay_falbck ? (
							<MultiSensor_SVG />
						) : (
							<></>
						)}
					</View>

					<View
						style={{
							flex: 1,
							alignItems: "flex-start",
							paddingLeft: wpFromPx(20),
							justifyContent: "center",
						}}
					>
						<Text
							style={{
								fontSize: rfFromPx(isTablet ? 30 : 24),
								fontFamily: FONT_FAMILY_BOLD,
								color: theme.colors.text,
								fontWeight: "700",
							}}
							numberOfLines={1}
						>
							{selectedSwitch?.switch_name}
						</Text>
						<Text
							style={{
								fontSize: rfFromPx(isTablet ? 18 : 16),
								fontFamily: FONT_FAMILY_BOLD,
								color: theme.colors.text,
								fontWeight: "600",
							}}
							numberOfLines={1}
						>
							{switchType}
						</Text>

						{DeviceName ? (
							<Text
								style={{
									fontSize: rfFromPx(isTablet ? 18 : 16),
									fontFamily: FONT_FAMILY_REGULAR,
									color: theme.colors.textSecondary,
									fontWeight: "600",
									marginTop: 1,
								}}
							>
								{DeviceName}
							</Text>
						) : null}
						{panelInfo?.switches?.[switch_index]?.sense_type?.includes(1) &&
						panelInfo?.switches?.[switch_index]?.is_sense_sup ? (
							floatSettings?.float_status ? (
								<Text style={{ color: "#f44444", fontWeight: "700", fontSize: 24 }}>Low</Text>
							) : (
								<Text style={{ color: "#4ade80", fontWeight: "700", fontSize: 24 }}>FULL</Text>
							)
						) : null}

						{/* Inline badges (≤2) — rendered above toggle */}
						{showBadgesInline && badges.length > 0 && (
							<View
								style={{
									flexDirection: "row",
									flexWrap: "wrap",
									marginTop: hpFromPx(10),
								}}
							>
								{badges.map((b) => (
									<BadgePill key={b.key} badge={b} rfFromPx={rfFromPx} wpFromPx={wpFromPx} />
								))}
							</View>
						)}

						{/* Temperature display for product 6 */}
						{(productId == "6" || productId == "1") && showMetrics ? (
							<Text
								style={{
									fontSize: rfFromPx(40),
									color: theme.colors.primaryBrand,
									opacity: tempAvailable ? 1 : 0.7,
									fontWeight: "600",
								}}
							>
								{tempAvailable ? `${tempStatus} °C` : "--°C"}
							</Text>
						) : null}

						{/* Level badge (fan / dimmer) — non-thermostat */}
						{(isFan || isDimmer) && !isThermostat && (
							<View style={{ marginTop: hpFromPx(15) }}>
								<Text
									style={{
										fontSize: rfFromPx(isTablet ? 36 : 26),
										fontFamily: FONT_FAMILY_BOLD,
										color: theme.colors.primaryBrand,
										lineHeight: rfFromPx(isTablet ? 40 : 32),
									}}
								>
									{isDimmer ? `${dimmerValue}%` : fanControlConfig(dimmerValue)}
								</Text>
								<Text
									style={{
										fontSize: rfFromPx(isTablet ? 11 : 9),
										fontFamily: FONT_FAMILY_REGULAR,
										color: theme.colors.primaryBrand,
										letterSpacing: 1.4,
										textTransform: "uppercase",
									}}
								>
									{selectedSwitch?.switch_type === FAN_CONTROL ||
									selectedSwitch?.switch_type === THERMOSTAT
										? "FAN CONTROL"
										: "BRIGHTNESS"}
								</Text>
							</View>
						)}

						{/* Thermostat: fan speed label */}
						{isThermostat && (isFan || isDimmer) && (
							<View style={{ marginTop: hpFromPx(10) }}>
								<Text
									style={{
										fontSize: rfFromPx(isTablet ? 28 : 22),
										fontFamily: FONT_FAMILY_BOLD,
										color: theme.colors.primaryBrand,
										lineHeight: rfFromPx(isTablet ? 34 : 28),
									}}
								>
									{mapThermostatFanLabel(dimmerValue)}
								</Text>
								<Text
									style={{
										fontSize: rfFromPx(isTablet ? 11 : 9),
										fontFamily: FONT_FAMILY_REGULAR,
										color: theme.colors.primaryBrand,
										letterSpacing: 1.4,
										textTransform: "uppercase",
									}}
								>
									FAN SPEED
								</Text>
							</View>
						)}

						{/* ON/OFF toggle */}
						<View style={{ marginTop: hpFromPx(15) }}>
							{onOffStatus !== undefined && showOnOff ? (
								<Animated.View style={{ opacity: toggleFadeAnim }}>
									<SwitchToggle
										{...elementProps(`Switch_Toggle`)}
										switchOn={onOffStatus || false}
										duration={connectivity ? 400 : 0}
										onPress={() => {
											if (!connectivity) return;
											const toggleValue = !onOffStatus;
											handleTogglePress(toggleValue);
											// if (!AppswitchLockStaus) debouncedOnOff(!onOffStatus, connectivity, loadingStatus);
											// else toastShow("App switch is locked. Please unlock to operate.");
										}}
										containerStyle={{
											width: 64,
											height: 32,
											borderRadius: 16,
											padding: 3,
											opacity: AppswitchLockStaus ? 0.5 : 1,
										}}
										circleStyle={{ width: 24, height: 24, borderRadius: 12 }}
										circleColorOff={theme.colors.primaryBrand}
										circleColorOn="white"
										backgroundColorOn={theme.colors.primaryBrand}
										backgroundColorOff="#E6EBEC"
									/>
								</Animated.View>
							) : null}
						</View>
					</View>
				</View>

				{/* ── Stacked badges (>2) — rendered below device row ──────── */}
				{showBadgesBelow && (
					<View
						style={{
							flexDirection: "row",
							flexWrap: "wrap",
							paddingHorizontal: wpFromPx(18),
							paddingVertical: hpFromPx(10),
						}}
					>
						{badges.map((b) => (
							<BadgePill key={b.key} badge={b} rfFromPx={rfFromPx} wpFromPx={wpFromPx} />
						))}
					</View>
				)}
				{IrRemote && (
					<View style={{ paddingHorizontal: wpFromPx(10) }}>
						<TouchableOpacity
							{...elementProps("DeviceDetailCard_Button2")}
							style={{
								marginTop: hpFromPx(14),
								alignSelf: "stretch",
								borderWidth: 1,
								borderColor: theme.colors.primaryBrand,
								borderRadius: 24,
								paddingVertical: hpFromPx(10),
								paddingHorizontal: wpFromPx(14),
								flexDirection: "row",
								alignItems: "center",
								justifyContent: "space-between",
								columnGap: wpFromPx(10),
							}}
							onPress={() => setIrModalVisible(true)}
							activeOpacity={0.8}
						>
							<View style={{ flexDirection: "row", alignItems: "center", columnGap: wpFromPx(10) }}>
								<RemoteControlSvg
									width={wpFromPx(32)}
									height={hpFromPx(36)}
									color={theme.colors.primaryBrand}
								/>
								<Text
									style={{
										color: theme.colors.text,
										fontSize: rfFromPx(14),
										fontWeight: "600",
									}}
								>
									Remote Control
								</Text>
							</View>
							<ArrowIcon direction="right" width={9} height={9} color={theme.colors.text} />
						</TouchableOpacity>
					</View>
				)}

				{/* ── Dimmer / fan slider ───────────────────────────────────── */}
				{(selectedSwitch?.is_dimmer_supported == 1 ||
					selectedSwitch?.is_dimmer_supported == true ||
					isThermostat) && (
					<View
						style={{
							marginTop: hpFromPx(isThermostat ? 10 : 12),
							paddingHorizontal: wpFromPx(18),
						}}
					>
						<Text style={{ color: theme.colors.primaryBrand, fontWeight: "600", marginBottom: 5 }}>
							{selectedSwitch?.switch_type === FAN_CONTROL ||
							selectedSwitch?.switch_type === THERMOSTAT
								? "FAN CONTROL"
								: "BRIGHTNESS"}{" "}
							{isThermostat ? "" : "Adjustment"}
						</Text>

						<DimmerSlider
							connectivity={sliderConnectivity}
							conrtolType={selectedSwitch?.switch_type}
							initialValue={
								isThermostat
									? thermoFanStatus
									: settingsDetails[relayId]?.current_level || DEFAULT_LIGHT_DIMMER
							}
							onValueChange={onSliderValueChange}
							onValueChangeComplete={onSliderValueChangeComplete}
							dimmerData={
								selectedSwitch?.fan_speed_options
									? selectedSwitch.fan_speed_options[0] === "OFF"
										? selectedSwitch.fan_speed_options
										: ["OFF", ...selectedSwitch.fan_speed_options]
									: undefined
							}
						/>
					</View>
				)}
			</View>

			{/* ── Offline overlay: floats above dimmed content ─────────────── */}
			{!connectivity && (
				<OfflineOverlay
					theme={theme}
					wpFromPx={wpFromPx}
					hpFromPx={hpFromPx}
					rfFromPx={rfFromPx}
				/>
			)}

			{sensType == 3 && (
				<IRRemoteModal
					visible={irModalVisible}
					onClose={() => setIrModalVisible(false)}
					deviceName={selectedSwitch?.switch_name || "TV Remote"}
					modelName={selectedSwitch?.model_name || ""}
					onCommandTouch={handleModeChange}
				/>
			)}
		</View>
	);
};

const deviceCardStyles = StyleSheet.create({
	deviceRow: {
		flexDirection: "row",
		width: "100%",
	},
});

export default React.memo(DeviceDetailCard, (prev, next) => {
	return (
		prev.theme === next.theme &&
		prev.connectivity === next.connectivity &&
		prev.onOffStatus === next.onOffStatus &&
		prev.sliderConnectivity === next.sliderConnectivity &&
		prev.selectedSwitch === next.selectedSwitch &&
		prev.selectedSwitch?.setpoint_sts === next.selectedSwitch?.setpoint_sts &&
		prev.dimmerValue === next.dimmerValue &&
		prev.loadingStatus === next.loadingStatus &&
		prev.switchSetting === next.switchSetting &&
		prev.settingsDetails === next.settingsDetails &&
		prev.tempStatus === next.tempStatus &&
		prev.setTemperature === next.setTemperature
	);
});
