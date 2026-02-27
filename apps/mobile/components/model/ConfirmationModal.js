import React from "react";
import { View, Text, Modal, TouchableOpacity, StyleSheet } from "react-native";

const ConfirmationModal = ({ visible, onConfirm, onCancel, deviceCount, theme }) => {
	return (
		<Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
			<View style={styles.overlay}>
				<View
					style={[styles.modalContainer, { backgroundColor: theme.colors.inputcolors.background }]}
				>
					{/* Header */}
					<Text style={[styles.title, { color: theme.colors.text }]}>Confirm Device Removal</Text>
					<Text style={styles.message}>
						Are you sure you want to remove{" "}
						<Text style={styles.highlight}>
							{deviceCount} {deviceCount === 1 ? "device" : "devices"}
						</Text>
						? You will be logged out from {deviceCount === 1 ? "this device" : "these devices"}{" "}
						immediately.
					</Text>

					{/* Action Buttons */}
					<TouchableOpacity
						style={[
							styles.confirmButton,
							{
								backgroundColor: theme.colors.textSecondary,
								borderRadius: theme.buttons.borderRadius,
							},
						]}
						onPress={onConfirm}
						activeOpacity={0.8}
					>
						<Text style={styles.confirmButtonText}>Yes, Remove</Text>
					</TouchableOpacity>

					<TouchableOpacity
						style={[
							styles.cancelButton,
							{
								borderColor: theme.colors.inputcolors.border,
								borderRadius: theme.buttons.borderRadius,
							},
						]}
						onPress={onCancel}
					>
						<Text style={styles.cancelButtonText}>Cancel</Text>
					</TouchableOpacity>
				</View>
			</View>
		</Modal>
	);
};

const styles = StyleSheet.create({
	overlay: {
		flex: 1,
		backgroundColor: "rgba(0, 0, 0, 0.6)",
		justifyContent: "center",
		alignItems: "center",
		padding: 20,
	},
	modalContainer: {
		// backgroundColor: "#FFF",
		borderRadius: 16,
		padding: 24,
		width: "100%",
		maxWidth: 350,
		alignItems: "left",
	},

	title: {
		fontSize: 20,
		fontWeight: "600",
		color: "#333",
		marginBottom: 12,
		textAlign: "left",
	},
	message: {
		fontSize: 15,
		color: "#666",
		lineHeight: 22,
		textAlign: "left",
		marginBottom: 24,
	},
	highlight: {
		fontWeight: "600",
		color: "#333",
	},
	confirmButton: {
		// backgroundColor: "#C4A574",
		paddingVertical: 14,
		// borderRadius: 8,
		alignItems: "center",
		width: "100%",
		marginBottom: 12,
	},
	confirmButtonText: {
		color: "#FFF",
		fontSize: 16,
		fontWeight: "600",
	},
	cancelButton: {
		// borderLeftWidth: 1,
		borderWidth: 1,
		borderColor: "#C4A574",
		borderRadius: 8,
		paddingVertical: 12,
		alignItems: "center",
		width: "100%",
	},
	cancelButtonText: {
		fontSize: 16,
		color: "#666",
	},
});

export default ConfirmationModal;
