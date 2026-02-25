import React, { useState, useEffect, useRef } from "react";
import {
	View,
	Text,
	Modal,
	TouchableOpacity,
	StyleSheet,
	ScrollView,
	Animated,
	Dimensions,
} from "react-native";
import ConfirmationModal from "./ConfirmationModal";
import { AUTH_SUB_URL, createPayload, USERTOKEN } from "@repo/auth";
import { apiService } from "../../Application_Configuration_Modules/api/api_service";
import { useDispatch } from "react-redux";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation } from "@react-navigation/native";
import { setUserId, setUserToken } from "@packages/shared/src/redux/slice/user_slice";
import Entypo from "react-native-vector-icons/Entypo";
import Feather from "react-native-vector-icons/Feather";
import Fontisto from "react-native-vector-icons/Fontisto";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

const DeviceLimitModal = ({
	visible,
	onClose,
	sessionList = [],
	max_sessions = 0,
	token,
	user_id,
	theme,
}) => {
	const dispatch = useDispatch();
	const [selectedDevices, setSelectedDevices] = useState([]);
	const [showConfirmation, setShowConfirmation] = useState(false);
	const slideAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
	const fadeAnim = useRef(new Animated.Value(0)).current;
	const navigation = useNavigation();

	// Use sessionList from props or fallback to empty array
	const devices = sessionList.length > 0 ? sessionList : [];

	useEffect(() => {
		if (visible) {
			// Animate in
			Animated.parallel([
				Animated.timing(fadeAnim, {
					toValue: 1,
					duration: 300,
					useNativeDriver: true,
				}),
				Animated.spring(slideAnim, {
					toValue: 0,
					tension: 65,
					friction: 11,
					useNativeDriver: true,
				}),
			]).start();
		} else {
			// Reset animations
			slideAnim.setValue(SCREEN_HEIGHT);
			fadeAnim.setValue(0);
		}
	}, [visible]);

	const handleClose = () => {
		// Animate out
		Animated.parallel([
			Animated.timing(fadeAnim, {
				toValue: 0,
				duration: 200,
				useNativeDriver: true,
			}),
			Animated.timing(slideAnim, {
				toValue: SCREEN_HEIGHT,
				duration: 250,
				useNativeDriver: true,
			}),
		]).start(() => {
			onClose();
			setSelectedDevices([]);
		});
	};

	const handleDeviceToggle = (device) => {
		setSelectedDevices((prev) => {
			const isSelected = prev.some((d) => d._id === device._id);
			if (isSelected) {
				// Remove device if already selected
				return prev.filter((d) => d._id !== device._id);
			} else {
				// Add device with _id and socket_id format
				return [...prev, { _id: device._id, socket_id: device.socket_id }];
			}
		});
	};

	const handleRemoveAndContinue = () => {
		if (selectedDevices.length > 0) {
			setShowConfirmation(true);
		}
	};

	const confirmRemoval = async () => {
		const payload = await createPayload({
			url: AUTH_SUB_URL.REMOVE_SESSION,
			method: "post",
			data: {
				sessions: selectedDevices,
			},
		});
		// Add your device removal logic here
		const response = await apiService(payload);
		if (response?.status >= 200 && response?.status < 300) {
			// Successfully removed sessions, proceed with login
			await AsyncStorage.setItem(USERTOKEN, token);
			dispatch(setUserToken(token));
			dispatch(setUserId(user_id));
			navigation.navigate("Home");
			setShowConfirmation(false);
			handleClose();
		} else {
			setShowConfirmation(false);
			handleClose();
		}
	};

	const cancelRemoval = () => {
		setShowConfirmation(false);
	};

	const handleLogoutAll = () => {
		console.log("Logging out from all other devices");
		// Add logout all logic here
		handleClose();
	};

	// Get device icon based on platform
	const getDeviceIcon = (device) => {
		const platform = device?.platform_flag?.toLowerCase() || "";
		if (platform.includes("mobile") || platform.includes("phone"))
			return <Entypo name="mobile" size={20} />;
		if (platform.includes("web")) return <Feather name="chrome" color="#000" size={20} />;
		if (platform.includes("desktop") || platform.includes("mac"))
			return <Fontisto name="desktop" size={20} />;
		return <Entypo name="device-laptop" size={20} />;
	};

	return (
		<Modal visible={visible} transparent animationType="none" onRequestClose={handleClose}>
			<Animated.View style={[styles.overlay, { opacity: fadeAnim }]}>
				<Animated.View
					style={[
						styles.modalContainer,
						{
							transform: [{ translateY: slideAnim }],
							backgroundColor: theme.colors.inputcolors.background,
						},
					]}
				>
					{/* Close Button */}
					<TouchableOpacity style={styles.closeButton} onPress={handleClose}>
						<Text style={[styles.closeIcon, { color: theme.colors.text }]}>×</Text>
					</TouchableOpacity>

					{/* Header */}
					<Text style={[styles.title, { color: theme.colors.text }]}>Device Limit Reached</Text>
					<Text style={[styles.subtitle, { color: theme.colors.text }]}>
						You can only be logged in on {max_sessions} devices. Select one device to remove and
						continue login
					</Text>

					<Text style={styles.deviceCount}>
						{devices.length} / {max_sessions} Active Devices
					</Text>

					{/* Device List */}
					<ScrollView showsVerticalScrollIndicator={false} style={styles.deviceList}>
						{devices.map((device, index) => {
							const isSelected = selectedDevices.some((d) => d._id === device._id);
							return (
								<TouchableOpacity
									key={device._id || device.id || index}
									style={styles.deviceItem}
									onPress={() => handleDeviceToggle(device)}
									activeOpacity={0.7}
								>
									<View style={styles.deviceInfo}>
										<Text style={styles.deviceIcon}>{getDeviceIcon(device)}</Text>
										<Text style={styles.deviceName}>
											{device.client_name || device.name || `Device ${index + 1}`}
										</Text>
									</View>
									<View style={[styles.checkbox, isSelected && styles.checkboxSelected]}>
										{isSelected && <Text style={styles.checkmark}>✓</Text>}
									</View>
								</TouchableOpacity>
							);
						})}
					</ScrollView>

					{/* Logout All Link */}
					{/* <TouchableOpacity onPress={handleLogoutAll}>
						<Text style={styles.logoutLink}>Logout from all other devices</Text>
					</TouchableOpacity> */}

					{/* Action Buttons */}
					<TouchableOpacity
						style={[
							styles.continueButton,
							{
								backgroundColor: theme.colors.textSecondary,
								borderRadius: theme.buttons.borderRadius,
							},
							selectedDevices.length === 0 && styles.continueButtonDisabled,
						]}
						onPress={handleRemoveAndContinue}
						disabled={selectedDevices.length === 0}
						activeOpacity={0.8}
					>
						<Text style={styles.continueButtonText}>Remove & Continue</Text>
					</TouchableOpacity>

					<TouchableOpacity
						style={[
							styles.cancelButton,
							{
								borderColor: theme.colors.inputcolors.border,
								borderWidth: 1,
								borderRadius: theme.buttons.borderRadius,
							},
						]}
						onPress={handleClose}
					>
						<Text style={styles.cancelButtonText}>Cancel</Text>
					</TouchableOpacity>
				</Animated.View>

				{/* Confirmation Modal */}
				<ConfirmationModal
					visible={showConfirmation}
					onConfirm={confirmRemoval}
					onCancel={cancelRemoval}
					deviceCount={selectedDevices.length}
					theme={theme}
				/>
			</Animated.View>
		</Modal>
	);
};

