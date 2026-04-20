import { useTheme } from "@packages/shared";
import { Picker } from "@react-native-picker/picker";
import { useState } from "react";
import { Modal, Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";

// ─── iOS-safe Dropdown Component ─────────────────────────────────────────────
export const DropdownField = ({
	pageName,
	label,
	enabled,
	selectedValue,
	onValueChange,
	items,
	placeholder,
}) => {
	const { theme } = useTheme();
	const styles = StyleSheet.create({
		ModalDropDownView: {
			alignSelf: "center",
			justifyContent: "space-between",
			minHeight: 70,
			marginBottom: 4,
		},
		ModalHierarchyTitle: {
			color: theme.colors.textPrimary,
			marginBottom: 4,
		},
		DropDownSelectValue: {
			color: theme.colors.textSecondary,
			backgroundColor: theme.colors.card2,
		},
		// iOS picker styles
		iosPickerTouchable: {
			flexDirection: "row",
			alignItems: "center",
			justifyContent: "space-between",
			height: 44,
			borderRadius: 8,
			borderWidth: 1,
			borderColor: theme.colors.border,
			backgroundColor: theme.colors.card2,
		},
		iosPickerTouchableText: {
			marginLeft: 12,
			fontSize: 13,
			flex: 1,
		},
		iosPickerOverlay: {
			flex: 1,
			backgroundColor: "rgba(0,0,0,0.3)",
		},
		iosPickerContainer: {
			borderTopLeftRadius: 16,
			borderTopRightRadius: 16,
			paddingBottom: 20,
		},
		iosPickerHeader: {
			flexDirection: "row",
			justifyContent: "space-between",
			alignItems: "center",
			padding: 16,
			borderBottomWidth: 1,
		},
		iosPickerLabel: {
			fontSize: 16,
			fontWeight: "600",
		},
		iosPickerDone: {
			fontSize: 16,
			color: "#C9A36A",
			fontWeight: "600",
		},
	});

	const [showIOSPicker, setShowIOSPicker] = useState(false);
	const selectedLabel = items?.find((i) => i._id === selectedValue)?.name || placeholder;

	if (Platform.OS === "android") {
		return (
			<View
				style={[
					styles.ModalDropDownView,
					{ width: pageName == "UnlinkedDevice" ? "90%" : "100%" },
				]}
			>
				<Text style={styles.ModalHierarchyTitle}>{label}</Text>
				<Picker
					enabled={enabled}
					style={styles.DropDownSelectValue}
					mode="dropdown"
					onValueChange={onValueChange}
					selectedValue={selectedValue}
					dropdownIconColor={theme.colors.text}
				>
					<Picker.Item
						label={placeholder}
						value=""
						style={{ fontSize: 13 }}
						enabled={pageName == "UnlinkedDevice" ? false : true}
						color="gray"
					/>
					{items?.map((item, index) => (
						<Picker.Item
							key={index}
							label={pageName == "UnlinkedDevice" ? item.name : item.label}
							value={pageName == "UnlinkedDevice" ? item._id : item.value}
							style={{ fontSize: 13 }}
						/>
					))}
				</Picker>
			</View>
		);
	}

	// iOS
	return (
		<View
			style={[styles.ModalDropDownView, { width: pageName == "UnlinkedDevice" ? "90%" : "100%" }]}
		>
			<Text style={styles.ModalHierarchyTitle}>{label}</Text>
			<TouchableOpacity
				disabled={!enabled}
				onPress={() => setShowIOSPicker(true)}
				style={[styles.iosPickerTouchable, { opacity: enabled ? 1 : 0.4 }]}
			>
				<Text
					style={[
						styles.iosPickerTouchableText,
						{ color: selectedValue ? theme.colors.textPrimary : theme.colors.textSecondary },
					]}
				>
					{pageName == "UnlinkedDevice" ? selectedLabel : selectedValue}
				</Text>
				<Text style={{ color: theme.colors.textSecondary, marginRight: 10 }}>▾</Text>
			</TouchableOpacity>

			<Modal
				visible={showIOSPicker}
				transparent
				animationType="slide"
				onRequestClose={() => setShowIOSPicker(false)}
			>
				<TouchableOpacity
					style={styles.iosPickerOverlay}
					activeOpacity={1}
					onPress={() => setShowIOSPicker(false)}
				/>
				<View style={[styles.iosPickerContainer, { backgroundColor: theme.colors.secondary }]}>
					<View style={[styles.iosPickerHeader, { borderColor: theme.colors.divider1 }]}>
						<Text style={[styles.iosPickerLabel, { color: theme.colors.textPrimary }]}>{label}</Text>
						<TouchableOpacity onPress={() => setShowIOSPicker(false)}>
							<Text style={styles.iosPickerDone}>Done</Text>
						</TouchableOpacity>
					</View>
					<Picker
						selectedValue={selectedValue || ""}
						onValueChange={(value) => {
							if (value !== "") {
								onValueChange(value);
							}
							setShowIOSPicker(false);
						}}
						style={{ backgroundColor: theme.colors.secondary }}
						itemStyle={{ color: theme.colors.textPrimary }}
					>
						<Picker.Item label={placeholder} value="" color="gray" />
						{items?.map((item, index) => (
							<Picker.Item
								key={index}
								label={pageName == "UnlinkedDevice" ? item.name : item.label}
								value={pageName == "UnlinkedDevice" ? item._id : item.value}
								color={theme.colors.textPrimary}
							/>
						))}
					</Picker>
				</View>
			</Modal>
		</View>
	);
};
// ─────────────────────────────────────────────────────────────────────────────
