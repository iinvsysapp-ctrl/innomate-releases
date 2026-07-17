import { useTheme, elementProps } from "@packages/shared";
import { BORDER_RADIUS } from "@packages/shared/theme/base/spacing";
import { useRef, useState } from "react";
import {
	Modal,
	Pressable,
	StyleSheet,
	Text,
	TouchableOpacity,
	TouchableWithoutFeedback,
	View,
} from "react-native";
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
			borderRadius: BORDER_RADIUS.sm,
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
			borderRadius: BORDER_RADIUS.sm,
			fontSize: 14,
		},
	});

	const selectedItem = items?.find((i) => String(i._id ?? i.value) === String(selectedValue));
	const setIsOpen = (val) => onOpen?.(val ? label : null);

	const dropdownRef = useRef(null);

	const [dropdownLayout, setDropdownLayout] = useState({
		x: 0,
		y: 0,
		width: 0,
		height: 0,
	});

	const openDropdown = () => {
		dropdownRef.current?.measureInWindow((x, y, width, height) => {
			setDropdownLayout({ x, y, width, height });
			setIsOpen(true);
		});
	};

	const selectedLabel =
		selectedItem?.name ?? selectedItem?.label ?? selectedItem?.model_name ?? placeholder;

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
				{...elementProps("drop_down_comp_view")}
				disabled={!enabled}
				ref={dropdownRef}
				onPress={openDropdown}
				// onPress={() => setIsOpen(!isOpen)}
				activeOpacity={0.8}
				style={{
					flexDirection: "row",
					alignItems: "center",
					justifyContent: "space-between",
					height: 44,
					borderRadius: BORDER_RADIUS.sm,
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

			<Modal transparent visible={isOpen} animationType="fade">
				<TouchableWithoutFeedback onPress={() => setIsOpen(false)}>
					<View style={{ flex: 1 }}>
						<View
							style={{
								position: "absolute",
								top: dropdownLayout.y + dropdownLayout.height + 6,
								left: dropdownLayout.x,
								width: dropdownLayout.width,

								backgroundColor: dropdownBackground,
								borderRadius: BORDER_RADIUS.sm,
								maxHeight: 220,

								shadowColor: "#000",
								shadowOffset: { width: 0, height: 4 },
								shadowOpacity: 0.12,
								shadowRadius: 12,

								elevation: 8,
							}}
						>
							<ScrollView>
								{items.map((item, index) => {
									const value = item._id ?? item.value;

									return (
										<Pressable
											key={value}
											testID={`drop_down_comp_Container_${index}`}
											accessibilityLabel={`drop_down_comp_Container_${index}`}
											onPress={() => {
												onValueChange(value);
												setIsOpen(false);
											}}
											style={{
												padding: 16,
											}}
										>
											<Text
												testID={`drop_down_comp_Text_${index}`}
												accessibilityLabel={`drop_down_comp_Text_${index}`}
												style={{
													fontSize: 14,
													color: theme.colors.textPrimary,
												}}
											>
												{item.name ?? item.label}
											</Text>
										</Pressable>
									);
								})}
							</ScrollView>
						</View>
					</View>
				</TouchableWithoutFeedback>
			</Modal>
		</View>
	);
};
