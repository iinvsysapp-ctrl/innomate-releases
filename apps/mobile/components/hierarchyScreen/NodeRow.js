import React, { useState, useEffect, useRef } from "react";
import {
	View,
	Text,
	TouchableOpacity,
	TextInput,
	StyleSheet,
	Animated,
	Modal,
} from "react-native";
import { ArrowIcon, CircleCancelIcon, HIERARCHY_NAME_MAX_LENGTH } from "@packages/shared";
import { rfFromPx } from "../../config/responsiveConvert";
import { useSelector } from "react-redux";
import RootSiblings from "react-native-root-siblings";
import ErrorTooltip from "../ToolTip";

const NodeRow = ({
	index,
	node,
	totalSiblings = 1,
	nodes,
	depth,
	rootDepth,
	levelHierarchy,
	onCategoryChange,
	onAdd,
	onDelete,
	onRename,
	theme,
	autoFocusId,
	focusedId,
	setFocusedId,
	roomTypes = [],
	errorNodeId, // still accepted so the card border still turns red
	showToast, // NEW — fn(message: string) => void
}) => {
	const inputRef = useRef(null);
	const chipRef = useRef(null);
	const [expanded, setExpanded] = useState(true);
	const [catOpen, setCatOpen] = useState(false);
	const [selectedOption, setSelectedOption] = useState(null);
	const [dropdownPos, setDropdownPos] = useState({ top: 0, left: 0, width: 0 });
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const cardRef = useRef(null);
	const siblingRef = useRef(null);
	const translateY = useRef(new Animated.Value(12)).current;
	const opacity = useRef(new Animated.Value(0)).current;
	const scaleX = useRef(new Animated.Value(0.96)).current;
	const autoFocusedRef = useRef(false);

	const errorColor = theme?.colors?.red ?? "#E05252";
	const isNodeError = errorNodeId === node.id;

	// 4. Clean up on unmount
	useEffect(() => () => siblingRef.current?.destroy(), []);
	// ── Auto focus ────────────────────────────────────────────────────────────
	useEffect(() => {
		if (node.id === autoFocusId && inputRef.current && !autoFocusedRef.current) {
			autoFocusedRef.current = true;
			inputRef.current.focus();
		}
	}, [node.id, autoFocusId]);

	useEffect(() => {
		if (node.id !== autoFocusId) autoFocusedRef.current = false;
	}, [autoFocusId]);

	// ── Entry animation ───────────────────────────────────────────────────────
	useEffect(() => {
		Animated.parallel([
			Animated.timing(opacity, { toValue: 1, duration: 220, useNativeDriver: true }),
			Animated.timing(translateY, { toValue: 0, duration: 220, useNativeDriver: true }),
			Animated.spring(scaleX, { toValue: 1, friction: 7, tension: 120, useNativeDriver: true }),
		]).start();
	}, []);

	// ── Fire toast when this node becomes the error node ─────────────────────
	const prevErrorRef = useRef(false);
	useEffect(() => {
		if (isNodeError && !prevErrorRef.current) {
			showToast?.("Only letters, numbers and _ allowed");
		}
		prevErrorRef.current = isNodeError;
	}, [isNodeError]);

	const children = nodes.filter((n) => n.parentId === node.id);
	const hasChildren = children.length > 0;
	const childLevel = levelHierarchy[depth + 1];
	const canAddChild = !!childLevel;
	const isEmpty = !node.name.trim();
	const isFocused = focusedId === node.id;
	const nodeIsLastLevel = !levelHierarchy[depth + 1];
	const showRoomType = nodeIsLastLevel && roomTypes.length > 0;

	const handleSelectOption = (opt) => {
		setSelectedOption(opt);
		setCatOpen(false);
		onCategoryChange(node.id, opt.label);
		onRename(node.id, node.name, opt);
	};

	const openDropdown = () => {
		if (!chipRef.current) return;
		chipRef.current.measureInWindow((x, y, width, height) => {
			const dropWidth = Math.max(width, 160);
			setDropdownPos({
				top: y + height + 4,
				left: x - (dropWidth - width) + 30,
				width: Math.max(width, 160),
			});
			setCatOpen(true);
		});
	};

	const RoomChip = () => (
		<TouchableOpacity
			ref={chipRef}
			onPress={openDropdown}
			style={[
				styles.roomChip,
				{
					backgroundColor: "white",
					borderColor: catOpen ? theme.colors.primaryBrand : theme.colors.divider1,
				},
			]}
		>
			<Text
				numberOfLines={1}
				style={[
					styles.roomChipText,
					{
						color: selectedOption ? theme.colors.primaryBrand : theme.colors.textSecondary,
					},
				]}
			>
				{selectedOption?.label ?? "Room type"}
			</Text>
			<ArrowIcon
				direction={catOpen ? "up" : "down"}
				height={7}
				color={selectedOption ? theme.colors.primaryBrand : theme.colors.textSecondary}
			/>
		</TouchableOpacity>
	);

	return (
		<View style={{ marginLeft: depth === rootDepth ? 0 : 5 }}>
			<ErrorTooltip
				visible={isNodeError}
				anchorRef={cardRef}
				message="Only letters, numbers and _ allowed"
				theme={theme}
			/>
			<Animated.View
				style={{ opacity, transform: [{ translateY }, { scaleX }], overflow: "visible" }}
			>
				{/* Card */}
				<View
					ref={cardRef}
					style={[
						styles.card,
						{
							backgroundColor: isFocused ? theme.colors.primaryActive : theme.colors.primaryHover,
							borderWidth: isNodeError ? 1.5 : 0,
							borderColor: isNodeError ? errorColor : "transparent",
						},
					]}
				>
					{/* Chevron */}
					<TouchableOpacity
						onPress={() => setExpanded((p) => !p)}
						disabled={!hasChildren}
						style={[styles.chevronBtn, { opacity: hasChildren ? 1 : 0 }]}
					>
						<ArrowIcon
							direction={expanded ? "down" : "right"}
							height={8}
							color={theme.colors.textSecondary}
						/>
					</TouchableOpacity>

					{/* Center */}
					{isTablet ? (
						<View style={styles.centerTablet}>
							<View
								style={[
									styles.typePill,
									{
										backgroundColor: theme.colors.primaryBrand,
										paddingVertical: 3,
										paddingHorizontal: 8,
									},
								]}
							>
								<Text style={[styles.typeText, { color: theme.colors.textButton }]}>{node.type}</Text>
							</View>
							<View style={styles.nameChipRow}>
								<TextInput
									ref={inputRef}
									value={node.name}
									onChangeText={(text) => onRename(node.id, text)}
									placeholder={`Enter ${node.type} name…`}
									onFocus={() => setFocusedId(node.id)}
									placeholderTextColor={theme.colors.textSecondary}
									maxLength={HIERARCHY_NAME_MAX_LENGTH}
									style={[
										styles.input,
										styles.inputFlex,
										{ color: theme.colors.text, fontSize: rfFromPx(14) },
									]}
								/>
								{showRoomType && <RoomChip />}
							</View>
						</View>
					) : (
						<View style={styles.centerMobile}>
							<Text style={[styles.typeText, { color: theme.colors.textSecondary }]}>
								{node.type}
							</Text>
							<View style={styles.nameChipRow}>
								<TextInput
									ref={inputRef}
									value={node.name}
									onChangeText={(text) => onRename(node.id, text)}
									placeholder={`Enter ${node.type} name…`}
									placeholderTextColor={theme.colors.textSecondary}
									onFocus={() => setFocusedId(node.id)}
									maxLength={HIERARCHY_NAME_MAX_LENGTH}
									style={[
										styles.input,
										styles.inputFlex,
										{
											color: isFocused ? theme.colors.primaryBrand : theme.colors.text,
											fontSize: rfFromPx(14),
										},
									]}
								/>
								{showRoomType && <RoomChip />}
							</View>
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
										backgroundColor: isEmpty ? "transparent" : theme.colors.primaryLight,
										opacity: isEmpty ? 0.35 : 1,
									},
								]}
							>
								<Text style={[styles.addBtnText, { color: theme.colors.primaryBrand }]}>
									＋ {childLevel.value}
								</Text>
							</TouchableOpacity>
						)}
						{(totalSiblings > 1 || depth !== rootDepth) && (
							<TouchableOpacity onPress={() => onDelete(node.id)}>
								<CircleCancelIcon bgColor={theme.colors.redSubtleBg} iconColor={theme.colors.red} />
							</TouchableOpacity>
						)}
					</View>
				</View>
			</Animated.View>

			{/* Children */}
			{expanded && hasChildren && (
				<View style={[styles.childrenBlock, { borderLeftColor: theme.colors.divider1 }]}>
					{children.map((child, childIndex) => (
						<NodeRow
							key={child.id}
							index={childIndex}
							totalSiblings={children.length}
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
							focusedId={focusedId}
							setFocusedId={setFocusedId}
							roomTypes={roomTypes}
							onCategoryChange={onCategoryChange}
							errorNodeId={errorNodeId}
							showToast={showToast}
						/>
					))}
				</View>
			)}

			{/* Modal dropdown */}
			<Modal
				visible={catOpen}
				transparent
				animationType="none"
				onRequestClose={() => setCatOpen(false)}
			>
				<TouchableOpacity
					style={styles.modalBackdrop}
					activeOpacity={1}
					onPress={() => setCatOpen(false)}
				/>
				<View
					style={[
						styles.modalDropdown,
						{
							top: dropdownPos.top,
							left: dropdownPos.left,
							width: dropdownPos.width,
							backgroundColor: theme.colors.card1,
							borderColor: theme.colors.divider1,
							shadowColor: "#000",
							shadowOffset: { width: 0, height: 4 },
							shadowOpacity: 0.12,
							shadowRadius: 12,
							elevation: 10,
						},
					]}
				>
					{roomTypes.map((item) => {
						const isActive = item.value === selectedOption?.value;
						return (
							<TouchableOpacity
								key={item.value}
								onPress={() => handleSelectOption(item)}
								style={[
									styles.dropdownItem,
									{
										backgroundColor: isActive ? theme.colors.primaryHover : "transparent",
									},
								]}
							>
								<Text
									style={[
										styles.dropdownItemText,
										{
											color: isActive ? theme.colors.primaryBrand : theme.colors.text,
											fontWeight: isActive ? "600" : "400",
										},
									]}
								>
									{item.label}
								</Text>
								{isActive && <Text style={{ color: theme.colors.primaryBrand, fontSize: 11 }}>✓</Text>}
							</TouchableOpacity>
						);
					})}
				</View>
			</Modal>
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
		gap: 2,
	},
	nameChipRow: {
		flex: 1,
		flexDirection: "row",
		alignItems: "center",
		gap: 6,
		minWidth: 0,
	},
	typePill: { borderRadius: 999 },
	typeText: { fontSize: 10, fontWeight: "700", letterSpacing: 0.3 },
	input: { paddingVertical: 0, paddingHorizontal: 0, fontWeight: "500" },
	inputFlex: { flex: 1, minWidth: 0 },
	roomChip: {
		flexDirection: "row",
		alignItems: "center",
		gap: 3,
		paddingHorizontal: 7,
		paddingVertical: 3,
		borderRadius: 999,
		borderWidth: 1,
		flexShrink: 0,
		maxWidth: 110,
	},
	roomChipText: {
		fontSize: 10,
		fontWeight: "500",
		flexShrink: 1,
	},
	modalBackdrop: {
		...StyleSheet.absoluteFillObject,
	},
	modalDropdown: {
		position: "absolute",
		borderRadius: 12,
		borderWidth: 1,
		overflow: "hidden",
	},
	dropdownItem: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		paddingHorizontal: 14,
		paddingVertical: 10,
	},
	dropdownItemText: { fontSize: 13 },
	actions: {
		flexDirection: "row",
		alignItems: "center",
		gap: 6,
		flexShrink: 0,
	},
	addBtn: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999 },
	addBtnText: { fontSize: 10, fontWeight: "600" },
	childrenBlock: {
		borderLeftWidth: 1.5,
		marginLeft: 14,
		paddingLeft: 6,
	},
	// Toast
	toast: {
		position: "absolute",
		top: 16,
		alignSelf: "center",
		flexDirection: "row",
		alignItems: "center",
		gap: 8,
		paddingHorizontal: 16,
		paddingVertical: 10,
		borderRadius: 12,
		borderWidth: 0.5,
		zIndex: 9999,
		elevation: 20,
		maxWidth: "85%",
	},
	toastDot: {
		width: 7,
		height: 7,
		borderRadius: 4,
		flexShrink: 0,
	},
	toastText: {
		fontSize: 13,
		fontWeight: "500",
		flexShrink: 1,
	},
});

export default NodeRow;
