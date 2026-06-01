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
	ActivityIndicator,
} from "react-native";
import { AUTH_SUB_URL, createPayload, USERTOKEN } from "@repo/auth";
import { useDispatch } from "react-redux";
import { useNavigation } from "@react-navigation/native";
import Entypo from "react-native-vector-icons/Entypo";
import Feather from "react-native-vector-icons/Feather";
import Fontisto from "react-native-vector-icons/Fontisto";
import { apiService, log, setUserId, setUserToken, storage, toastShow, elementProps } from "@packages/shared";
import ConfirmationModal from "./ConfirmationModal";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

// Normalize socket_id values that may have been double-JSON-stringified
const normalizeSocketId = (id) => {
	if (typeof id !== "string") return id;
	try {
		const parsed = JSON.parse(id);
		if (typeof parsed === "string") return parsed;
	} catch (e) {
		log.err("normalizeSocketId JSON.parse", e);
	}
	return id.replace(/^\"|\"$/g, "");
};

// ── Confirmation sub-modal (matches web overlay style) ──────────────────────
// const ConfirmationModal = ({ visible, onConfirm, onCancel, deviceCount, theme }) => {
// 	if (!visible) return null;
// 	return (
// 		<View style={confirmStyles.overlay}>
// 			{/* Frosted backdrop */}
// 			<View style={confirmStyles.backdrop} />
// 			<View
// 				style={[
// 					confirmStyles.card,
// 					{ backgroundColor: theme.colors.inputcolors.background },
// 				]}
// 			>
// 				<Text style={[confirmStyles.title, { color: theme.colors.text }]}>
// 					Remove this device?
// 				</Text>
// 				<Text style={confirmStyles.message}>
// 					The selected session{deviceCount > 1 ? "s" : ""} will be signed out immediately.
// 				</Text>

// 				<TouchableOpacity
// 					style={[
// 						confirmStyles.confirmButton,
// 						{
// 							backgroundColor: theme.colors.button?.background || theme.colors.primaryBrand,
// 							borderRadius: theme.buttons.borderRadius,
// 						},
// 					]}
// 					onPress={onConfirm}
// 					activeOpacity={0.8}
// 				>
// 					<Text
// 						style={[
// 							confirmStyles.confirmText,
// 							{ color: theme.colors.button?.primaryText || "#FFF" },
// 						]}
// 					>
// 						Confirm
// 					</Text>
// 				</TouchableOpacity>

// 				<TouchableOpacity
// 					style={[confirmStyles.cancelButton, { borderRadius: theme.buttons.borderRadius }]}
// 					onPress={onCancel}
// 				>
// 					<Text style={[confirmStyles.cancelText, { color: theme.colors.text }]}>Cancel</Text>
// 				</TouchableOpacity>
// 			</View>
// 		</View>
// 	);
// };

// const confirmStyles = StyleSheet.create({
// 	overlay: {
// 		...StyleSheet.absoluteFillObject,
// 		justifyContent: "center",
// 		alignItems: "center",
// 		zIndex: 10,
// 		borderRadius: 16,
// 		overflow: "hidden",
// 	},
// 	backdrop: {
// 		...StyleSheet.absoluteFillObject,
// 		backgroundColor: "rgba(255,255,255,0.05)",
// 	},
// 	card: {
// 		borderRadius: 12,
// 		padding: 24,
// 		marginHorizontal: 24,
// 		width: "85%",
// 		maxWidth: 320,
// 		elevation: 8,
// 		shadowColor: "#000",
// 		shadowOffset: { width: 0, height: 4 },
// 		shadowOpacity: 0.25,
// 		shadowRadius: 12,
// 	},
// 	title: {
// 		fontSize: 16,
// 		fontWeight: "600",
// 		marginBottom: 4,
// 	},
// 	message: {
// 		fontSize: 14,
// 		color: "#6B7280",
// 		lineHeight: 20,
// 		marginBottom: 20,
// 	},
// 	confirmButton: {
// 		paddingVertical: 10,
// 		alignItems: "center",
// 		marginBottom: 12,
// 	},
// 	confirmText: {
// 		fontSize: 14,
// 		fontWeight: "600",
// 	},
// 	cancelButton: {
// 		paddingVertical: 10,
// 		alignItems: "center",
// 		borderWidth: 1,
// 		borderColor: "#E5E7EB",
// 	},
// 	cancelText: {
// 		fontSize: 14,
// 		fontWeight: "500",
// 	},
// });

// ── Helpers ─────────────────────────────────────────────────────────────────
const getDeviceIcon = (device, theme) => {
	const platform = device?.platform_flag?.toLowerCase() || "";
	const color = theme?.colors?.textSecondary || "#6B7280";
	if (platform.includes("mobile") || platform.includes("phone"))
		return <Entypo name="mobile" size={20} color={color} />;
	if (platform.includes("web")) return <Feather name="chrome" size={20} color={color} />;
	if (platform.includes("desktop") || platform.includes("mac"))
		return <Fontisto name="desktop" size={20} color={color} />;
	return <Entypo name="device-laptop" size={20} color={color} />;
};

const DeviceLimitModal = ({
	visible,
	onClose,
	sessionList = [],
	max_sessions = 0,
	token,
	user_id,
	theme,
	onConfirmRemove,
	loginviaverification = false,
}) => {
	const dispatch = useDispatch();
	const [selectedDevices, setSelectedDevices] = useState([]);
	const [showConfirmation, setShowConfirmation] = useState(false);
	const [isRemoving, setIsRemoving] = useState(false);
	const slideAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
	const fadeAnim = useRef(new Animated.Value(0)).current;
	const navigation = useNavigation();

	// Reset selection whenever modal opens
	useEffect(() => {
		if (visible) {
			setSelectedDevices([]);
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
			slideAnim.setValue(SCREEN_HEIGHT);
			fadeAnim.setValue(0);
		}
	}, [visible]);

	const handleClose = () => {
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

	const toggleDevice = (device) => {
		setSelectedDevices((prev) => {
			const exists = prev.some((d) => d._id === device._id);
			return exists
				? prev.filter((d) => d._id !== device._id)
				: [...prev, { _id: device._id, socket_id: normalizeSocketId(device.socket_id) }];
		});
	};

	const toggleSelectAll = () => {
		if (selectedDevices.length === sessionList.length) {
			setSelectedDevices([]);
		} else {
			setSelectedDevices(
				sessionList.map((device) => ({
					_id: device._id,
					socket_id: normalizeSocketId(device.socket_id),
				})),
			);
		}
	};

	const confirmRemoval = async (selecetdDevices) => {
		if (loginviaverification) {
			onConfirmRemove(selecetdDevices);
			return;
		}

		setIsRemoving(true);
		try {
			const payload = await createPayload({
				url: AUTH_SUB_URL.REMOVE_SESSION,
				method: "post",
				data: { sessions: selectedDevices },
			});
			const response = await apiService(payload);
			if (response?.status >= 200 && response?.status < 300) {
				toastShow("Selected sessions removed. Please log in again.", "success");
				// await storage.setItem(USERTOKEN, token);
				// dispatch(setUserToken(token));
				// dispatch(setUserId(user_id));
				// navigation.navigate("Home");
			}
		} finally {
			setIsRemoving(false);
			setShowConfirmation(false);
			handleClose();
		}
	};

	return (
		<Modal visible={visible} transparent animationType="none" onRequestClose={handleClose}>
			<Animated.View style={[styles.overlay, { opacity: fadeAnim }]}>
				<TouchableOpacity
					{...elementProps("DeviceLimitModal_Close_Button")}
					style={StyleSheet.absoluteFill}
					activeOpacity={1}
					onPress={handleClose}
				/>
				<Animated.View
					style={[
						styles.modalContainer,
						{
							transform: [{ translateY: slideAnim }],
							backgroundColor: theme.colors.card1,
						},
					]}
				>
					{/* Close Button */}
					<TouchableOpacity {...elementProps("DeviceLimitModal_Close_Button")} style={styles.closeButton} onPress={handleClose}>
						<Text style={[styles.closeIcon, { color: theme.colors.textPrimary }]}>×</Text>
					</TouchableOpacity>

					{/* Header */}
					<View
          {...elementProps("DeviceLimitModal_Container")} style={styles.headerContainer}>
						<Text style={[styles.title, { color: theme.colors.textPrimary }]}>
							Device Limit Reached
						</Text>
						<Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
							You can only be signed in on{" "}
							<Text style={[styles.maxSessionsHighlight, { color: theme.colors.primaryBrand }]}>
								{max_sessions} device{max_sessions !== 1 ? "s" : ""}
							</Text>{" "}
							. Select one device to remove and continue login.
						</Text>
					</View>

					{/* Selected count + Select All / Deselect All */}
					<View style={styles.selectionBar}>
						<Text style={[styles.selectedCount, { color: theme.colors.text }]}>
							Selected {selectedDevices.length}
						</Text>
						<TouchableOpacity {...elementProps("DeviceLimitModal_ToggleSelectAll_Button")} onPress={toggleSelectAll}>
							<Text style={[styles.selectAllText, { color: theme.colors.primaryBrand }]}>
								{selectedDevices.length === sessionList.length ? "Deselect All" : "Select All"}
							</Text>
						</TouchableOpacity>
					</View>

					{/* Device List */}
					<ScrollView
						showsVerticalScrollIndicator={false}
						style={styles.deviceList}
						contentContainerStyle={styles.deviceListContent}
					>
						{sessionList.map((device, index) => {
							const isSelected = selectedDevices.some((d) => d._id === device._id);
							return (
								<TouchableOpacity
									{...elementProps("DeviceLimitModal_Button4")}
									key={device._id || device.id || index}
									style={[
										styles.deviceItem,
										{
											borderColor: theme.colors.divider1,
											borderRadius: theme.buttons?.inputsField?.radius || 12,
										},
									]}
									onPress={() => toggleDevice(device)}
									activeOpacity={0.7}
								>
									<View style={styles.deviceInfo}>
										<View style={styles.iconContainer}>{getDeviceIcon(device, theme)}</View>
										<Text style={[styles.deviceName, { color: theme.colors.text }]} numberOfLines={1}>
											{device.client_name || device.name || `Device ${index + 1}`}
										</Text>
									</View>

									{/* Custom checkbox */}
									<View
										style={[
											styles.checkbox,
											{
												borderColor: theme.colors.border,
											},
											isSelected && styles.checkboxSelected,
										]}
									>
										{isSelected && <Text style={styles.checkmark}>✓</Text>}
									</View>
								</TouchableOpacity>
							);
						})}
					</ScrollView>

					{/* Remove & Continue Button */}
					<TouchableOpacity
						{...elementProps("DeviceLimitModal_Button5")}
						style={[
							styles.continueButton,
							{
								backgroundColor: theme.colors.primaryBrand,
								borderRadius: theme.buttons.borderRadius,
								opacity: selectedDevices.length === 0 || isRemoving ? 0.6 : 1,
							},
						]}
						onPress={() => selectedDevices.length > 0 && setShowConfirmation(true)}
						disabled={selectedDevices.length === 0 || isRemoving}
						activeOpacity={0.8}
					>
						<View style={styles.continueButtonInner}>
							{isRemoving && (
								<ActivityIndicator size="small" color={"#FFF"} style={{ marginRight: 8 }} />
							)}
							<Text
								style={[
									styles.continueButtonText,
									{
										color: "#FFF",
									},
								]}
							>
								{isRemoving
									? "Removing..."
									: `Remove${
											selectedDevices.length > 0 ? ` (${selectedDevices.length})` : ""
									  } & Continue`}
							</Text>
						</View>
					</TouchableOpacity>

					{/* Cancel Button */}
					<TouchableOpacity
						{...elementProps("DeviceLimitModal_Close_Button")}
						style={[
							styles.cancelButton,
							{
								borderColor: theme.colors.textSecondary,
								borderRadius: theme.buttons.borderRadius,
							},
						]}
						onPress={handleClose}
					>
						<Text style={[styles.cancelButtonText, { color: theme.colors.textSecondary }]}>
							Cancel
						</Text>
					</TouchableOpacity>

					{/* Nested confirmation overlay (inside card, like web) */}
					<ConfirmationModal
						visible={showConfirmation}
						onConfirm={() => confirmRemoval(selectedDevices)}
						onCancel={() => setShowConfirmation(false)}
						theme={theme}
						message={
							"Are you Sure Want to remove this session, This will log you out from those devices."
						}
						title={"Confirm Device Removal"}
						button1={"Confirm"}
						button2={"Cancel"}
						// message={`The selected session${selectedDevices.length > 1 ? "s" : ""} will be signed out immediately.`}
						// title={`Remove ${selectedDevices.length} device${selectedDevices.length > 1 ? "s" : ""}?`}
					/>
				</Animated.View>
			</Animated.View>
		</Modal>
	);
};

const styles = StyleSheet.create({
	overlay: {
		flex: 1,
		backgroundColor: "rgba(0,0,0,0.30)",
		justifyContent: "center",
		alignItems: "center",
		padding: 16,
	},
	modalContainer: {
		borderRadius: 16,
		padding: 24,
		width: "100%",
		maxWidth: 400,
		maxHeight: "80%",
		elevation: 8,
		shadowColor: "#000",
		shadowOffset: { width: 0, height: 8 },
		shadowOpacity: 0.2,
		shadowRadius: 24,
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
		fontSize: 24,
		fontWeight: "300",
	},
	headerContainer: {
		paddingRight: 32,
		marginBottom: 20,
	},
	title: {
		fontSize: 18,
		fontWeight: "700",
		letterSpacing: -0.3,
		marginBottom: 4,
	},
	subtitle: {
		fontSize: 14,
		lineHeight: 20,
	},
	maxSessionsHighlight: {
		fontWeight: "600",
		color: "#D97706",
	},
	selectionBar: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		marginBottom: 12,
		paddingHorizontal: 8,
	},
	selectedCount: {
		fontSize: 14,
	},
	selectAllText: {
		fontSize: 14,
		fontWeight: "500",
	},
	deviceList: {
		maxHeight: 210,
		marginBottom: 16,
	},
	deviceListContent: {
		paddingBottom: 4,
	},
	deviceItem: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		paddingHorizontal: 12,
		paddingVertical: 12,
		borderWidth: 1.5,
		marginBottom: 10,
	},
	deviceInfo: {
		flexDirection: "row",
		alignItems: "center",
		flex: 1,
	},
	iconContainer: {
		padding: 6,
		marginRight: 12,
	},
	deviceName: {
		fontSize: 14,
		flex: 1,
	},
	checkbox: {
		width: 20,
		height: 20,
		borderRadius: 6,
		borderWidth: 2,
		alignItems: "center",
		justifyContent: "center",
	},
	checkboxSelected: {
		backgroundColor: "#F59E0B",
		borderColor: "#F59E0B",
	},
	checkmark: {
		color: "#FFF",
		fontSize: 12,
		fontWeight: "bold",
	},
	continueButton: {
		paddingVertical: 14,
		alignItems: "center",
		marginBottom: 8,
	},
	continueButtonInner: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "center",
	},
	continueButtonText: {
		fontSize: 14,
		fontWeight: "600",
	},
	cancelButton: {
		paddingVertical: 12,
		alignItems: "center",
		borderWidth: 1,
	},
	cancelButtonText: {
		fontSize: 14,
		fontWeight: "500",
	},
});

export default DeviceLimitModal;
