import { Modal, View, Text, TouchableOpacity, StyleSheet, Animated } from "react-native";
import Slider from "@react-native-community/slider";
import { useRef, useState, useEffect } from "react";
import {
	addPendingSetting,
	clearPendingSettings,
	SERVER,
	SETTINGS_KEY,
	TemperatureIcon,
	thermoStatSettings,
	elementProps,
	setSettingsInfo,
} from "@packages/shared";
import { sendSocketIOMessage } from "@packages/shared/src/commonService/messageTransfer/sendSocketIOMessage";
import { useDispatch } from "react-redux";
import ButtonComponent from "../btn_Component";
import TransparentButton from "../../utils/TransparentBtn";

export default function SetTemperatureModal({
	visible,
	onClose,
	onConfirm,
	currentTemp = 24,
	theme,
	rfFromPx,
	hpFromPx,
	wpFromPx,
	serial_no,
	deviceId,
}) {
	const Dispatch = useDispatch();
	const [pendingTemp, setPendingTemp] = useState(currentTemp);
	const sheetHeight = useRef(0);
	const slideAnim = useRef(new Animated.Value(800)).current; // start far off-screen
	useEffect(() => {
		if (visible) {
			setPendingTemp(currentTemp);
		}
	}, [visible, currentTemp]);
	const handleLayout = (e) => {
		const h = e.nativeEvent.layout.height;
		if (h && sheetHeight.current === 0) {
			sheetHeight.current = h;
			// If modal just became visible, snap to correct off-screen position first
			if (visible) {
				triggerSlideIn();
			}
		}
	};

	const triggerSlideIn = () => {
		slideAnim.setValue(sheetHeight.current || 800); // start exactly at sheet height
		Animated.spring(slideAnim, {
			toValue: 0,
			useNativeDriver: true,
			bounciness: 4,
		}).start();
	};

	const triggerSlideOut = () => {
		Animated.timing(slideAnim, {
			toValue: sheetHeight.current || 800,
			duration: 250,
			useNativeDriver: true,
		}).start();
	};

	useEffect(() => {
		if (visible) {
			triggerSlideIn();
		} else {
			triggerSlideOut();
		}
	}, [visible]);

	useEffect(() => {
		setPendingTemp(currentTemp);
	}, [currentTemp]);

	const handleSetTempConfirm = async (tempValue) => {
		try {
			const frameData = { room_temp_setpoint: tempValue, paramId: 2 };
			const frame = await thermoStatSettings(frameData);

			sendSocketIOMessage(frame, serial_no, SERVER, undefined, undefined, [84], "", "");
			setSettingsInfo({
				deviceId: deviceId,
				paramId: 2,
				key: SETTINGS_KEY.SET_TEMP,
				value: tempValue,
			});
			// Dispatch(clearPendingSettings());
			// Dispatch(addPendingSetting({ paramId: 2, key: SETTINGS_KEY.SET_TEMP, value: tempValue }));
		} catch (e) {
			console.error(e);
		}
	};

	const handleConfirm = () => {
		handleSetTempConfirm(Math.round(pendingTemp));
		onClose();
	};

	return (
		<Modal transparent visible={visible} animationType="none" onRequestClose={onClose}>
			{/* Backdrop — static, never animates */}
			<TouchableOpacity
				{...elementProps("SetTemperatureModal_Close_Button")}
				style={styles.backdrop}
				activeOpacity={1}
				onPress={onClose}
			/>

			{/* Sheet — slides up independently */}
			<Animated.View
				onLayout={handleLayout}
				style={[
					styles.sheet,
					{ backgroundColor: theme.colors.card1 },
					{ transform: [{ translateY: slideAnim }] },
				]}
			>
				{/* Handle bar */}
				<View {...elementProps("SetTemperatureModal_Container")} style={styles.handle} />

				{/* Header row */}
				<View style={styles.headerRow}>
					<View style={[styles.iconCircle, { backgroundColor: theme.colors.primaryBrand + "18" }]}>
						<TemperatureIcon width={18} height={18} color={theme.colors.primaryBrand} />
					</View>
					<View style={{ flex: 1 }}>
						<Text style={[styles.headerTitle, { color: theme.colors.text, fontSize: rfFromPx(16) }]}>
							Set Temperature
						</Text>
						<Text
							style={[
								styles.headerSub,
								{ color: theme.colors.textSecondary, fontSize: rfFromPx(12) },
							]}
						>
							System controls power automatically. Based on the temperature setpoint below, the device
							turns ON/OFF as needed to maintain your desired comfort level. Drag the slider to adjust
							the target temperature.
						</Text>
					</View>
				</View>

				{/* Divider */}
				<View style={[styles.divider, { backgroundColor: theme.colors.divider1 }]} />

				{/* Big temp display */}
				<View style={styles.tempDisplay}>
					<Text
						style={[styles.tempValue, { color: theme.colors.primaryBrand, fontSize: rfFromPx(56) }]}
					>
						{Math.round(pendingTemp)}°
					</Text>
					<Text
						style={[styles.tempUnit, { color: theme.colors.textSecondary, fontSize: rfFromPx(16) }]}
					>
						Celsius
					</Text>
				</View>

				{/* Slider section */}
				<View
					style={[
						styles.sliderCard,
						{
							backgroundColor: theme.colors.primaryBrand + "0D",
							borderColor: theme.colors.primaryBrand + "22",
						},
					]}
				>
					{/* Min / Max labels */}
					<View style={styles.sliderLabels}>
						<View style={styles.sliderLabelItem}>
							<Text
								style={[
									styles.sliderLabelVal,
									{ color: theme.colors.primaryBrand, fontSize: rfFromPx(13) },
								]}
							>
								16°C
							</Text>
							<Text
								style={[
									styles.sliderLabelHint,
									{ color: theme.colors.textSecondary, fontSize: rfFromPx(10) },
								]}
							>
								Min
							</Text>
						</View>
						<View style={[styles.sliderLabelItem, { alignItems: "flex-end" }]}>
							<Text
								style={[
									styles.sliderLabelVal,
									{ color: theme.colors.primaryBrand, fontSize: rfFromPx(13) },
								]}
							>
								40°C
							</Text>
							<Text
								style={[
									styles.sliderLabelHint,
									{ color: theme.colors.textSecondary, fontSize: rfFromPx(10) },
								]}
							>
								Max
							</Text>
						</View>
					</View>

					{/* Slider */}
					<Slider
						style={styles.slider}
						minimumValue={16}
						maximumValue={40}
						step={1}
						value={pendingTemp}
						onValueChange={setPendingTemp}
						minimumTrackTintColor={theme.colors.primaryBrand}
						maximumTrackTintColor={theme.colors.divider1}
						thumbTintColor={theme.colors.primaryBrand}
					/>

					{/* Hint */}
					<Text
						style={[
							styles.sliderHint,
							{ color: theme.colors.textSecondary, fontSize: rfFromPx(11) },
						]}
					>
						Drag to adjust target temperature
					</Text>
				</View>

				{/* Buttons */}
				<View style={styles.buttonStack}>
					<ButtonComponent buttonName={"Set Temperature"} onPress={handleConfirm} />
					<TransparentButton label={"Cancel"} onPress={onClose} />
				</View>
			</Animated.View>
		</Modal>
	);
}

