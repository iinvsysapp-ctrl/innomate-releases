import React, { useState } from "react";
import { View, Text, Modal, TouchableOpacity, StyleSheet, ScrollView } from "react-native";
import ConfirmationModal from "./ConfirmationModal";

const DeviceLimitModal = ({ visible, onClose }) => {
	const [selectedDevices, setSelectedDevices] = useState([]);
	const [showConfirmation, setShowConfirmation] = useState(false);

	const devices = [
		{ id: 1, name: "iPhone 14 Pro", icon: "📱" },
		{ id: 2, name: "MacBook Pro", icon: "💻" },
		{ id: 3, name: "Chrome • Windows 11", icon: "🌐" },
		{ id: 4, name: "Microsoft Edge • macOS", icon: "🌐" },
	];

	const handleDeviceToggle = (deviceId) => {
		setSelectedDevices((prev) => {
			if (prev.includes(deviceId)) {
				// Remove device if already selected
				return prev.filter((id) => id !== deviceId);
			} else {
				// Add device if not selected
				return [...prev, deviceId];
			}
		});
	};

	const handleRemoveAndContinue = () => {
		if (selectedDevices.length > 0) {
			setShowConfirmation(true);
		}
	};

	const confirmRemoval = () => {
		console.log("Removing devices:", selectedDevices);
		// Add your device removal logic here
		setShowConfirmation(false);
		onClose();
		setSelectedDevices([]);
	};

	const cancelRemoval = () => {
		setShowConfirmation(false);
	};

	const handleLogoutAll = () => {
		console.log("Logging out from all other devices");
		// Add logout all logic here
		onClose();
		setSelectedDevices([]);
	};

	return (
		<Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
			<View style={styles.overlay}>
				<View style={styles.modalContainer}>
					{/* Close Button */}
					<TouchableOpacity style={styles.closeButton} onPress={onClose}>
						<Text style={styles.closeIcon}>×</Text>
					</TouchableOpacity>

					{/* Header */}
					<Text style={styles.title}>Device Limit Reached</Text>
					<Text style={styles.subtitle}>
						You can only be logged in on 5 devices. Select one device to remove and continue login
					</Text>

					<Text style={styles.deviceCount}>5 / 5 Active Devices</Text>

					{/* Device List */}
					<ScrollView showsVerticalScrollIndicator={false} style={styles.deviceList}>
						{devices.map((device) => (
							<TouchableOpacity
								key={device.id}
								style={styles.deviceItem}
								onPress={() => handleDeviceToggle(device.id)}
								activeOpacity={0.7}
							>
								<View style={styles.deviceInfo}>
									<Text style={styles.deviceIcon}>{device.icon}</Text>
									<Text style={styles.deviceName}>{device.name}</Text>
								</View>
								<View
									style={[
										styles.checkbox,
										selectedDevices.includes(device.id) && styles.checkboxSelected,
									]}
								>
									{selectedDevices.includes(device.id) && <Text style={styles.checkmark}>✓</Text>}
								</View>
							</TouchableOpacity>
						))}
					</ScrollView>

					{/* Logout All Link */}
					<TouchableOpacity onPress={handleLogoutAll}>
						<Text style={styles.logoutLink}>Logout from all other devices</Text>
					</TouchableOpacity>

					{/* Action Buttons */}
					<TouchableOpacity
						style={[
							styles.continueButton,
							selectedDevices.length === 0 && styles.continueButtonDisabled,
						]}
						onPress={handleRemoveAndContinue}
						disabled={selectedDevices.length === 0}
						activeOpacity={0.8}
					>
						<Text style={styles.continueButtonText}>Remove & Continue</Text>
					</TouchableOpacity>

					<TouchableOpacity style={styles.cancelButton} onPress={onClose}>
						<Text style={styles.cancelButtonText}>Cancel</Text>
					</TouchableOpacity>
				</View>

				{/* Confirmation Modal */}
				<ConfirmationModal
					visible={showConfirmation}
					onConfirm={confirmRemoval}
					onCancel={cancelRemoval}
					deviceCount={selectedDevices.length}
				/>
			</View>
		</Modal>
	);
};

const styles = StyleSheet.create({
	overlay: {
		flex: 1,
		backgroundColor: "rgba(0, 0, 0, 0.5)",
		justifyContent: "center",
		alignItems: "center",
		padding: 20,
	},
	modalContainer: {
		backgroundColor: "#FFF",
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
		backgroundColor: "#C9A97E",
		paddingVertical: 14,
		borderRadius: 8,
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
