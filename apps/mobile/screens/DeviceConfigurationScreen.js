import React, { useState } from "react";
import {
	View,
	Text,
	StyleSheet,
	ScrollView,
	TextInput,
	SafeAreaView,
	KeyboardAvoidingView,
	Platform,
	Keyboard,
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useDispatch, useSelector } from "react-redux";
import ToggleSwitch from "toggle-switch-react-native";
import {
	PeriodicSetMsg,
	updateDeviceSettings,
	useTheme,
	elementProps,
	apiService,
} from "@packages/shared";
import { sendMessage } from "../Application_Configuration_Modules/Pairing_Communication_Module/messageSender/messageSender";
import { toastShow } from "../Application_Configuration_Modules/screenComponents/All_toast";
import HeaderComponent from "../components/header_component";
import ButtonComponent from "../components/btn_Component";
import { useResponsive } from "../config/responsiveConvert";
import { FONT_FAMILY_BOLD, FONT_FAMILY_REGULAR } from "../config/theme";
import { MOBILE_SCREEN_PADDING } from "../utils/Utils";

// Fixed voltage thresholds sent to a three-phase device (not user editable here).
const LOW_VOLTAGE_THRESHOLD = 200;
const HIGH_VOLTAGE_THRESHOLD = 260;
// Load-current input bounds (Amps).
const MAX_LOAD_CURRENT = 30;

/**
 * DeviceConfigurationScreen — initial on-device configuration for a three-phase
 * device (product type 8), shown right after pairing + SIM authentication.
 *
 * The user configures:
 *   • Phase No Load & Phase Reverse detection   (msg-id 49, parameterID 8)
 *   • Phase Load current thresholds (min / full) (msg-id 49, parameterID 6)
 *   • Dry-run protection                          (msg-id 49, parameterID 7)
 * Voltage thresholds (parameterID 5) are sent with fixed values.
 *
 * On save the settings are persisted to redux (settings_data[serial_no]),
 * pushed to the device as msg-id 49 frames, and then onConfigurationComplete()
 * is invoked (which finalizes the add-device flow back in AddDevice).
 */
