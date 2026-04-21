import { Modal, View, Text, TouchableOpacity, StyleSheet } from "react-native";
import Slider from "@react-native-community/slider";
import { useState } from "react";
import {
	addPendingSetting,
	SERVER,
	SETTINGS_KEY,
	TemperatureIcon,
	thermoStatSettings,
} from "@packages/shared";
import { sendSocketIOMessage } from "@packages/shared/src/commonService/messageTransfer/sendSocketIOMessage";
import { useDispatch } from "react-redux";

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
}) {
	const Dispatch = useDispatch();
	const [pendingTemp, setPendingTemp] = useState(currentTemp);

	const handleSetTempConfirm = async (tempValue) => {
		// only sends ONE message on confirm — no continuous sending
		try {
			const frameData = { set_temp: tempValue, paramId: 1, setorquery: 1 };
			const frame = await thermoStatSettings(frameData);
			sendSocketIOMessage(frame, serial_no, SERVER, undefined, undefined, [84], "", "");
			Dispatch(addPendingSetting({ paramId: 1, key: SETTINGS_KEY.SET_TEMP, value: tempValue }));
		} catch (e) {
			console.error(e);
		}
	};
	const handleConfirm = () => {
		handleSetTempConfirm(Math.round(pendingTemp));
		onClose();
	};

	return (
		<Modal transparent visible={visible} animationType="slide" onRequestClose={onClose}>
			<TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={onClose} />
			<View style={[styles.sheet, { backgroundColor: theme.colors.card1 }]}>
				{/* Handle bar */}
				<View style={styles.handle} />

				{/* Header */}
				<View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 4 }}>
					<TemperatureIcon width={16} height={16} color="#c9952a" />
					<Text style={{ fontSize: rfFromPx(15), fontWeight: "600", color: theme.colors.text }}>
						Temperature Setting
					</Text>
				</View>
				<Text
					style={{
						fontSize: rfFromPx(12),
						color: theme.colors.textSecondary,
						marginBottom: hpFromPx(16),
						lineHeight: 18,
					}}
				>
					System controls power based on this setpoint. Device turns ON/OFF automatically.
				</Text>

				{/* Temp display */}
				<View
					style={{
						flexDirection: "row",
						justifyContent: "space-between",
						alignItems: "center",
						marginBottom: hpFromPx(12),
					}}
				>
					<Text style={{ fontSize: rfFromPx(14), color: theme.colors.textSecondary }}>
						Temperature
					</Text>
					<Text style={{ fontSize: rfFromPx(24), fontWeight: "600", color: "#c9952a" }}>
						{Math.round(pendingTemp)}°C
					</Text>
				</View>

				{/* Slider */}
				<View
					style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: hpFromPx(20) }}
				>
					<Text style={{ fontSize: rfFromPx(11), color: theme.colors.textSecondary }}>16°</Text>
					<Slider
						style={{ flex: 1 }}
						minimumValue={16}
						maximumValue={40}
						step={1}
						value={pendingTemp}
						onValueChange={setPendingTemp}
						minimumTrackTintColor="#c9952a"
						maximumTrackTintColor={theme.colors.divider1}
						thumbTintColor="#c9952a"
					/>
					<Text style={{ fontSize: rfFromPx(11), color: theme.colors.textSecondary }}>40°</Text>
				</View>

				{/* Buttons */}
				<View style={{ flexDirection: "row", gap: wpFromPx(10) }}>
					<TouchableOpacity
						onPress={onClose}
						style={[
							styles.btn,
							{
								flex: 1,
								backgroundColor: theme.colors.secondary,
								borderColor: theme.colors.divider1,
								borderWidth: 1,
							},
						]}
					>
						<Text style={{ color: theme.colors.textSecondary, fontSize: rfFromPx(14) }}>Cancel</Text>
					</TouchableOpacity>
					<TouchableOpacity
						onPress={handleConfirm}
						style={[styles.btn, { flex: 2, backgroundColor: "#c9952a" }]}
					>
						<Text style={{ color: "#fff", fontSize: rfFromPx(14), fontWeight: "600" }}>
							Confirm & Send
						</Text>
					</TouchableOpacity>
				</View>
			</View>
		</Modal>
	);
}

const styles = StyleSheet.create({
	backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)" },
	sheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingTop: 12 },
	handle: {
		width: 36,
		height: 4,
		borderRadius: 2,
		backgroundColor: "#D0CBC1",
		alignSelf: "center",
		marginBottom: 16,
	},
	btn: {
		borderRadius: 14,
		paddingVertical: 13,
		alignItems: "center",
		justifyContent: "center",
	},
});