const styles = StyleSheet.create({
	backdrop: {
		...StyleSheet.absoluteFillObject,
		backgroundColor: "rgba(0,0,0,0.45)",
	},
	sheet: {
		position: "absolute",
		bottom: 0,
		left: 0,
		right: 0,
		borderTopLeftRadius: 28,
		borderTopRightRadius: 28,
		paddingHorizontal: 20,
		paddingTop: 14,
		paddingBottom: 32,
	},
	handle: {
		width: 40,
		height: 4,
		borderRadius: 2,
		backgroundColor: "#D0CBC1",
		alignSelf: "center",
		marginBottom: 20,
	},
	headerRow: {
		flexDirection: "row",
		alignItems: "center",
		gap: 12,
		marginBottom: 16,
	},
	iconCircle: {
		width: 40,
		height: 40,
		borderRadius: 20,
		alignItems: "center",
		justifyContent: "center",
	},
	headerTitle: {
		fontWeight: "600",
		marginBottom: 2,
	},
	headerSub: {
		lineHeight: 16,
	},
	divider: {
		height: 0.5,
		marginBottom: 20,
	},
	tempDisplay: {
		flexDirection: "row",
		alignItems: "flex-start",
		justifyContent: "center",
		gap: 4,
		marginBottom: 20,
	},
	tempValue: {
		fontWeight: "700",
		lineHeight: 64,
	},
	tempUnit: {
		marginTop: 16,
		fontWeight: "500",
	},
	sliderCard: {
		borderRadius: 16,
		borderWidth: 1,
		paddingHorizontal: 16,
		paddingTop: 14,
		paddingBottom: 10,
		marginBottom: 24,
	},
	sliderLabels: {
		flexDirection: "row",
		justifyContent: "space-between",
		marginBottom: 4,
	},
	sliderLabelItem: {
		alignItems: "flex-start",
	},
	sliderLabelVal: {
		fontWeight: "600",
	},
	sliderLabelHint: {
		marginTop: 1,
	},
	slider: {
		width: "100%",
		height: 44,
	},
	sliderHint: {
		textAlign: "center",
		marginTop: 2,
	},
	buttonStack: {
		flexDirection: "column",
		gap: 10,
	},
});