const DeviceConfigurationScreen = () => {
	const navigation = useNavigation();
	const route = useRoute();
	const dispatch = useDispatch();
	const { theme } = useTheme();
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { hpFromPx } = useResponsive();

	const {
		serial_no,
		device_id,
		motor_id = 0,
		onConfigurationComplete,
		settings_params,
	} = route.params || {};

	// ─── State (seeded from optional settings_params, else sensible defaults) ──
	const [phaseDetectionEnabled, setPhaseDetectionEnabled] = useState(
		settings_params?.noload_and_rev_det ?? settings_params?.phase_no_load_det ?? true,
	);
	const [dryRunProtectionEnabled, setDryRunProtectionEnabled] = useState(
		settings_params?.dry_run_prot ?? true,
	);
	const [phaseLoadEnabled, setPhaseLoadEnabled] = useState(
		settings_params?.min_load_thrs != null && settings_params?.max_load_thrs != null,
	);
	const [minLoadCurrent, setMinLoadCurrent] = useState(
		settings_params?.min_load_thrs != null ? String(settings_params.min_load_thrs) : "",
	);
	const [fullLoadCurrent, setFullLoadCurrent] = useState(
		settings_params?.max_load_thrs != null ? String(settings_params.max_load_thrs) : "",
	);
	const [minError, setMinError] = useState("");
	const [fullError, setFullError] = useState("");
	const [saving, setSaving] = useState(false);

	const cardBg = { backgroundColor: app_theme?.mode === "dark" ? "#23262A" : "#ffffff" };
	const textColor = { color: app_theme?.mode === "dark" ? "#F2F2F2" : "#323232" };

	// ─── Validation ────────────────────────────────────────────────────────────
	// Accepts positive floats up to MAX_LOAD_CURRENT amps (e.g. "2.5", "15.75").
	const validCurrentInput = (val) => /^\d{0,3}(\.\d{0,2})?$/.test(val);

	const handleMinChange = (text) => {
		if (text === "" || validCurrentInput(text)) {
			setMinLoadCurrent(text);
			setMinError("");
		}
	};
	const handleFullChange = (text) => {
		if (text === "" || validCurrentInput(text)) {
			setFullLoadCurrent(text);
			setFullError("");
		}
	};

	const validatePhaseLoad = () => {
		if (!phaseLoadEnabled) return true;

		const min = parseFloat(minLoadCurrent);
		const full = parseFloat(fullLoadCurrent);
		let ok = true;

		if (!minLoadCurrent || isNaN(min) || min <= 0 || min > MAX_LOAD_CURRENT) {
			setMinError(`Enter a value between 0 and ${MAX_LOAD_CURRENT} A`);
			ok = false;
		}
		if (!fullLoadCurrent || isNaN(full) || full <= 0 || full > MAX_LOAD_CURRENT) {
			setFullError(`Enter a value between 0 and ${MAX_LOAD_CURRENT} A`);
			ok = false;
		}
		if (ok && min >= full) {
			setFullError("Full load must be greater than min load");
			ok = false;
		}
		return ok;
	};

	// ─── Settings object shared by the server API + redux ────────────────────
	const buildSettingsPayload = () => ({
		low_vol_thrs: LOW_VOLTAGE_THRESHOLD,
		high_vol_thrs: HIGH_VOLTAGE_THRESHOLD,
		min_load_thrs: phaseLoadEnabled ? parseFloat(parseFloat(minLoadCurrent).toFixed(2)) : null,
		max_load_thrs: phaseLoadEnabled ? parseFloat(parseFloat(fullLoadCurrent).toFixed(2)) : null,
		dry_run_prot: dryRunProtectionEnabled,
		noload_and_rev_det: phaseDetectionEnabled,
		adv_energy_pow_mode: false,
		phase_loss: false,
	});

	// ─── Encode + send msg-id 49 frames to the device ─────────────────────────
	const sendDeviceMessages = async () => {
		// parameterID 5 — voltage thresholds (threshold_set_bit 3 = both low + high)
		const { frame: vF, trancact: vT, data: vD } = await PeriodicSetMsg(5, {
			threshold_set_bit: 3,
			low_voltage_value: LOW_VOLTAGE_THRESHOLD,
			high_voltage_value: HIGH_VOLTAGE_THRESHOLD,
			energy_id: motor_id,
		});
		await sendMessage(vF, serial_no, undefined, undefined, undefined, 49, vT, vD);

		// parameterID 6 — load current thresholds (float A; ×100 handled in encoder)
		if (phaseLoadEnabled) {
			const { frame: cF, trancact: cT, data: cD } = await PeriodicSetMsg(6, {
				threshold_set_bit: 1,
				minimum_current_threshold: parseFloat(parseFloat(minLoadCurrent).toFixed(2)),
				max_current_threshold: parseFloat(parseFloat(fullLoadCurrent).toFixed(2)),
				motor_id,
			});
			await sendMessage(cF, serial_no, undefined, undefined, undefined, 49, cT, cD);
		}

		// parameterID 7 — dry-run protection
		const { frame: dF, trancact: dT, data: dD } = await PeriodicSetMsg(7, {
			enable_disable_bit: dryRunProtectionEnabled ? 1 : 0,
			motor_id,
		});
		await sendMessage(dF, serial_no, undefined, undefined, undefined, 49, dT, dD);

		// parameterID 8 — phase no-load / phase reverse detection
		const { frame: pF, trancact: pT, data: pD } = await PeriodicSetMsg(8, {
			enable_disable_bit: phaseDetectionEnabled ? 1 : 0,
			motor_id,
		});
		await sendMessage(pF, serial_no, undefined, undefined, undefined, 49, pT, pD);
	};

	const handleSave = async () => {
		Keyboard.dismiss();
		if (!validatePhaseLoad()) return;

		const settingsPayload = buildSettingsPayload();
		try {
			setSaving(true);

			// 1) Persist to the server
			const res = await apiService({
				method: "post",
				url: "v3/devices/update-device-info",
				data: { device_id, settings: settingsPayload },
			});
			if (res?.status !== 200 && !res?.data?.success) {
				setSaving(false);
				toastShow("Couldn't save settings on the server. Please try again.");
				return;
			}

			// 2) Persist locally (redux) — keep the local-only enable flag too
			dispatch(
				updateDeviceSettings({
					serial_no,
					settings: { ...settingsPayload, load_thrs_enable: phaseLoadEnabled },
				}),
			);

			// 3) Push to the device (msg-id 49)
			await sendDeviceMessages();

			setSaving(false);

			// The add-device flow provides onConfigurationComplete, which shows the
			// "Device added successfully" popup and then finishes → Unlinked Devices.
			if (typeof onConfigurationComplete === "function") {
				await onConfigurationComplete();
			} else {
				toastShow("Device configuration saved");
				navigation.goBack();
			}
		} catch (err) {
			setSaving(false);
			toastShow("Failed to save configuration. Please try again.");
		}
	};

	const styles = getStyles(hpFromPx, isTablet);

	return (
		<SafeAreaView
			{...elementProps("DeviceConfig_Container")}
			style={[styles.container, { backgroundColor: theme.colors.background }]}
		>
			<HeaderComponent
				navigation={navigation}
				showMenu={true}
				theme={theme}
				title={"Device Configuration"}
				{...elementProps("DeviceConfig_Header")}
			/>

			<KeyboardAvoidingView
				style={{ flex: 1 }}
				behavior={Platform.OS === "ios" ? "padding" : "height"}
				keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
			>
				<ScrollView
					contentContainerStyle={styles.scrollContent}
					showsVerticalScrollIndicator={false}
					style={{ backgroundColor: theme.colors.background, paddingHorizontal: MOBILE_SCREEN_PADDING }}
				>
					<Text style={[styles.introText, { color: "#797979" }]}>
						Configure the protection features for your three-phase device. You can change these
						anytime from Device Settings.
					</Text>

					{/* ── Phase No Load & Phase Reverse ── */}
					<View style={[styles.card, cardBg]}>
						<View style={styles.row}>
							<Text style={[styles.label, textColor]}>Phase No Load & Phase Reverse Detection</Text>
							<ToggleSwitch
								onColor={"#cbaf87"}
								offColor={"#E6EBEC"}
								thumbOnStyle={{ backgroundColor: "white" }}
								thumbOffStyle={{ backgroundColor: "#cbaf87" }}
								size="medium"
								isOn={phaseDetectionEnabled}
								onToggle={setPhaseDetectionEnabled}
								{...elementProps("DeviceConfig_PhaseDetection_Toggle")}
							/>
						</View>
						<Text style={styles.desc}>
							When enabled, the device shuts off on a no-load condition or when the R-Y-B phase
							sequence is reversed, protecting the connected motor.
						</Text>
					</View>

					{/* ── Phase Load Threshold ── */}
					<View style={[styles.card, cardBg]}>
						<View style={styles.row}>
							<Text style={[styles.label, textColor]}>Phase Load Threshold</Text>
							<ToggleSwitch
								onColor={"#cbaf87"}
								offColor={"#E6EBEC"}
								thumbOnStyle={{ backgroundColor: "white" }}
								thumbOffStyle={{ backgroundColor: "#cbaf87" }}
								size="medium"
								isOn={phaseLoadEnabled}
								onToggle={setPhaseLoadEnabled}
								{...elementProps("DeviceConfig_PhaseLoad_Toggle")}
							/>
						</View>
						<Text style={styles.desc}>
							Protects the motor when the current drops below the minimum or rises above the full
							load threshold.
						</Text>

						{phaseLoadEnabled && (
							<>
								<Text style={[styles.inputLabel, textColor]}>Minimum Load Current (A)</Text>
								<View style={[styles.inputWrapper, { backgroundColor: app_theme?.background }]}>
									<TextInput
										{...elementProps("DeviceConfig_MinLoad_Input")}
										style={[styles.textInput, textColor]}
										value={minLoadCurrent}
										onChangeText={handleMinChange}
										keyboardType="decimal-pad"
										placeholder={`0 - ${MAX_LOAD_CURRENT}`}
										placeholderTextColor="#797979"
										maxLength={6}
									/>
									<Text style={styles.unitText}>A</Text>
								</View>
								{!!minError && <Text style={styles.errorText}>{minError}</Text>}

								<Text style={[styles.inputLabel, textColor, { marginTop: hpFromPx(12) }]}>
									Full Load Current (A)
								</Text>
								<View style={[styles.inputWrapper, { backgroundColor: app_theme?.background }]}>
									<TextInput
										{...elementProps("DeviceConfig_FullLoad_Input")}
										style={[styles.textInput, textColor]}
										value={fullLoadCurrent}
										onChangeText={handleFullChange}
										keyboardType="decimal-pad"
										placeholder={`0 - ${MAX_LOAD_CURRENT}`}
										placeholderTextColor="#797979"
										maxLength={6}
									/>
									<Text style={styles.unitText}>A</Text>
								</View>
								{!!fullError && <Text style={styles.errorText}>{fullError}</Text>}
							</>
						)}
					</View>

					{/* ── Dry Run Protection ── */}
					<View style={[styles.card, cardBg]}>
						<View style={styles.row}>
							<Text style={[styles.label, textColor]}>Dry Run Protection</Text>
							<ToggleSwitch
								onColor={"#cbaf87"}
								offColor={"#E6EBEC"}
								thumbOnStyle={{ backgroundColor: "white" }}
								thumbOffStyle={{ backgroundColor: "#cbaf87" }}
								size="medium"
								isOn={dryRunProtectionEnabled}
								onToggle={setDryRunProtectionEnabled}
								{...elementProps("DeviceConfig_DryRun_Toggle")}
							/>
						</View>
						<Text style={styles.desc}>
							When enabled, the device detects a dry-run (no water/flow) condition and automatically
							shuts off the motor to prevent damage.
						</Text>
					</View>
				</ScrollView>

				<View style={[styles.bottomContainer, { backgroundColor: theme.colors.background }]}>
					<ButtonComponent
						{...elementProps("DeviceConfig_Save_Button")}
						buttonName={"Save Configuration"}
						onPress={handleSave}
						loader={saving}
						disabled={saving}
					/>
				</View>
			</KeyboardAvoidingView>
		</SafeAreaView>
	);
};