const styles = StyleSheet.create({
	overlay: {
		flex: 1,
		backgroundColor: "#00000033",
		justifyContent: "center",
		alignItems: "center",
		padding: 20,
	},
	modalContainer: {
		// backgroundColor: "#FFF",
		borderRadius: 16,
		padding: 24,
		width: "100%",
		maxWidth: 400,
		maxHeight: "80%",
	},
	closeButton: {
		position: "absolute",
		top: 16,
		right: 16,
		width: 32,
		height: 32,
		alignItems: "center",
		justifyContent: "center",
		zIndex: 1,
	},
	closeIcon: {
		fontSize: 28,
		color: "#666",
		fontWeight: "300",
	},
	title: {
		fontSize: 20,
		fontWeight: "600",
		color: "#333",
		marginBottom: 8,
	},
	subtitle: {
		fontSize: 14,
		color: "#666",
		lineHeight: 20,
		marginBottom: 16,
	},
	deviceCount: {
		fontSize: 13,
		color: "#999",
		marginBottom: 16,
	},
	deviceList: {
		marginBottom: 16,
	},
	deviceItem: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		paddingVertical: 16,
		borderBottomWidth: 1,
		borderBottomColor: "#F0F0F0",
	},
	deviceInfo: {
		flexDirection: "row",
		alignItems: "center",
		flex: 1,
	},
	deviceIcon: {
		fontSize: 20,
		marginRight: 12,
	},
	deviceName: {
		fontSize: 15,
		color: "#333",
	},
	checkbox: {
		width: 20,
		height: 20,
		borderRadius: 4,
		borderWidth: 2,
		borderColor: "#D0D0D0",
		alignItems: "center",
		justifyContent: "center",
	},
	checkboxSelected: {
		backgroundColor: "#C9A97E",
		borderColor: "#C9A97E",
	},
	checkmark: {
		color: "#FFF",
		fontSize: 14,
		fontWeight: "bold",
	},
	logoutLink: {
		fontSize: 14,
		color: "#E53935",
		marginBottom: 20,
		textAlign: "left",
	},
	continueButton: {
		// backgroundColor: "#C9A97E",
		paddingVertical: 14,
		// borderRadius: 8,
		alignItems: "center",
		marginBottom: 12,
	},
	continueButtonDisabled: {
		backgroundColor: "#E0E0E0",
	},
	continueButtonText: {
		color: "#FFF",
		fontSize: 16,
		fontWeight: "600",
	},
	cancelButton: {
		paddingVertical: 12,
		alignItems: "center",
	},
	cancelButtonText: {
		fontSize: 16,
		color: "#666",
	},
});

export default DeviceLimitModal;
