import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { elementProps } from "@packages/shared";

const DeviceNode = ({
	device,
	parentName,
	theme,
	onSelect,
	isRelocateMode,
	isChecked,
	onCheck,
	isSelected,
}) => {
	const switchCount =
		device.switch_count ?? device.no_of_switches ?? device.switches?.length ?? 0;

	const initials = (device.name ?? "D")
		.split(" ")
		.map((w) => w[0])
		.join("")
		.slice(0, 2)
		.toUpperCase();

	const handlePress = () => {
		if (isRelocateMode) onCheck?.();
		else onSelect?.();
	};

	const rowBg = isSelected
		? theme.colors.cardActive
		: isChecked
		? theme.colors.primaryActive
		: "transparent";

	const avatarBg =
		isSelected || isChecked ? theme.colors.cardPassive : theme.colors.primaryHover;

	const avatarTextColor =
		isSelected || isChecked ? theme.colors.textSecondary : theme.colors.textSecondary;

	return (
		<TouchableOpacity
			{...elementProps("DeviceNodeComponent_Press_Button")}
			activeOpacity={0.7}
			onPress={handlePress}
			style={[styles.row, { backgroundColor: rowBg }]}
		>
			{/* Arrow spacer — matches TreeNode toggle width */}
			<View
          {...elementProps("DeviceNodeComponent_Container")} style={styles.spacer} />

			{/* Checkbox — relocate mode only (blue to differentiate from node) */}
			{isRelocateMode ? (
				<TouchableOpacity
					{...elementProps("DeviceNodeComponent_Check_Button")}
					onPress={onCheck}
					style={[
						styles.checkbox,
						{
							backgroundColor: isChecked ? "#3b82f6" : "white",
							borderColor: isChecked ? "#3b82f6" : "#d1d5db",
						},
					]}
				>
					{isChecked && <Text style={styles.checkmark}>✓</Text>}
				</TouchableOpacity>
			) : (
				<></>
			)}

			{/* Avatar */}
			<View style={[styles.avatar, { backgroundColor: avatarBg }]}>
				<Text style={[styles.avatarText, { color: avatarTextColor }]}>{initials}</Text>
			</View>

			{/* Name + location */}
			<View style={styles.nameBlock}>
				<Text numberOfLines={1} style={[styles.name, { color: theme.colors.text }]}>
					{device.name ?? "Unnamed Device"}
				</Text>
				<Text style={[styles.sub, { color: theme.colors.textSecondary }]}>
					{parentName}
					{"  ·  "}
					{switchCount} {switchCount > 1 ? "Switches" : "Switch"}
				</Text>
			</View>
		</TouchableOpacity>
	);
};

const styles = StyleSheet.create({
	row: {
		flexDirection: "row",
		alignItems: "center",
		paddingHorizontal: 10,
		paddingVertical: 8,
		borderRadius: 36,
		marginBottom: 2,
		marginLeft: 20,
	},
	spacer: {
		width: 10,
		height: 10,
		marginRight: 4,
	},
	checkbox: {
		width: 16,
		height: 16,
		borderRadius: 4,
		borderWidth: 1.5,
		alignItems: "center",
		justifyContent: "center",
		marginRight: 6,
	},
	checkboxSpacer: {
		width: 16,
		height: 16,
		marginRight: 6,
	},
	checkmark: {
		color: "#fff",
		fontSize: 10,
		fontWeight: "700",
	},
	avatar: {
		width: 36,
		height: 36,
		borderRadius: 18,
		alignItems: "center",
		justifyContent: "center",
		marginRight: 10,
	},
	avatarText: {
		fontSize: 11,
		fontWeight: "700",
	},
	nameBlock: {
		flex: 1,
		minWidth: 0,
	},
	name: {
		fontSize: 13,
		fontWeight: "600",
	},
	sub: {
		fontSize: 11,
		marginTop: 1,
	},
	badge: {
		paddingHorizontal: 8,
		paddingVertical: 3,
		borderRadius: 999,
		marginLeft: 8,
	},
	badgeText: {
		fontSize: 11,
		fontWeight: "600",
	},
});

export default DeviceNode;