const getStyles = (hpFromPx, isTablet) =>
	StyleSheet.create({
		container: { flex: 1 },
		scrollContent: { paddingVertical: hpFromPx(16), paddingBottom: hpFromPx(24) },
		introText: {
			fontFamily: FONT_FAMILY_REGULAR,
			fontSize: 13,
			marginBottom: hpFromPx(14),
			lineHeight: 19,
		},
		card: {
			borderRadius: 14,
			padding: 16,
			marginBottom: hpFromPx(14),
		},
		row: {
			flexDirection: "row",
			alignItems: "center",
			justifyContent: "space-between",
		},
		label: {
			flex: 1,
			paddingRight: 12,
			fontFamily: FONT_FAMILY_BOLD,
			fontSize: isTablet ? 16 : 14,
		},
		desc: {
			marginTop: hpFromPx(10),
			color: "#797979",
			fontFamily: FONT_FAMILY_REGULAR,
			fontSize: 12,
			lineHeight: 18,
		},
		inputLabel: {
			marginTop: hpFromPx(14),
			marginBottom: hpFromPx(6),
			fontFamily: FONT_FAMILY_REGULAR,
			fontSize: 13,
		},
		inputWrapper: {
			flexDirection: "row",
			alignItems: "center",
			borderWidth: 1,
			borderColor: "#E0E0E0",
			borderRadius: 10,
			paddingHorizontal: 12,
		},
		textInput: {
			flex: 1,
			height: 46,
			fontFamily: FONT_FAMILY_REGULAR,
			fontSize: 15,
		},
		unitText: {
			color: "#797979",
			fontFamily: FONT_FAMILY_BOLD,
			fontSize: 14,
		},
		errorText: {
			marginTop: 6,
			paddingLeft: 4,
			color: "#E53935",
			fontFamily: FONT_FAMILY_REGULAR,
			fontSize: 12,
		},
		bottomContainer: {
			paddingHorizontal: MOBILE_SCREEN_PADDING,
			paddingVertical: hpFromPx(12),
		},
	});

export default DeviceConfigurationScreen;
