import React, { useState, useEffect, useRef } from "react";
import {
	View,
	Text,
	StyleSheet,
	SafeAreaView,
	TouchableOpacity,
	TextInput,
	ActivityIndicator,
	ScrollView,
	LayoutAnimation,
	Platform,
	UIManager,
	Animated,
} from "react-native";
import ToggleSwitch from "toggle-switch-react-native";
import {
	FONT_FAMILY_BOLD,
	FONT_FAMILY_REGULAR,
} from "../Application_Configuration_Modules/common_constants";
import { elementProps } from "../helper/elementid";
import { useSelector, useDispatch } from "react-redux";
import { useResponsive } from "../config/responsiveConvert";
import withPreventDoubleClick from "../Application_Configuration_Modules/commonScreen/withPreventDoubleClick";
import { toastShow } from "../Application_Configuration_Modules/screenComponents/All_toast";
import { apiService } from "../Application_Configuration_Modules/api/api_service";
import { sendMessage } from "../Application_Configuration_Modules/Pairing_Communication_Module/messageSender/messageSender";
import { PeriodicSetMsg } from "../Application_Configuration_Modules/commonFunctions/functionJson";
import { settingInfoUpdate } from "../Redux_Architecture/actions";
import {
	getDatacentre_info,
	getLocation_Id,
	getNavigation_info,
} from "../Application_Configuration_Modules/pojoFile/common_pojo";
import { saveConsole } from "../Application_Configuration_Modules/applicationLog/console";
import EventEmitter from "react-native-eventemitter";

if (Platform.OS === "android" && UIManager.setLayoutAnimationEnabledExperimental) {
	UIManager.setLayoutAnimationEnabledExperimental(true);
}

const PressableEx = withPreventDoubleClick(TouchableOpacity);

// ─── Shake animation hook ─────────────────────────────────────────────────────
const useShake = () => {
	const shakeAnim = useRef(new Animated.Value(0)).current;
	const shake = () => {
		shakeAnim.setValue(0);
		Animated.sequence([
			Animated.timing(shakeAnim, { toValue: 9, duration: 55, useNativeDriver: true }),
			Animated.timing(shakeAnim, { toValue: -9, duration: 55, useNativeDriver: true }),
			Animated.timing(shakeAnim, { toValue: 7, duration: 55, useNativeDriver: true }),
			Animated.timing(shakeAnim, { toValue: -7, duration: 55, useNativeDriver: true }),
			Animated.timing(shakeAnim, { toValue: 4, duration: 45, useNativeDriver: true }),
			Animated.timing(shakeAnim, { toValue: 0, duration: 45, useNativeDriver: true }),
		]).start();
	};
	return { shakeAnim, shake };
};

