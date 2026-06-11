import colors from "@packages/shared/theme/base/colors";
import React from "react";
import { View, Text, Modal, TouchableOpacity, StyleSheet } from "react-native";
import { elementProps } from "@packages/shared";

const ConfirmationModal = ({
	visible,
	onConfirm,
	onCancel,
	theme,
	message,
	button1,
	button2,
	title,
}) => {
	return (
		<Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
			<View
          {...elementProps("ConfirmationModal_Container")} style={styles.overlay}>
				<View style={[styles.modalContainer, { backgroundColor: theme.colors.card1 }]}>
					{/* Header */}
					<Text style={[styles.title, { color: theme.colors.textPrimary }]}>{title}</Text>
					<Text style={[styles.message, { color: theme.colors.textSecondary }]}>{message}</Text>

					{/* Action Buttons */}
					<TouchableOpacity
						{...elementProps("ConfirmationModal_Confirm_Button")}
						style={[
							styles.confirmButton,
							{
								backgroundColor: theme.colors.primaryBrand,
								borderRadius: theme.buttons.borderRadius,
							},
						]}
						onPress={onConfirm}
						activeOpacity={0.8}
					>
						<Text style={styles.confirmButtonText}>{button1}</Text>
					</TouchableOpacity>

					<TouchableOpacity
						{...elementProps("ConfirmationModal_Cancel_Button")}
						style={[
							styles.cancelButton,
							{
								borderColor: theme.colors.textSecondary,
								borderRadius: theme.buttons.borderRadius,
							},
						]}
						onPress={onCancel}
					>
						<Text style={[styles.cancelButtonText, { color: theme.colors.textSecondary }]}>
							{button2}
						</Text>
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
