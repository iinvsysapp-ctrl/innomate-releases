import { useTheme, elementProps } from "@packages/shared";
import { BORDER_RADIUS } from "@packages/shared/theme/base/spacing";
import { Picker } from "@react-native-picker/picker";
import { useState } from "react";
import { Modal, Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { ScrollView } from "react-native-gesture-handler";
import { Svg, Path } from "react-native-svg";

// ─── iOS-safe Dropdown Component ─────────────────────────────────────────────
export const DropdownField = ({
	pageName,
	label,
	enabled,
	selectedValue,
	onValueChange,
	items,
	placeholder,
	isOpen = false,
	onOpen,
	dropdownBgColor,
}) => {
	const { theme } = useTheme();
	const dropdownBackground = dropdownBgColor
		? theme.colors[dropdownBgColor]
		: theme.colors.card2;
	const styles = StyleSheet.create({
		ModalDropDownView: {
			alignSelf: "center",
			justifyContent: "space-between",
			minHeight: 70,
			marginBottom: 4,
			borderRadius: 20,
		},
		ModalHierarchyTitle: {
			color: theme.colors.textPrimary,
			fontSize: 14,
			marginBottom: 4,
			fontWeight: "600",
		},
		DropDownSelectValue: {
			color: theme.colors.textSecondary,
			backgroundColor: dropdownBackground,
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
	const selectedItem = items?.find((i) => String(i._id ?? i.value) === String(selectedValue));
	const setIsOpen = (val) => onOpen?.(val ? label : null);

	const selectedLabel =
		selectedItem?.name ?? selectedItem?.label ?? selectedItem?.model_name ?? placeholder;

	if (Platform.OS === "android") {
		return (
			<View
				{...elementProps("drop_down_comp_Container")}
				style={[
					styles.ModalDropDownView,
					{
						width: pageName == "UnlinkedDevice" ? "90%" : "100%",
						zIndex: isOpen ? 1000 : 1,
						overflow: "visible",
					},
				]}
			>
				<Text style={styles.ModalHierarchyTitle}>{label}</Text>

				{/* Trigger button */}
				<TouchableOpacity
					{...elementProps("DropdownField_Trigger_Button")}
					disabled={!enabled}
					onPress={() => setIsOpen(!isOpen)}
					activeOpacity={0.8}
					style={{
						flexDirection: "row",
						alignItems: "center",
						justifyContent: "space-between",
						height: 44,
						borderRadius: 20,
						backgroundColor: dropdownBackground,
						paddingHorizontal: 14,
					}}
				>
					<Text
						style={{
							fontSize: 14,
							flex: 1,
							color: selectedValue ? theme.colors.textPrimary : theme.colors.textSecondary,
						}}
					>
						{selectedLabel}
					</Text>
					<Svg width={18} height={18} viewBox="0 0 24 24" style={{ marginRight: 10 }}>
						<Path
							d={isOpen ? "M18 15l-6-6-6 6" : "M6 9l6 6 6-6"}
							stroke={theme.colors.textSecondary}
							strokeWidth={2}
							strokeLinecap="round"
							strokeLinejoin="round"
							fill="none"
						/>
					</Svg>
				</TouchableOpacity>

				{/* Inline dropdown list */}
				{isOpen && (
					<View
						{...elementProps("DropdownField_List_Container")}
						style={{
							position: "absolute",
							top: 72,
							left: 0,
							right: 0,
							zIndex: 999,
							backgroundColor: dropdownBackground,
							borderRadius: 24,
							paddingVertical: 8,
							maxHeight: 220,
							shadowColor: "#000",
							shadowOffset: { width: 0, height: 2 },
							shadowOpacity: 0.15,
							shadowRadius: 6,
							elevation: 999,
						}}
					>
						<ScrollView
							{...elementProps("DropdownField_ScrollView")}
							showsVerticalScrollIndicator={true}
							persistentScrollbar={true}
							nestedScrollEnabled={true}
							keyboardShouldPersistTaps="handled"
						>
							{items?.map((item, index) => {
								const value = item._id ?? item.value;
								const itemLabel = pageName === "UnlinkedDevice" ? item.name : item.name || item.label;
								const isSelected = String(value) === String(selectedValue);

								return (
									<View key={index}>
										<TouchableOpacity
											{...elementProps("DropdownField_Item_Button")}
											onPress={() => {
												onValueChange(value);
												setIsOpen(false);
											}}
											activeOpacity={0.6}
											style={{
												paddingVertical: 12,
												paddingHorizontal: 20,
											}}
										>
											<Text
												style={{
													fontSize: 14,
													color: theme.colors.textPrimary,
												}}
											>
												{itemLabel}
											</Text>
										</TouchableOpacity>
									</View>
								);
							})}
						</ScrollView>
					</View>
				)}
			</View>
		);
	}

	// iOS
	return (
		<View
			{...elementProps("DropdownField_Container")}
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
				<Svg width={18} height={18} viewBox="0 0 24 24" style={{ marginRight: 10 }}>
					<Path
						d="M6 9l6 6 6-6"
						stroke={theme.colors.textSecondary}
						strokeWidth={2}
						strokeLinecap="round"
						strokeLinejoin="round"
						fill="none"
					/>
				</Svg>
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
						<TouchableOpacity
							{...elementProps("DropDownComp_Button3")}
							onPress={() => setShowIOSPicker(false)}
						>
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
