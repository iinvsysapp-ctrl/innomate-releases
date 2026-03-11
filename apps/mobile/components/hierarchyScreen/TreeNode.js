import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useTheme } from "@innomate/theme";
import SectionLabel from "./SectionLabel";
import { getAllDescendantIds } from "@packages/shared/src/hierarchy/src/domain/hierarchyDomain";

// ── Icons ────────────────────────────────────────────────────────────────────
const ArrowIcon = ({ direction, color }) => {
	const rotation = direction === "up" ? "180deg" : direction === "right" ? "90deg" : "0deg";
	return (
		<View style={{ transform: [{ rotate: rotation }] }}>
			<Text style={{ color, fontSize: 10, lineHeight: 10 }}>▾</Text>
		</View>
	);
};

const CheckboxIcon = ({ checked, indeterminate, color }) => (
	<View
		style={[
			styles.checkbox,
			{ borderColor: color, backgroundColor: checked ? color : "transparent" },
		]}
	>
		{indeterminate && <View style={[styles.checkboxDash, { backgroundColor: color }]} />}
		{checked && <Text style={styles.checkmark}>✓</Text>}
	</View>
);

// ── TreeNode ─────────────────────────────────────────────────────────────────
const TreeNode = ({
	nodeId,
	depth = 0,
	nodeMap,
	childMap,
	selectedId,
	ancestorIds,
	onSelect,
	onToggle,
	onInfoClick,
	checkedIds,
	onCheck,
}) => {
	const { theme } = useTheme();
	const node = nodeMap.get(nodeId);
	if (!node) return null;

	const isSelected = nodeId === selectedId;
	const isAncestor = ancestorIds.has(nodeId);
	const childIds = childMap[nodeId] ?? [];
	const firstChildType = childIds.length > 0 ? nodeMap.get(childIds[0])?.type : null;

	const isChecked = checkedIds ? checkedIds.has(nodeId) : false;
	const allDescendants = checkedIds ? getAllDescendantIds(nodeId, nodeMap, childMap) : [];
	const checkedDescendants = allDescendants.filter((id) => checkedIds?.has(id));
	const isIndeterminate = !isChecked && checkedDescendants.length > 0;

	const initials = node.name
		?.split(" ")
		.map((w) => w[0])
		.join("")
		.slice(0, 2)
		.toUpperCase();

	const rowBg = isSelected
		? theme.colors.primaryActive
		: isAncestor
		? theme.colors.primaryHover
		: "transparent";

	const avatarBg = isSelected ? theme.colors.primary : theme.colors.primaryHover;

	return (
		<View style={{ marginLeft: depth > 0 ? 20 : 0 }}>
			<TouchableOpacity
				activeOpacity={0.7}
				onPress={() => onSelect(nodeId)}
				style={[styles.row, { backgroundColor: rowBg }]}
			>
				{/* Expand toggle */}
				<TouchableOpacity
					onPress={() => node.childrenLoaded && onToggle(nodeId)}
					style={[styles.toggleBtn, { opacity: node.childrenLoaded ? 1 : 0 }]}
				>
					<ArrowIcon
						direction={node.expanded ? "up" : "right"}
						color={theme.colors.textSecondary}
					/>
				</TouchableOpacity>

				{/* Checkbox */}
				{checkedIds && onCheck && (
					<TouchableOpacity
						onPress={() => onCheck(nodeId, allDescendants)}
						style={{ marginRight: 6 }}
					>
						<CheckboxIcon
							checked={isChecked}
							indeterminate={isIndeterminate}
							color={theme.colors.primary}
						/>
					</TouchableOpacity>
				)}

				{/* Avatar */}
				<View style={[styles.avatar, { backgroundColor: avatarBg }]}>
					<Text
						style={[
							styles.avatarText,
							{ color: isSelected ? theme.colors.textOnPrimary : theme.colors.textSecondary },
						]}
					>
						{initials}
					</Text>
				</View>

				{/* Name + type */}
				<View style={styles.nameBlock}>
					<Text
						numberOfLines={1}
						style={[styles.name, { color: isSelected ? theme.colors.primary : theme.colors.text }]}
					>
						{node.name}
					</Text>
					<Text style={[styles.type, { color: theme.colors.textSecondary }]}>
						{node.type}
						{"  ·  "}
						{node.devices} Devices
					</Text>
				</View>

				{/* Device badge */}
				<View
					style={[
						styles.badge,
						{ backgroundColor: isSelected ? theme.colors.primary : theme.colors.cardSecondary },
					]}
				>
					<Text
						style={[
							styles.badgeText,
							{ color: isSelected ? theme.colors.textOnPrimary : theme.colors.textSecondary },
						]}
					>
						{node.devices}
					</Text>
				</View>
			</TouchableOpacity>

			{/* Children */}
			{(node.has_children || node.total_device_count) && node.expanded && (
				<View style={[styles.childrenWrapper, { borderLeftColor: theme.colors.divider }]}>
					{firstChildType && <SectionLabel type={firstChildType} count={childIds.length} />}
					{childIds.map((cid) => (
						<TreeNode
							key={cid}
							nodeId={cid}
							depth={depth + 1}
							nodeMap={nodeMap}
							childMap={childMap}
							ancestorIds={ancestorIds}
							selectedId={selectedId}
							onSelect={onSelect}
							onToggle={onToggle}
							onInfoClick={onInfoClick}
							checkedIds={checkedIds}
							onCheck={onCheck}
						/>
					))}
				</View>
			)}
		</View>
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
	},
	toggleBtn: {
		width: 20,
		height: 20,
		alignItems: "center",
		justifyContent: "center",
		marginRight: 4,
	},
	avatar: {
		width: 36,
		height: 36,
		borderRadius: 18,
		alignItems: "center",
		justifyContent: "center",
		marginRight: 10,
	},
	avatarText: { fontSize: 11, fontWeight: "700" },
	nameBlock: { flex: 1, minWidth: 0 },
	name: { fontSize: 13, fontWeight: "600" },
	type: { fontSize: 11, marginTop: 1 },
	badge: {
		paddingHorizontal: 8,
		paddingVertical: 3,
		borderRadius: 999,
		marginLeft: 8,
	},
	badgeText: { fontSize: 11, fontWeight: "600" },
	childrenWrapper: {
		marginLeft: 20,
		borderLeftWidth: 1,
		paddingLeft: 4,
	},
	checkbox: {
		width: 16,
		height: 16,
		borderRadius: 4,
		borderWidth: 1.5,
		alignItems: "center",
		justifyContent: "center",
	},
	checkboxDash: { width: 8, height: 2, borderRadius: 1 },
	checkmark: { color: "#fff", fontSize: 10, fontWeight: "700" },
});

export default TreeNode;
