import { useTheme, elementProps } from "@packages/shared";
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
			borderRadius: 20,
		},
		ModalHierarchyTitle: {
			color: theme.colors.textSecondary,
			fontSize: 12,
			marginBottom: 4,
		},
		DropDownSelectValue: {
			color: theme.colors.textSecondary,
			backgroundColor: theme.colors.card1,
			borderRadius: 20,
			fontSize: 14,
		},
		// iOS picker styles
		iosPickerTouchable: {
			flexDirection: "row",
			alignItems: "center",
			justifyContent: "space-between",
			height: 44,
			borderRadius: 20,
			borderWidth: 1,
			borderColor: theme.colors.border,
			backgroundColor: theme.colors.card1,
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
	const selectedItem = items?.find((i) => (i._id ?? i.value) === selectedValue);

	const selectedLabel =
		selectedItem?.name ?? selectedItem?.label ?? selectedItem?.model_name ?? placeholder;
	if (Platform.OS === "android") {
		return (
			<View
          {...elementProps("drop_down_comp_Container")}
				style={[
					styles.ModalDropDownView,
					{ width: pageName == "UnlinkedDevice" ? "90%" : "100%" },
				]}
			>
				<Text style={styles.ModalHierarchyTitle}>{label}</Text>
				<View
					style={{
						borderRadius: 12,
						overflow: "hidden",
						backgroundColor: theme.colors.card1,
						fontSize: 14,
					}}
				>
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
							style={{ fontSize: 14 }}
							enabled={pageName == "UnlinkedDevice" ? false : true}
							color="gray"
						/>
						{items?.map((item, index) => (
							<Picker.Item
								key={index}
								label={pageName === "UnlinkedDevice" ? item.name : item.name || item.label}
								value={item._id ?? item.value}
								style={{ fontSize: 14 }}
							/>
						))}
					</Picker>
				</View>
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
				{...elementProps("DropDownComp_Button1")}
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
					{selectedLabel}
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
					{...elementProps("DropDownComp_Button2")}
					style={styles.iosPickerOverlay}
					activeOpacity={1}
					onPress={() => setShowIOSPicker(false)}
				/>
				<View style={[styles.iosPickerContainer, { backgroundColor: theme.colors.secondary }]}>
					<View style={[styles.iosPickerHeader, { borderColor: theme.colors.divider1 }]}>
						<Text style={[styles.iosPickerLabel, { color: theme.colors.textPrimary }]}>{label}</Text>
						<TouchableOpacity {...elementProps("DropDownComp_Button3")} onPress={() => setShowIOSPicker(false)}>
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
								value={item._id ?? item.value}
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