// ─── Component ────────────────────────────────────────────────────────────────
const DeviceConfigurationScreen = ({ route, navigation }) => {
	const dispatch = useDispatch();
	const { app_theme } = useSelector((state) => state.App_Theme);
	const { isTablet: isTab } = useSelector((state) => state.SystemInfo);
	const { rfFromPx } = useResponsive();

	// Route params
	const device_id = route?.params?.device_id ?? "";
	const serial_no = route?.params?.serial_no ?? "";
	const user_id = route?.params?.user_id ?? "";
	const motor_id = route?.params?.motor_id ?? 0;

	// UI state
	const [isLoading, setIsLoading] = useState(true);
	const [isSaving, setIsSaving] = useState(false);

	// ── Section 1: Phase No Load & Phase Reverse Detection ───────────────
	const [phaseDetectionEnabled, setPhaseDetectionEnabled] = useState(false);

	// ── Section 2: Phase Load Threshold (MANDATORY) ──────────────────────
	const [phaseLoadEnabled, setPhaseLoadEnabled] = useState(false);
	const [minLoadCurrent, setMinLoadCurrent] = useState("");
	const [fullLoadCurrent, setFullLoadCurrent] = useState("");
	const [minLoadError, setMinLoadError] = useState("");
	const [fullLoadError, setFullLoadError] = useState("");
	const [sectionError, setSectionError] = useState("");

	// ── Section 3: Dry Run Protection ────────────────────────────────────
	const [dryRunProtectionEnabled, setDryRunProtectionEnabled] = useState(false);

	// Fixed voltage thresholds (sent to device, not user-configurable here)
	const LOW_VOLTAGE_THRESHOLD = 200;
	const HIGH_VOLTAGE_THRESHOLD = 260;

	const { shakeAnim, shake } = useShake();
	const scrollRef = useRef(null);
	const phaseCardY = useRef(0);

	// ── Seed state from route params ─────────────────────────────────────
	useEffect(() => {
		const sp = route?.params?.settings_params;
		if (sp && typeof sp === "object" && Object.keys(sp).length > 0) {
			setPhaseDetectionEnabled(sp.phase_no_load_det ?? false);
			setDryRunProtectionEnabled(sp.dry_run_prot ?? false);

			if (sp.min_load_thrs != null && sp.max_load_thrs != null) {
				// Values from server/redux are already in float amps
				setMinLoadCurrent(String(sp.min_load_thrs));
				setFullLoadCurrent(String(sp.max_load_thrs));
				setPhaseLoadEnabled(true);
			}
		}
		setIsLoading(false);
	}, []);

	// ── Fault notification listener ───────────────────────────────────────
	// FIX: reason 17 (Dry Run) and other fault codes now show toast
	useEffect(() => {
		const onFault = (fault) => {
			if (fault?.serial_no !== serial_no) return;
			toastShow(fault.message);
		};
		EventEmitter.on("device_fault_notification", onFault);
		return () => EventEmitter.off("device_fault_notification", onFault);
	}, [serial_no]);

	// ── Phase Load toggle ─────────────────────────────────────────────────
	const handlePhaseLoadToggle = (val) => {
		LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
		setPhaseLoadEnabled(val);
		setSectionError("");
		if (!val) {
			setMinLoadCurrent("");
			setFullLoadCurrent("");
			setMinLoadError("");
			setFullLoadError("");
		}
	};

	// ── Validation: supports floats, max 30 A ────────────────────────────
	const validateMin = (val, fullVal = fullLoadCurrent) => {
		const trimmed = val.trim();
		if (!trimmed) {
			setMinLoadError("Please enter minimum load current");
			return false;
		}
		const num = parseFloat(trimmed);
		if (isNaN(num) || !/^[0-9]*\.?[0-9]+$/.test(trimmed)) {
			setMinLoadError("Please enter a valid number (e.g. 2.5)");
			return false;
		}
		if (num <= 0) {
			setMinLoadError("Value must be greater than 0");
			return false;
		}
		if (num > 30) {
			setMinLoadError("Value must not exceed 30 A");
			return false;
		}
		const fullNum = parseFloat(fullVal.trim());
		if (!isNaN(fullNum) && num >= fullNum) {
			setMinLoadError("Minimum must be less than full load current");
			return false;
		}
		setMinLoadError("");
		return true;
	};

	const validateFull = (val, minVal = minLoadCurrent) => {
		const trimmed = val.trim();
		if (!trimmed) {
			setFullLoadError("Please enter full load current");
			return false;
		}
		const num = parseFloat(trimmed);
		if (isNaN(num) || !/^[0-9]*\.?[0-9]+$/.test(trimmed)) {
			setFullLoadError("Please enter a valid number (e.g. 20)");
			return false;
		}
		if (num <= 0) {
			setFullLoadError("Value must be greater than 0");
			return false;
		}
		if (num > 30) {
			setFullLoadError("Value must not exceed 30 A");
			return false;
		}
		const minNum = parseFloat(minVal.trim());
		if (!isNaN(minNum) && num <= minNum) {
			setFullLoadError("Full load current must be greater than minimum");
			return false;
		}
		setFullLoadError("");
		return true;
	};

	// ── Build settings payload ────────────────────────────────────────────
	const buildSettingsPayload = () => ({
		low_vol_thrs: LOW_VOLTAGE_THRESHOLD,
		high_vol_thrs: HIGH_VOLTAGE_THRESHOLD,
		// FIX: preserve float precision to 2 decimal places
		min_load_thrs: parseFloat(parseFloat(minLoadCurrent).toFixed(2)),
		max_load_thrs: parseFloat(parseFloat(fullLoadCurrent).toFixed(2)),
		dry_run_prot: dryRunProtectionEnabled,
		phase_no_load_det: phaseDetectionEnabled,
		reverse_det: phaseDetectionEnabled,
		adv_energy_pow_mode: false,
	});

	const dispatchSettingsParams = (payload) => {
		dispatch(
			settingInfoUpdate({
				settings_Switches: {
					[serial_no]: {
						settings_params: payload,
					},
				},
			}),
		);
	};

	const navigationReset = (unregister, response = []) => {
		const fetchData = getDatacentre_info();
		const storedRoutes = getNavigation_info();
		let routes = [];
		if (Array.isArray(storedRoutes) && storedRoutes.length > 0) {
			routes =
				storedRoutes[storedRoutes.length - 1]?.name === "DevicesScreen"
					? storedRoutes.slice(0, -1)
					: [...storedRoutes];
		}
		routes.push({
			name: "DevicesScreen",
			params: {
				listOfDevice: !unregister
					? response?.data?.associative_devices || []
					: fetchData?.listOfDevice || [],
				item: fetchData?.item || {},
				room_id: fetchData?.room_id || "",
				access: fetchData?.access || null,
			},
		});
		navigation.reset({ index: routes.length - 1, routes });
	};

	const SuccessNavigation = async (unregister = false) => {
		try {
			const id = getLocation_Id();
			if (!id || unregister === true) {
				navigationReset(true);
				return;
			}
			const response = await apiService({
				method: "post",
				url: `devices/listOfDevice?location_id=${id}`,
				data: "",
			});
			if (response?.status >= 200 && response?.status <= 299) {
				navigationReset(false, response);
			} else {
				toastShow("We couldn't load your devices right now.");
				navigationReset(true);
			}
		} catch (error) {
			saveConsole("ERROR IN SUCCESS NAVIGATION", error, "", "");
			toastShow("Something went wrong. Redirecting to Home.");
			navigationReset(true);
		}
	};

	// ── Send BLE/socket frames to device ──────────────────────────────────
	const sendDeviceMessages = async () => {
		// parameterID 5 — voltage thresholds (threshold_set_bit 3 = both low+high)
		const {
			frame: vF,
			trancact: vT,
			data: vD,
		} = await PeriodicSetMsg(5, {
			threshold_set_bit: 3,
			low_voltage_value: LOW_VOLTAGE_THRESHOLD,
			high_voltage_value: HIGH_VOLTAGE_THRESHOLD,
			energy_id: motor_id,
		});
		await sendMessage(vF, serial_no, undefined, undefined, undefined, 49, vT, vD);

		// parameterID 6 — load current thresholds
		// FIX: threshold_set_bit = 1 (enable) since toggle is ON at this point
		// FIX: float values passed as-is; *100 multiplication is in encodemessagefunc
		const {
			frame: cF,
			trancact: cT,
			data: cD,
		} = await PeriodicSetMsg(6, {
			threshold_set_bit: 1, // 1 = enable, 0 = disable
			minimum_current_threshold: parseFloat(parseFloat(minLoadCurrent).toFixed(2)),
			max_current_threshold: parseFloat(parseFloat(fullLoadCurrent).toFixed(2)),
			motor_id,
		});
		await sendMessage(cF, serial_no, undefined, undefined, undefined, 49, cT, cD);

		// parameterID 7 — dry run protection
		// FIX: enable_disable_bit = 1/0 (was already correct here)
		const {
			frame: dF,
			trancact: dT,
			data: dD,
		} = await PeriodicSetMsg(7, {
			enable_disable_bit: dryRunProtectionEnabled ? 1 : 0,
			motor_id,
		});
		await sendMessage(dF, serial_no, undefined, undefined, undefined, 49, dT, dD);

		// parameterID 8 — phase no-load / reverse detection
		// FIX: enable_disable_bit = 1/0
		const {
			frame: pF,
			trancact: pT,
			data: pD,
		} = await PeriodicSetMsg(8, {
			enable_disable_bit: phaseDetectionEnabled ? 1 : 0,
			motor_id,
		});
		await sendMessage(pF, serial_no, undefined, undefined, undefined, 49, pT, pD);
	};

	// ── Save handler ──────────────────────────────────────────────────────
	const saveConfiguration = async () => {
		if (!phaseLoadEnabled) {
			setSectionError("Please enable and fill Phase Load Threshold to continue");
			shake();
			scrollRef.current?.scrollTo({ y: phaseCardY.current - 20, animated: true });
			return;
		}

		const minOk = validateMin(minLoadCurrent);
		const fullOk = validateFull(fullLoadCurrent);
		if (!minOk || !fullOk) {
			setSectionError("Please fix the errors below");
			shake();
			scrollRef.current?.scrollTo({ y: phaseCardY.current - 20, animated: true });
			return;
		}

		setSectionError("");
		setIsSaving(true);

		const settingsPayload = buildSettingsPayload();

		try {
			// Step 1 — persist to server
			const serverResponse = await apiService({
				method: "post",
				url: "devices/update-device-info",
				data: { device_id, settings: settingsPayload },
			});

			if (!(serverResponse?.status >= 200 && serverResponse?.status <= 299)) {
				toastShow("Failed to save configuration. Please try again.");
				setIsSaving(false);
				return;
			}

			// Step 2 — write settings_params into Redux
			dispatchSettingsParams(settingsPayload);

			// Step 3 — send frames to device
			await sendDeviceMessages();

			// Step 4 — navigate forward
			toastShow("Configuration saved successfully!");
			setIsSaving(false);
			setTimeout(() => SuccessNavigation(false), 500);
		} catch (error) {
			saveConsole("[DeviceConfig] saveConfiguration error:", error, "", "");
			setIsSaving(false);
			toastShow("Failed to save configuration. Please try again.");
		}
	};

	// ── Theme helpers ─────────────────────────────────────────────────────
	const isDark = app_theme.mode === "dark";
	const textColor = app_theme.text ?? (isDark ? "rgba(242,242,242,1)" : "rgba(25,25,25,1)");
	const subText = isDark ? "rgba(170,170,170,1)" : "rgba(110,110,110,1)";
	const cardBg = app_theme.profileBoxColor ?? (isDark ? "rgba(38,40,44,1)" : "#FFFFFF");
	const screenBg = isDark ? app_theme.background : "#F2F2F7";
	const inputBg = isDark ? "rgba(0,0,0,0.2)" : "#F7F7F7";
	const borderNorm = isDark ? "rgba(255,255,255,0.1)" : "rgba(200,200,200,0.65)";
	const fs = (n) => rfFromPx(isTab ? n * 1.25 : n);

	const phaseCardHasError = !!(sectionError || minLoadError || fullLoadError);

	// ── Loading state ─────────────────────────────────────────────────────
	if (isLoading) {
		return (
			<SafeAreaView style={{ flex: 1, backgroundColor: screenBg }}>
				<View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
					<ActivityIndicator size="large" color="#C5A77D" />
					<Text
						style={{
							marginTop: 12,
							fontSize: fs(14),
							color: textColor,
							fontFamily: FONT_FAMILY_REGULAR,
						}}
					>
						Loading configuration...
					</Text>
				</View>
			</SafeAreaView>
		);
	}

	// ── Render ────────────────────────────────────────────────────────────
	return (
		<SafeAreaView
			{...elementProps("DeviceConfig_SafeArea")}
			style={{ flex: 1, backgroundColor: screenBg }}
		>
			<View style={{ flex: 1 }}>
				{/* ── Header ── */}
				<View {...elementProps("DeviceConfig_Header")} style={styles.header}>
					<TouchableOpacity
						onPress={() => navigation.goBack()}
						style={styles.backBtn}
						hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
					>
						<Text style={[styles.backArrow, { color: textColor }]}>{"<"}</Text>
					</TouchableOpacity>
					<View style={styles.headerCenter}>
						<Text
							style={[
								styles.headerTitle,
								{ color: textColor, fontFamily: FONT_FAMILY_BOLD, fontSize: fs(21) },
							]}
						>
							Device Configuration
						</Text>
						<Text style={[styles.headerSub, { fontFamily: FONT_FAMILY_REGULAR, fontSize: fs(12) }]}>
							Configure your smart IoT device settings
						</Text>
					</View>
				</View>

				{/* ── Scrollable content ── */}
				<ScrollView
					ref={scrollRef}
					{...elementProps("DeviceConfig_ScrollView")}
					style={{ flex: 1 }}
					contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 28 }}
					showsVerticalScrollIndicator={false}
					keyboardShouldPersistTaps="handled"
				>
					{/* ── Card 1: Phase No Load & Phase Reverse Detection ── */}
					<View
						{...elementProps("DeviceConfig_PhaseDetectionSection")}
						style={[styles.card, { backgroundColor: cardBg }]}
					>
						<View style={styles.cardHeader}>
							<View style={[styles.iconCircle, { backgroundColor: "rgba(59,130,246,0.12)" }]}>
								<Text style={styles.iconEmoji}>⚡</Text>
							</View>
							<Text
								style={[
									styles.cardTitle,
									{ color: textColor, fontFamily: FONT_FAMILY_BOLD, fontSize: fs(15) },
								]}
							>
								Phase No Load & Phase Reverse Detection
							</Text>
						</View>

						<View style={styles.toggleRow}>
							<Text
								style={[
									styles.toggleLabel,
									{ color: textColor, fontFamily: FONT_FAMILY_REGULAR, fontSize: fs(13.5) },
								]}
							>
								Enable Phase No Load & Reverse
							</Text>
							<ToggleSwitch
								{...elementProps("DeviceConfig_PhaseDetectionToggle")}
								isOn={phaseDetectionEnabled}
								onColor="#C5A77D"
								offColor={isDark ? "rgba(197,167,125,0.2)" : "rgba(197,167,125,0.3)"}
								size="medium"
								onToggle={setPhaseDetectionEnabled}
							/>
						</View>

						<Text
							style={[
								styles.desc,
								{ color: subText, fontFamily: FONT_FAMILY_REGULAR, fontSize: fs(12) },
							]}
						>
							Phase No Load detects when one or more phases are not carrying sufficient load. Phase
							Reverse detects incorrect phase sequence which may affect motor operation.
						</Text>
						<Text
							style={[
								styles.desc,
								{ color: subText, fontFamily: FONT_FAMILY_REGULAR, fontSize: fs(12), marginTop: 5 },
							]}
						>
							System will auto-shut device on fault and send notification to app.
						</Text>

						<View
							style={[
								styles.infoBox,
								{ backgroundColor: isDark ? "rgba(55,58,62,1)" : "rgba(245,240,232,1)" },
							]}
						>
							<Text
								style={[
									styles.infoText,
									{
										color: isDark ? "rgba(197,167,125,1)" : "rgba(140,100,50,1)",
										fontFamily: FONT_FAMILY_REGULAR,
										fontSize: fs(11.5),
									},
								]}
							>
								ⓘ Ensure 3-phase load is utilised. Confirm R, Y, B phases are connected with correct CT
								coil sequence.
							</Text>
						</View>
					</View>

					{/* ── Card 2: Phase Load Threshold (MANDATORY) ── */}
					<Animated.View
						onLayout={(e) => {
							phaseCardY.current = e.nativeEvent.layout.y;
						}}
						style={{ transform: [{ translateX: shakeAnim }] }}
					>
						<View
							{...elementProps("DeviceConfig_PhaseLoadSection")}
							style={[
								styles.card,
								{ backgroundColor: cardBg },
								phaseCardHasError && styles.cardError,
							]}
						>
							<View style={styles.cardHeader}>
								<View style={[styles.iconCircle, { backgroundColor: "rgba(34,197,94,0.12)" }]}>
									<Text style={styles.iconEmoji}>🔄</Text>
								</View>
								<View style={{ flex: 1 }}>
									<View
										style={{ flexDirection: "row", alignItems: "center", gap: 6, flexWrap: "wrap" }}
									>
										<Text
											style={[
												styles.cardTitle,
												{ color: textColor, fontFamily: FONT_FAMILY_BOLD, fontSize: fs(15) },
											]}
										>
											Phase Load Threshold Configuration
										</Text>
										<Text style={[styles.mandatoryStar, { fontSize: fs(16) }]}>★</Text>
									</View>
									<Text
										style={[
											styles.mandatoryCaption,
											{ fontFamily: FONT_FAMILY_REGULAR, fontSize: fs(10.5) },
										]}
									>
										Required before saving
									</Text>
								</View>
							</View>

							{!!sectionError && (
								<View style={styles.sectionErrorBanner}>
									<Text
										style={[
											styles.sectionErrorText,
											{ fontFamily: FONT_FAMILY_REGULAR, fontSize: fs(12) },
										]}
									>
										⚠ {sectionError}
									</Text>
								</View>
							)}

							<View style={styles.toggleRow}>
								<Text
									style={[
										styles.toggleLabel,
										{ color: textColor, fontFamily: FONT_FAMILY_REGULAR, fontSize: fs(13.5) },
									]}
								>
									Enable Phase Load Threshold
								</Text>
								<ToggleSwitch
									{...elementProps("DeviceConfig_PhaseLoadToggle")}
									isOn={phaseLoadEnabled}
									onColor="#C5A77D"
									offColor={isDark ? "rgba(197,167,125,0.2)" : "rgba(197,167,125,0.3)"}
									size="medium"
									onToggle={handlePhaseLoadToggle}
								/>
							</View>

							{!phaseLoadEnabled && (
								<View
									style={[
										styles.disabledBox,
										{
											backgroundColor: isDark ? "rgba(255,255,255,0.03)" : "rgba(245,245,245,1)",
											borderColor: phaseCardHasError
												? "rgba(229,62,62,0.45)"
												: isDark
												? "rgba(197,167,125,0.2)"
												: "rgba(197,167,125,0.3)",
										},
									]}
								>
									<Text
										style={[
											styles.disabledBoxText,
											{ color: subText, fontFamily: FONT_FAMILY_REGULAR, fontSize: fs(12) },
										]}
									>
										Turn on the toggle above to set phase load current values.
									</Text>
									<Text
										style={[
											styles.disabledBoxText,
											{
												color: phaseCardHasError ? "#E53E3E" : subText,
												fontFamily: FONT_FAMILY_REGULAR,
												fontSize: fs(12),
												marginTop: 4,
												fontWeight: phaseCardHasError ? "600" : "400",
											},
										]}
									>
										This section is required to save.
									</Text>
								</View>
							)}

							{phaseLoadEnabled && (
								<View style={{ marginTop: 4 }}>
									{/* Minimum Load Current */}
									<View style={styles.inputGroup}>
										<Text
											style={[
												styles.inputLabel,
												{ color: textColor, fontFamily: FONT_FAMILY_BOLD, fontSize: fs(12.5) },
											]}
										>
											Minimum Load Current
										</Text>
										<View
											style={[
												styles.inputWrapper,
												{ backgroundColor: inputBg, borderColor: minLoadError ? "#E53E3E" : borderNorm },
											]}
										>
											<TextInput
												{...elementProps("DeviceConfig_MinLoadInput")}
												style={[
													styles.textInput,
													{ color: textColor, fontFamily: FONT_FAMILY_REGULAR, fontSize: fs(13.5) },
												]}
												placeholder="e.g. 2.5"
												placeholderTextColor={
													minLoadError ? "rgba(229,62,62,0.35)" : "rgba(160,160,160,0.8)"
												}
												keyboardType="decimal-pad"
												returnKeyType="next"
												value={minLoadCurrent}
												onChangeText={(v) => {
													setMinLoadCurrent(v);
													if (minLoadError) validateMin(v, fullLoadCurrent);
													if (sectionError) setSectionError("");
												}}
												onBlur={() => {
													if (minLoadCurrent) validateMin(minLoadCurrent, fullLoadCurrent);
												}}
											/>
											<Text
												style={[
													styles.unitText,
													{ color: subText, fontFamily: FONT_FAMILY_REGULAR, fontSize: fs(13) },
												]}
											>
												A
											</Text>
										</View>
										{!!minLoadError && (
											<Text
												style={[styles.errorText, { fontFamily: FONT_FAMILY_REGULAR, fontSize: fs(11.5) }]}
											>
												⚠ {minLoadError}
											</Text>
										)}
									</View>

									{/* Full Load Current */}
									<View style={styles.inputGroup}>
										<Text
											style={[
												styles.inputLabel,
												{ color: textColor, fontFamily: FONT_FAMILY_BOLD, fontSize: fs(12.5) },
											]}
										>
											Full Load Current
										</Text>
										<View
											style={[
												styles.inputWrapper,
												{ backgroundColor: inputBg, borderColor: fullLoadError ? "#E53E3E" : borderNorm },
											]}
										>
											<TextInput
												{...elementProps("DeviceConfig_FullLoadInput")}
												style={[
													styles.textInput,
													{ color: textColor, fontFamily: FONT_FAMILY_REGULAR, fontSize: fs(13.5) },
												]}
												placeholder="e.g. 15.5"
												placeholderTextColor={
													fullLoadError ? "rgba(229,62,62,0.35)" : "rgba(160,160,160,0.8)"
												}
												keyboardType="decimal-pad"
												returnKeyType="done"
												value={fullLoadCurrent}
												onChangeText={(v) => {
													setFullLoadCurrent(v);
													if (fullLoadError) validateFull(v, minLoadCurrent);
													if (sectionError) setSectionError("");
												}}
												onBlur={() => {
													if (fullLoadCurrent) validateFull(fullLoadCurrent, minLoadCurrent);
												}}
											/>
											<Text
												style={[
													styles.unitText,
													{ color: subText, fontFamily: FONT_FAMILY_REGULAR, fontSize: fs(13) },
												]}
											>
												A
											</Text>
										</View>
										{!!fullLoadError && (
											<Text
												style={[styles.errorText, { fontFamily: FONT_FAMILY_REGULAR, fontSize: fs(11.5) }]}
											>
												⚠ {fullLoadError}
											</Text>
										)}
									</View>

									<Text
										style={[
											styles.hintText,
											{ color: subText, fontFamily: FONT_FAMILY_REGULAR, fontSize: fs(11.5) },
										]}
									>
										Both values must be between 0 and 30 A • Minimum must be less than Full • Float
										values supported (e.g. 2.5, 15.75)
									</Text>
								</View>
							)}
						</View>
					</Animated.View>

					{/* ── Card 3: Dry Run Protection ── */}
					<View
						{...elementProps("DeviceConfig_DryRunSection")}
						style={[styles.card, { backgroundColor: cardBg }]}
					>
						<View style={styles.cardHeader}>
							<View style={[styles.iconCircle, { backgroundColor: "rgba(168,85,247,0.12)" }]}>
								<Text style={styles.iconEmoji}>🛡️</Text>
							</View>
							<Text
								style={[
									styles.cardTitle,
									{ color: textColor, fontFamily: FONT_FAMILY_BOLD, fontSize: fs(15) },
								]}
							>
								Dry Run Protection
							</Text>
						</View>

						<View style={styles.toggleRow}>
							<Text
								style={[
									styles.toggleLabel,
									{ color: textColor, fontFamily: FONT_FAMILY_REGULAR, fontSize: fs(13.5) },
								]}
							>
								Enable Dry Run Protection
							</Text>
							<ToggleSwitch
								{...elementProps("DeviceConfig_DryRunToggle")}
								isOn={dryRunProtectionEnabled}
								onColor="#C5A77D"
								offColor={isDark ? "rgba(197,167,125,0.2)" : "rgba(197,167,125,0.3)"}
								size="medium"
								onToggle={setDryRunProtectionEnabled}
							/>
						</View>

						<Text
							style={[
								styles.desc,
								{ color: subText, fontFamily: FONT_FAMILY_REGULAR, fontSize: fs(12) },
							]}
						>
							Prevents motor damage when running without sufficient load or fluid.
						</Text>
						<Text
							style={[
								styles.desc,
								{ color: subText, fontFamily: FONT_FAMILY_REGULAR, fontSize: fs(12), marginTop: 5 },
							]}
						>
							System will auto-shut device on fault and send notification to app.
						</Text>
					</View>
				</ScrollView>

				{/* ── Save button ── */}
				<View style={[styles.bottomBar, { backgroundColor: screenBg }]}>
					<PressableEx
						{...elementProps("DeviceConfig_SaveButton")}
						style={[styles.saveButton, isSaving && { opacity: 0.75 }]}
						onPress={saveConfiguration}
						activeOpacity={0.85}
						disabled={isSaving}
					>
						{isSaving ? (
							<ActivityIndicator size="small" color="#fff" />
						) : (
							<Text
								style={[styles.saveButtonText, { fontFamily: FONT_FAMILY_BOLD, fontSize: fs(15) }]}
							>
								Save Configuration
							</Text>
						)}
					</PressableEx>
				</View>
			</View>
		</SafeAreaView>
	);
};

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
	header: {
		flexDirection: "row",
		alignItems: "center",
		paddingHorizontal: 16,
		paddingTop: 16,
		paddingBottom: 10,
	},
	backBtn: { marginRight: 6, padding: 4 },
	backArrow: { fontSize: 22, fontWeight: "600", lineHeight: 26 },
	headerCenter: { flex: 1, alignItems: "center", marginRight: 30 },
	headerTitle: { fontWeight: "700", textAlign: "center" },
	headerSub: { color: "#3B9EBF", textAlign: "center", marginTop: 3 },
	card: {
		borderRadius: 16,
		padding: 18,
		marginBottom: 14,
		shadowColor: "#000",
		shadowOffset: { width: 0, height: 1 },
		shadowOpacity: 0.07,
		shadowRadius: 6,
		elevation: 2,
		borderWidth: 1.5,
		borderColor: "transparent",
	},
	cardError: { borderColor: "rgba(229,62,62,0.45)" },
	cardHeader: { flexDirection: "row", alignItems: "flex-start", marginBottom: 14, gap: 12 },
	iconCircle: {
		width: 44,
		height: 44,
		borderRadius: 22,
		alignItems: "center",
		justifyContent: "center",
	},
	iconEmoji: { fontSize: 20 },
	cardTitle: { fontWeight: "700", lineHeight: 21, flexShrink: 1 },
	mandatoryStar: { color: "#C53030", fontWeight: "700", lineHeight: 22 },
	mandatoryCaption: { color: "#C53030", opacity: 0.75, marginTop: 2 },
	sectionErrorBanner: {
		backgroundColor: "rgba(229,62,62,0.08)",
		borderRadius: 8,
		padding: 10,
		marginBottom: 12,
		borderLeftWidth: 3,
		borderLeftColor: "#E53E3E",
	},
	sectionErrorText: { color: "#C53030", lineHeight: 18 },
	toggleRow: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		marginBottom: 12,
	},
	toggleLabel: { flex: 1, fontWeight: "500", marginRight: 12 },
	desc: { lineHeight: 18 },
	infoBox: { borderRadius: 10, padding: 12, marginTop: 14 },
	infoText: { lineHeight: 17 },
	disabledBox: {
		borderRadius: 10,
		borderWidth: 1.5,
		borderStyle: "dashed",
		paddingVertical: 18,
		paddingHorizontal: 14,
		alignItems: "center",
	},
	disabledBoxText: { textAlign: "center", lineHeight: 19 },
	inputGroup: { marginBottom: 14 },
	inputLabel: { fontWeight: "600", marginBottom: 8 },
	inputWrapper: {
		flexDirection: "row",
		alignItems: "center",
		borderRadius: 10,
		borderWidth: 1,
		paddingHorizontal: 14,
		height: 48,
	},
	textInput: { flex: 1, height: 48, padding: 0 },
	unitText: { fontWeight: "600", marginLeft: 8 },
	errorText: { color: "#E53E3E", marginTop: 6, lineHeight: 17 },
	hintText: { lineHeight: 17, marginTop: 2 },
	bottomBar: { paddingHorizontal: 16, paddingVertical: 14, paddingBottom: 20 },
	saveButton: {
		backgroundColor: "#C5A77D",
		borderRadius: 14,
		paddingVertical: 16,
		alignItems: "center",
		justifyContent: "center",
	},
	saveButtonText: { color: "#fff", fontWeight: "700", letterSpacing: 0.3 },
});

export default DeviceConfigurationScreen;
