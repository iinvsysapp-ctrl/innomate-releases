import React, { useState, useEffect, useRef } from "react";
import { View, Text, TouchableOpacity, TextInput, StyleSheet, Animated } from "react-native";
import DeleteIcon from "@packages/shared/src/commonAssets/icons/DeleteIcon";
import { ArrowIcon } from "@packages/shared";
import { rfFromPx } from "../../config/responsiveConvert";
import { useSelector } from "react-redux";

const DEPTH_COLORS = ["#C9A35F", "#B8956B", "#A08070", "#8A7878"];

const NodeRow = ({
	node,
	nodes,
	depth,
	rootDepth,
	levelHierarchy,
	onAdd,
	onDelete,
	onRename,
	theme,
	autoFocusId,
}) => {
	const inputRef = useRef(null);
	const [expanded, setExpanded] = useState(true);
	const isTablet = useSelector((state) => state.ui_state.isTablet);

	// ── mount animation ──────────────────────────────────────
	const translateY = useRef(new Animated.Value(12)).current;
	const opacity = useRef(new Animated.Value(0)).current;
	const scaleX = useRef(new Animated.Value(0.96)).current;

	useEffect(() => {
		Animated.parallel([
			Animated.timing(opacity, {
				toValue: 1,
				duration: 220,
				useNativeDriver: true,
			}),
			Animated.timing(translateY, {
				toValue: 0,
				duration: 220,
				useNativeDriver: true,
			}),
			Animated.spring(scaleX, {
				toValue: 1,
				friction: 7,
				tension: 120,
				useNativeDriver: true,
			}),
		]).start();
	}, []); // runs once on mount

	// ── focus ────────────────────────────────────────────────
	useEffect(() => {
		if (node.id === autoFocusId && inputRef.current) inputRef.current.focus();
	}, [node.id, autoFocusId]);

	const children = nodes.filter((n) => n.parentId === node.id);
	const hasChildren = children.length > 0;
	const childLevel = levelHierarchy[depth + 1];
	const canAddChild = !!childLevel;
	const isEmpty = !node.name.trim();
	const accentColor = DEPTH_COLORS[depth % DEPTH_COLORS.length];

	return (
		<View style={{ marginLeft: depth === rootDepth ? 0 : 5 }}>
			{/* Animated wrapper — only the card slides+fades in */}
			<Animated.View style={{ opacity, transform: [{ translateY }, { scaleX }] }}>
				<View style={[styles.card, { backgroundColor: theme.colors.background }]}>
					{/* Chevron */}
					<TouchableOpacity
						onPress={() => setExpanded((p) => !p)}
						disabled={!hasChildren}
						style={[styles.chevronBtn, { opacity: hasChildren ? 1 : 0 }]}
					>
						<ArrowIcon direction={expanded ? "down" : "right"} height={8} />
					</TouchableOpacity>

					{/* TABLET: pill + input in one row */}
					{isTablet ? (
						<View style={styles.centerTablet}>
							<View
								style={[
									styles.typePill,
									{ backgroundColor: accentColor + "22", paddingVertical: 3, paddingHorizontal: 8 },
								]}
							>
								<Text style={[styles.typeText, { color: accentColor }]}>{node.type}</Text>
							</View>
							<TextInput
								ref={inputRef}
								value={node.name}
								onChangeText={(text) => onRename(node.id, text)}
								placeholder={`Enter ${node.type} name…`}
								placeholderTextColor={theme.colors.textSecondary}
								style={[
									styles.input,
									styles.inputTablet,
									{ color: theme.colors.text, fontSize: rfFromPx(14) },
								]}
							/>
						</View>
					) : (
						/* MOBILE: pill above input */
						<View style={styles.centerMobile}>
							<View style={[styles.typePill]}>
								<Text style={[styles.typeText, { color: accentColor }]}>{node.type}</Text>
							</View>
							<TextInput
								ref={inputRef}
								value={node.name}
								onChangeText={(text) => onRename(node.id, text)}
								placeholder={`Enter ${node.type} name…`}
								placeholderTextColor={theme.colors.textSecondary}
								style={[
									styles.input,
									styles.inputMobile,
									{ color: theme.colors.text, fontSize: rfFromPx(14) },
								]}
							/>
						</View>
					)}

					{/* Actions */}
					<View style={styles.actions}>
						{canAddChild && (
							<TouchableOpacity
								onPress={() => onAdd(node.id, depth + 1)}
								disabled={isEmpty}
								style={[
									styles.addBtn,
									{
										backgroundColor: isEmpty ? "transparent" : accentColor + "22",
										opacity: isEmpty ? 0.35 : 1,
									},
								]}
							>
								<Text style={[styles.addBtnText, { color: accentColor }]}>＋ {childLevel.value}</Text>
							</TouchableOpacity>
						)}
						<TouchableOpacity onPress={() => onDelete(node.id)} style={styles.deleteBtn}>
							<DeleteIcon />
						</TouchableOpacity>
					</View>
				</View>
			</Animated.View>

			{/* Children */}
			{expanded && hasChildren && (
				<View style={[styles.childrenBlock, { borderLeftColor: theme.colors.divider }]}>
					{children.map((child) => (
						<NodeRow
							key={child.id}
							node={child}
							nodes={nodes}
							depth={depth + 1}
							rootDepth={rootDepth}
							levelHierarchy={levelHierarchy}
							onAdd={onAdd}
							onDelete={onDelete}
							onRename={onRename}
							theme={theme}
							autoFocusId={autoFocusId}
						/>
					))}
				</View>
			)}
		</View>
	);
};

const styles = StyleSheet.create({
	card: {
		flexDirection: "row",
		alignItems: "center",
		borderRadius: 36,
		paddingHorizontal: 10,
		paddingVertical: 8,
		marginBottom: 4,
		gap: 8,
	},
	chevronBtn: {
		width: 18,
		height: 18,
		alignItems: "center",
		justifyContent: "center",
		flexShrink: 0,
	},
	centerTablet: {
		flex: 1,
		minWidth: 0,
		flexDirection: "row",
		alignItems: "center",
		gap: 8,
	},
	centerMobile: {
		flex: 1,
		minWidth: 0,
		flexDirection: "column",
		alignItems: "flex-start",
		gap: -2,
	},
	typePill: {
		borderRadius: 999,
	},
	typeText: {
		fontSize: 10,
		fontWeight: "700",
		letterSpacing: 0.3,
	},
	input: {
		paddingVertical: 0,
		paddingHorizontal: 0,
		fontWeight: "500",
	},
	inputTablet: { flex: 1 },
	inputMobile: { width: "100%" },
	actions: {
		flexDirection: "row",
		alignItems: "center",
		gap: 6,
		flexShrink: 0,
	},
	addBtn: {
		paddingHorizontal: 8,
		paddingVertical: 4,
		borderRadius: 999,
	},
	addBtnText: {
		fontSize: 10,
		fontWeight: "600",
	},
	deleteBtn: {
		width: 28,
		height: 28,
		borderRadius: 999,
		alignItems: "center",
		justifyContent: "center",
		backgroundColor: "#ef444415",
	},
	childrenBlock: {
		borderLeftWidth: 1.5,
		marginLeft: 14,
		paddingLeft: 6,
	},
});

export default NodeRow;
