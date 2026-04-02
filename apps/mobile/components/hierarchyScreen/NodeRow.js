import React, { useState, useEffect, useRef } from "react";
import {
	View,
	Text,
	TouchableOpacity,
	TextInput,
	StyleSheet,
	Animated,
	Dimensions,
	ScrollView,
	Platform,
	TouchableWithoutFeedback,
} from "react-native";
import { ArrowIcon, CircleCancelIcon, HIERARCHY_NAME_MAX_LENGTH } from "@packages/shared";
import { rfFromPx } from "../../config/responsiveConvert";
import { useSelector } from "react-redux";
import ErrorTooltip from "../ToolTip";
import RootSiblings from "react-native-root-siblings";

const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get("window");
const ITEM_HEIGHT = 44;
const DROPDOWN_MAX_HEIGHT = 220;
const DROPDOWN_WIDTH = 190;

const NodeRow = ({
	index,
	node,
	totalSiblings = 1,
	nodes,
	depth,
	rootDepth,
	levelHierarchy,
	onAdd,
	onDelete,
	onRename,
	onRoomTypeChange, // (nodeId, option) => void  — lifted to CreateHierarchy
	nodeRoomTypes = {}, // map of nodeId → option     — lifted to CreateHierarchy
	theme,
	autoFocusId,
	focusedId,
	setFocusedId,
	roomTypes = [],
	errorNodeId,
	scrollRef,
	openDropdownNodeId,
	setOpenDropdownNodeId,
}) => {
	const inputRef = useRef(null);
	const chipRef = useRef(null);
	const cardRef = useRef(null);
	const siblingRef = useRef(null); // holds the RootSiblings instance

	const [expanded, setExpanded] = useState(true);
	const isTablet = useSelector((s) => s.ui_state.isTablet);
	const translateY = useRef(new Animated.Value(12)).current;
	const opacity = useRef(new Animated.Value(0)).current;
	const scaleX = useRef(new Animated.Value(0.96)).current;
	const autoFocusedRef = useRef(false);

	const errorColor = theme?.colors?.red ?? "#E05252";
	const isNodeError = errorNodeId === node.id;
	const catOpen = openDropdownNodeId === node.id;
	const selectedOption = nodeRoomTypes[node.id] ?? null;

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

	// ── Destroy sibling when component unmounts ───────────────────────────────
	useEffect(() => {
		return () => {
			siblingRef.current?.destroy();
			siblingRef.current = null;
		};
	}, []);

	// ── Sync sibling visibility with catOpen ─────────────────────────────────
	useEffect(() => {
		if (!catOpen) {
			siblingRef.current?.destroy();
			siblingRef.current = null;
		}
	}, [catOpen]);

	const children = nodes.filter((n) => n.parentId === node.id);
	const hasChildren = children.length > 0;
	const childLevel = levelHierarchy[depth + 1];
	const canAddChild = !!childLevel;
	const isEmpty = !node.name.trim();
	const isFocused = focusedId === node.id;
	const nodeIsLastLevel = !levelHierarchy[depth + 1];
	const showRoomType = nodeIsLastLevel && roomTypes.length > 0;

	// Block child-add if room type is required but not yet selected
	const isMissingRoomTypeForAdd = showRoomType && !selectedOption;

	// Error border/label on chip
	const isMissingRoomType = isNodeError && showRoomType && !selectedOption;

	const handleSelectOption = (opt) => {
		onRoomTypeChange(node.id, opt);
		setOpenDropdownNodeId(null);
	};

	const closeDropdown = () => setOpenDropdownNodeId(null);

	/**
	 * renderDropdownSibling
	 *
	 * Renders the dropdown as a RootSiblings element — it is appended directly
	 * to the root React Native view, completely outside any Modal, ScrollView,
	 * or BottomSheet. This means no clipping, no z-index fights, no
	 * measureInWindow timing issues.
	 *
	 * Flow:
	 *  1. measureInWindow on the chip → exact screen coords (works inside Modal
	 *     because RootSiblings renders at the true root level).
	 *  2. Decide open-upward vs open-downward.
	 *  3. Create / update the RootSiblings instance.
	 */
	const renderDropdownSibling = (x, y, width, height) => {
		const dropW = Math.max(width, DROPDOWN_WIDTH);
		const itemCount = Math.min(roomTypes.length, Math.floor(DROPDOWN_MAX_HEIGHT / ITEM_HEIGHT));
		const dropH = Math.min(itemCount * ITEM_HEIGHT, DROPDOWN_MAX_HEIGHT);

		const spaceBelow = SCREEN_HEIGHT - (y + height) - 16;
		const spaceAbove = y - 16;
		const openUpward = spaceBelow < dropH && spaceAbove > spaceBelow;

		let left = x + width - dropW;
		if (left < 8) left = 8;
		if (left + dropW > SCREEN_WIDTH - 8) left = SCREEN_WIDTH - dropW - 8;

		const top = openUpward ? y - dropH - 4 : y + height + 4;
		const maxHeight = Math.max(openUpward ? spaceAbove : spaceBelow, ITEM_HEIGHT * 2);

		const dropdownEl = (
			<>
				{/* Full-screen backdrop */}
				<TouchableWithoutFeedback onPress={closeDropdown}>
					<View style={StyleSheet.absoluteFill} />
				</TouchableWithoutFeedback>

				{/* Dropdown card */}
				<View
					style={[
						styles.floatingDropdown,
						{
							top,
							left,
							width: dropW,
							maxHeight,
							backgroundColor: theme.colors.card1,
							borderColor: theme.colors.divider1,
						},
					]}
				>
					<ScrollView
						bounces={false}
						showsVerticalScrollIndicator={roomTypes.length > 5}
						keyboardShouldPersistTaps="handled"
					>
						{roomTypes.map((item) => {
							const isActive = item.value === selectedOption?.value;
							return (
								<TouchableOpacity
									key={item.value}
									onPress={() => handleSelectOption(item)}
									activeOpacity={0.7}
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
									{isActive && (
										<Text style={{ color: theme.colors.primaryBrand, fontSize: 12 }}>✓</Text>
									)}
								</TouchableOpacity>
							);
						})}
					</ScrollView>
				</View>
			</>
		);

		if (!siblingRef.current) {
			siblingRef.current = new RootSiblings(dropdownEl);
		} else {
			siblingRef.current.update(dropdownEl);
		}
	};

	/**
	 * openDropdown
	 *
	 * 1. If already open → close.
	 * 2. Scroll card into view (so dropdown has space below it on screen).
	 * 3. After scroll settles, measureInWindow → renderDropdownSibling.
	 */
	const openDropdown = () => {
		if (catOpen) {
			closeDropdown();
			return;
		}

		const measureAndRender = () => {
			chipRef.current?.measureInWindow((x, y, w, h) => {
				renderDropdownSibling(x, y, w, h);
				setOpenDropdownNodeId(node.id);
			});
		};

		if (cardRef.current && scrollRef?.current) {
			cardRef.current.measureLayout(
				scrollRef.current,
				(_x, cardY) => {
					// Scroll the card to ~38% from the top → guarantees space below for dropdown
					const targetY = Math.max(0, cardY - SCREEN_HEIGHT * 0.38);
					scrollRef.current.scrollTo({ y: targetY, animated: true });
					// Wait for scroll animation then measure chip's final screen position
					setTimeout(measureAndRender, 320);
				},
				() => measureAndRender(), // fallback if measureLayout fails
			);
		} else {
			measureAndRender();
		}
	};

	// ── Scroll card into view on text input focus ─────────────────────────────
	const handleInputFocus = () => {
		setFocusedId(node.id);
		if (cardRef.current && scrollRef?.current) {
			setTimeout(() => {
				cardRef.current?.measureLayout(
					scrollRef.current,
					(_x, cardY) => {
						scrollRef.current?.scrollTo({ y: Math.max(0, cardY - 80), animated: true });
					},
					() => {},
				);
			}, 150);
		}
	};

	// ── Room type chip ────────────────────────────────────────────────────────
	const RoomChip = () => (
		<TouchableOpacity
			ref={chipRef}
			onPress={openDropdown}
			activeOpacity={0.75}
			style={[
				styles.roomChip,
				{
					backgroundColor: theme.colors.card1 ?? "#fff",
					borderColor: isMissingRoomType
						? errorColor
						: catOpen
						? theme.colors.primaryBrand
						: theme.colors.divider1,
					borderWidth: isMissingRoomType || catOpen ? 1.5 : 1,
				},
			]}
		>
			<Text
				numberOfLines={1}
				style={[
					styles.roomChipText,
					{
						color: selectedOption
							? theme.colors.primaryBrand
							: isMissingRoomType
							? errorColor
							: theme.colors.textSecondary,
					},
				]}
			>
				{selectedOption?.label ?? "Room type *"}
			</Text>
			<ArrowIcon
				direction={catOpen ? "up" : "down"}
				height={7}
				color={
					selectedOption
						? theme.colors.primaryBrand
						: isMissingRoomType
						? errorColor
						: theme.colors.textSecondary
				}
			/>
		</TouchableOpacity>
	);

	return (
		<View style={{ marginLeft: depth === rootDepth ? 0 : 5 }}>
			<ErrorTooltip
				visible={isNodeError}
				anchorRef={cardRef}
				message={
					isMissingRoomType ? "Please select a room type" : "Only letters, numbers and _ allowed"
				}
				theme={theme}
			/>

			<Animated.View
				style={{ opacity, transform: [{ translateY }, { scaleX }], overflow: "visible" }}
			>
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

					{/* Center — tablet */}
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
									onChangeText={(t) => onRename(node.id, t)}
									placeholder={`Enter ${node.type} name…`}
									onFocus={handleInputFocus}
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
						/* Center — mobile */
						<View style={styles.centerMobile}>
							<Text style={[styles.typeText, { color: theme.colors.textSecondary }]}>
								{node.type}
							</Text>
							<View style={styles.nameChipRow}>
								<TextInput
									ref={inputRef}
									value={node.name}
									onChangeText={(t) => onRename(node.id, t)}
									placeholder={`Enter ${node.type} name…`}
									placeholderTextColor={theme.colors.textSecondary}
									onFocus={handleInputFocus}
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
								disabled={isEmpty || isMissingRoomTypeForAdd}
								style={[
									styles.addBtn,
									{
										backgroundColor:
											isEmpty || isMissingRoomTypeForAdd ? "transparent" : theme.colors.primaryLight,
										opacity: isEmpty || isMissingRoomTypeForAdd ? 0.35 : 1,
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
							onRoomTypeChange={onRoomTypeChange}
							nodeRoomTypes={nodeRoomTypes}
							theme={theme}
							autoFocusId={autoFocusId}
							focusedId={focusedId}
							setFocusedId={setFocusedId}
							roomTypes={roomTypes}
							errorNodeId={errorNodeId}
							scrollRef={scrollRef}
							openDropdownNodeId={openDropdownNodeId}
							setOpenDropdownNodeId={setOpenDropdownNodeId}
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
	centerTablet: { flex: 1, minWidth: 0, flexDirection: "row", alignItems: "center", gap: 8 },
	centerMobile: {
		flex: 1,
		minWidth: 0,
		flexDirection: "column",
		alignItems: "flex-start",
		gap: 2,
	},
	nameChipRow: { flex: 1, flexDirection: "row", alignItems: "center", gap: 6, minWidth: 0 },
	typePill: { borderRadius: 999 },
	typeText: { fontSize: 10, fontWeight: "700", letterSpacing: 0.3 },
	input: { paddingVertical: 0, paddingHorizontal: 0, fontWeight: "500" },
	inputFlex: { flex: 1, minWidth: 0 },
	roomChip: {
		flexDirection: "row",
		alignItems: "center",
		gap: 4,
		paddingHorizontal: 8,
		paddingVertical: 4,
		borderRadius: 999,
		flexShrink: 0,
		maxWidth: 130,
	},
	roomChipText: { fontSize: 10, fontWeight: "500", flexShrink: 1 },
	// ── Floating dropdown — rendered at root level via RootSiblings ───────────
	floatingDropdown: {
		position: "absolute",
		borderRadius: 12,
		borderWidth: 1,
		overflow: "hidden",
		shadowColor: "#000",
		shadowOffset: { width: 0, height: 6 },
		shadowOpacity: 0.18,
		shadowRadius: 14,
		elevation: 24,
	},
	dropdownItem: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		paddingHorizontal: 14,
		paddingVertical: Platform.OS === "ios" ? 12 : 10,
		minHeight: ITEM_HEIGHT,
	},
	dropdownItemText: { fontSize: 13 },
	actions: { flexDirection: "row", alignItems: "center", gap: 6, flexShrink: 0 },
	addBtn: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999 },
	addBtnText: { fontSize: 10, fontWeight: "600" },
	childrenBlock: { borderLeftWidth: 1.5, marginLeft: 14, paddingLeft: 6 },
});

export default NodeRow;
