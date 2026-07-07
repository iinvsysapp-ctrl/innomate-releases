import React, { useState, useEffect, useRef, useContext } from "react";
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
	Keyboard,
} from "react-native";
import {
	ArrowIcon,
	CircleCancelIcon,
	HIERARCHY_NAME_MAX_LENGTH,
	elementProps,
} from "@packages/shared";
import { rfFromPx } from "../../config/responsiveConvert";
import { useSelector } from "react-redux";
import ErrorTooltip from "../ToolTip";
import RootSiblings from "react-native-root-siblings";
import { ScrollContext } from "./CreateHierarchy";

const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get("window");
const DROPDOWN_ITEM_H = 44;
const DROPDOWN_MAX_H = 220;
const DROPDOWN_WIDTH = 190;
const DROPDOWN_GAP = 6;
const FOOTER_SAFE = 160;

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
	onRoomTypeChange,
	nodeRoomTypes = {},
	theme,
	autoFocusId,
	focusedId,
	setFocusedId,
	roomTypes = [],
	errorNodeId,
	errorMessage,
	onCategoryChange,
}) => {
	const { scrollToY, currentScrollY, scrollCardIntoView, activeCardRef } =
		useContext(ScrollContext);

	const inputRef = useRef(null);
	const chipRef = useRef(null);
	const cardRef = useRef(null);
	const dropSiblingRef = useRef(null);

	const [expanded, setExpanded] = useState(true);
	const [catOpen, setCatOpen] = useState(false);
	const [selectedOption, setSelectedOption] = useState(null);
	const [roomTypeError, setRoomTypeError] = useState(false);
	const roomTypeErrTimerRef = useRef(null);

	const isTablet = useSelector((s) => s.ui_state.isTablet);
	const translateYAnim = useRef(new Animated.Value(12)).current;
	const opacity = useRef(new Animated.Value(0)).current;
	const scaleX = useRef(new Animated.Value(0.96)).current;
	const autoFocusedRef = useRef(false);

	const errorColor = theme?.colors?.red ?? "#E05252";
	const isThisNodeError = errorNodeId === node.id;
	const nodeIsLastLevel = !levelHierarchy[depth + 1];
	const showRoomType = nodeIsLastLevel && roomTypes.length > 0;
	const isRoomTypeMissing = showRoomType && !selectedOption;

	useEffect(() => {
		if (isThisNodeError && node.name.trim() && isRoomTypeMissing) {
			triggerRoomTypeError();
			setTimeout(() => scrollCardIntoView(cardRef, 100), 50);
		}
	}, [isThisNodeError]); // eslint-disable-line

	const nameHasError = isThisNodeError && !node.name.trim();
	const showNameTooltip = nameHasError;
	const showRoomTypeTooltip = false;
	const hasError = nameHasError || roomTypeError;

	const children = nodes.filter((n) => n.parentId === node.id);
	const hasChildren = children.length > 0;
	const childLevel = levelHierarchy[depth + 1];
	const canAddChild = !!childLevel;
	const isEmpty = !node.name.trim();
	const isFocused = focusedId === node.id;

	const [inputWidth, setInputWidth] = useState(0);
	const getPlaceholder = () => {
		if (inputWidth === 0) return `Enter ${node.type} name…`;
		if (inputWidth < 80) return "Enter Name…";
		if (inputWidth < 130) return `Enter ${node.type}…`;
		return `Enter ${node.type} name…`;
	};

	useEffect(() => {
		return () => {
			if (roomTypeErrTimerRef.current) clearTimeout(roomTypeErrTimerRef.current);
			dropSiblingRef.current?.destroy();
			dropSiblingRef.current = null;
		};
	}, []);

	useEffect(() => {
		if (!catOpen) {
			dropSiblingRef.current?.destroy();
			dropSiblingRef.current = null;
		}
	}, [catOpen]);

	useEffect(() => {
		Animated.parallel([
			Animated.timing(opacity, { toValue: 1, duration: 220, useNativeDriver: true }),
			Animated.timing(translateYAnim, { toValue: 0, duration: 220, useNativeDriver: true }),
			Animated.spring(scaleX, { toValue: 1, friction: 7, tension: 120, useNativeDriver: true }),
		]).start();
	}, []);

	useEffect(() => {
		if (node.id === autoFocusId && inputRef.current && !autoFocusedRef.current) {
			autoFocusedRef.current = true;
			inputRef.current.focus();
			activeCardRef.current = cardRef.current;
			setTimeout(() => scrollCardIntoView(cardRef, 120), 320);
		}
	}, [node.id, autoFocusId]); // eslint-disable-line

	useEffect(() => {
		if (node.id !== autoFocusId) autoFocusedRef.current = false;
	}, [autoFocusId]);

	const handleFocus = () => {
		setFocusedId(node.id);
		activeCardRef.current = cardRef.current;
		setTimeout(() => scrollCardIntoView(cardRef, 100), 300);
	};

	const triggerRoomTypeError = () => {
		setRoomTypeError(true);
		if (roomTypeErrTimerRef.current) clearTimeout(roomTypeErrTimerRef.current);
		roomTypeErrTimerRef.current = setTimeout(() => setRoomTypeError(false), 2500);
	};

	const handleAddChild = () => {
		if (isEmpty) return;
		if (nodeIsLastLevel && roomTypes.length > 0 && !selectedOption) {
			triggerRoomTypeError();
			return;
		}
		onAdd(node.id, depth + 1);
	};

	const isMissingRoomTypeForAdd = showRoomType && !selectedOption;

	const handleSelectOption = (opt) => {
		setSelectedOption(opt);
		setCatOpen(false);
		setRoomTypeError(false);
		if (roomTypeErrTimerRef.current) clearTimeout(roomTypeErrTimerRef.current);
		onCategoryChange(node.id, opt.label);
	};

	const renderDropdownSibling = (x, y, chipW, chipH) => {
		const dropW = Math.max(chipW, DROPDOWN_WIDTH);
		const itemCount = Math.min(roomTypes.length, Math.floor(DROPDOWN_MAX_H / DROPDOWN_ITEM_H));
		const dropH = Math.min(itemCount * DROPDOWN_ITEM_H, DROPDOWN_MAX_H);
		const chipBottom = y + chipH;
		const spaceBelow = SCREEN_HEIGHT - chipBottom - DROPDOWN_GAP - FOOTER_SAFE;
		const spaceAbove = y - DROPDOWN_GAP;
		const openUpward = spaceBelow < dropH && spaceAbove > spaceBelow;

		let left = x + chipW - dropW;
		if (left < 8) left = 8;
		if (left + dropW > SCREEN_WIDTH - 8) left = SCREEN_WIDTH - dropW - 8;

		const top = openUpward ? y - dropH - DROPDOWN_GAP : chipBottom + DROPDOWN_GAP;
		const maxH = Math.max(openUpward ? spaceAbove : spaceBelow, DROPDOWN_ITEM_H * 2);

		const el = (
			<>
				<TouchableWithoutFeedback onPress={() => setCatOpen(false)}>
					<View style={StyleSheet.absoluteFill} />
				</TouchableWithoutFeedback>
				<View
					style={[
						styles.floatingDropdown,
						{
							top,
							left,
							width: dropW,
							maxHeight: maxH,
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
									{...elementProps("NodeRow_Button1")}
									key={item.value}
									onPress={() => handleSelectOption(item)}
									activeOpacity={0.7}
									style={[
										styles.dropItem,
										{ backgroundColor: isActive ? theme.colors.primaryHover : "transparent" },
									]}
								>
									<Text
										style={[
											styles.dropItemText,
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

		if (!dropSiblingRef.current) {
			dropSiblingRef.current = new RootSiblings(el);
		} else {
			dropSiblingRef.current.update(el);
		}
	};

	const openDropdown = () => {
		if (catOpen) {
			setCatOpen(false);
			return;
		}

		// Close the keyboard first so layout settles before we measure/position the dropdown
		if (inputRef.current?.isFocused?.()) {
			inputRef.current.blur();
		}
		Keyboard.dismiss();

		scrollCardIntoView(cardRef, SCREEN_HEIGHT * 0.35);

		// Longer delay to let the keyboard-hide animation + footer re-layout finish
		// before we measure the chip and render the dropdown.
		setTimeout(() => {
			chipRef.current?.measureInWindow((x, y, w, h) => {
				renderDropdownSibling(x, y, w, h);
				setCatOpen(true);
			});
		}, 350);
	};

	const chipBorderColor = roomTypeError
		? errorColor
		: catOpen
		? theme.colors.primaryBrand
		: theme.colors.divider1;
	const chipTextColor = roomTypeError
		? errorColor
		: selectedOption
		? theme.colors.primaryBrand
		: theme.colors.textSecondary;

	const RoomChip = () => (
		<TouchableOpacity
			{...elementProps("NodeRow_OpenDropdown_Button")}
			ref={chipRef}
			onPress={openDropdown}
			activeOpacity={0.75}
			style={[
				styles.roomChip,
				{
					backgroundColor: selectedOption
						? theme.colors.primaryLight
						: theme.colors.card1 ?? "#fff",
					borderColor: chipBorderColor,
					borderWidth: roomTypeError || catOpen ? 1.5 : 1,
				},
			]}
		>
			<Text numberOfLines={1} style={[styles.roomChipText, { color: chipTextColor }]}>
				{selectedOption?.label ?? "Room type"}
			</Text>
			<ArrowIcon direction={catOpen ? "up" : "down"} height={6} color={chipTextColor} />
		</TouchableOpacity>
	);

	return (
		<View
			{...elementProps("NodeRow_Container")}
			style={{
				marginLeft: depth === rootDepth ? 0 : Math.max(4, 10 - (depth - rootDepth) * 2),
				overflow: "visible",
			}}
		>
			<ErrorTooltip
				visible={showNameTooltip}
				anchorRef={cardRef}
				message={errorMessage ?? "Only letters, numbers and _ allowed"}
				theme={theme}
			/>
			<ErrorTooltip
				visible={showRoomTypeTooltip}
				anchorRef={cardRef}
				message="Please select a room type"
				theme={theme}
			/>

			<Animated.View
				style={{
					opacity,
					transform: [{ translateY: translateYAnim }, { scaleX }],
					overflow: "visible",
				}}
			>
				<View
					ref={cardRef}
					style={[
						styles.card,
						{
							backgroundColor: isFocused ? theme.colors.primaryActive : theme.colors.primaryHover,
							borderWidth: hasError ? 1.5 : 0,
							borderColor: hasError ? errorColor : "transparent",
						},
					]}
				>
					{/* {isTablet ? (
						// ── Tablet: original single-row layout ──────────────────────
						<>
							<TouchableOpacity
								{...elementProps("NodeRow_Button3")}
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
									<Text style={[styles.typeLabel, { color: theme.colors.textButton }]}>
										{node.type}
									</Text>
								</View>
								<View style={styles.nameRow}>
									<TextInput
										{...elementProps("NodeRow_Input1")}
										ref={inputRef}
										value={node.name}
										onChangeText={(t) => onRename(node.id, t)}
										placeholder={`Enter ${node.type} name…`}
										onFocus={handleFocus}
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
							<View style={styles.actions}>
								{canAddChild && (
									<TouchableOpacity
										{...elementProps("NodeRow_AddChild_Button")}
										onPress={handleAddChild}
										disabled={isEmpty}
										style={[
											styles.addChildBtn,
											{
												backgroundColor:
													isEmpty || isMissingRoomTypeForAdd ? "transparent" : theme.colors.primaryLight,
												opacity: isEmpty || isMissingRoomTypeForAdd ? 0.35 : 1,
											},
										]}
									>
										<Text style={[styles.addChildText, { color: theme.colors.primaryBrand }]}>
											＋ {childLevel.value}
										</Text>
									</TouchableOpacity>
								)}
								{(totalSiblings > 1 || depth !== rootDepth) && (
									<TouchableOpacity {...elementProps("NodeRow_Button5")} onPress={() => onDelete(node.id)}>
										<CircleCancelIcon bgColor={theme.colors.redSubtleBg} iconColor={theme.colors.red} />
									</TouchableOpacity>
								)}
							</View>
						</>
					) : ( */}
					<View style={styles.mobileRow}>
						{/* Chevron */}
						<TouchableOpacity
							{...elementProps("NodeRow_Button6")}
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

						{/* Label + Input stacked */}
						<View style={styles.mobileCenter}>
							<Text
								numberOfLines={1}
								style={[styles.typeLabel, { color: theme.colors.textSecondary }]}
							>
								{node.type}
							</Text>
							<View style={styles.nameRow}>
								<TextInput
									{...elementProps("NodeRow_Input2")}
									ref={inputRef}
									value={node.name}
									onChangeText={(t) => onRename(node.id, t)}
									placeholder={getPlaceholder()}
									placeholderTextColor={theme.colors.textSecondary}
									onFocus={handleFocus}
									onLayout={(e) => setInputWidth(e.nativeEvent.layout.width)}
									maxLength={HIERARCHY_NAME_MAX_LENGTH}
									multiline={false}
									numberOfLines={1}
									textAlignVertical="center"
									allowFontScaling={false}
									scrollEnabled={false}
									style={[
										styles.input,
										styles.inputFlex,
										{
											color: isFocused ? theme.colors.primaryBrand : theme.colors.text,
											fontSize: rfFromPx(12),
											paddingVertical: 0,
											paddingTop: 0,
											fontWeight: "600",
											paddingBottom: 0,
											includeFontPadding: false,
											textAlignVertical: "center",
										},
									]}
								/>
								{showRoomType && <RoomChip />}
							</View>
						</View>

						{/* Actions */}
						<View style={styles.actions}>
							{canAddChild && (
								<TouchableOpacity
									{...elementProps("NodeRow_AddChild_Button")}
									onPress={handleAddChild}
									disabled={isEmpty}
									style={[
										styles.addChildBtn,
										{
											backgroundColor:
												isEmpty || isMissingRoomTypeForAdd ? "transparent" : theme.colors.primaryLight,
											opacity: isEmpty || isMissingRoomTypeForAdd ? 0.35 : 1,
										},
									]}
								>
									<Text style={[styles.addChildText, { color: theme.colors.primaryBrand }]}>
										＋ {childLevel.value}
									</Text>
								</TouchableOpacity>
							)}
							{(totalSiblings > 1 || depth !== rootDepth) && (
								<TouchableOpacity
									{...elementProps("NodeRow_Button8")}
									onPress={() => onDelete(node.id)}
								>
									<CircleCancelIcon bgColor={theme.colors.redSubtleBg} iconColor={theme.colors.red} />
								</TouchableOpacity>
							)}
						</View>
					</View>
					{/* )} */}
				</View>
			</Animated.View>

			{/* Children */}
			{expanded && hasChildren && (
				<View style={[styles.childBlock, { borderLeftColor: theme.colors.divider1 }]}>
					{children.map((child, ci) => (
						<NodeRow
							key={child.id}
							index={ci}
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
							errorMessage={errorMessage}
							onCategoryChange={onCategoryChange}
						/>
					))}
				</View>
			)}
		</View>
	);
};

export default NodeRow;

const styles = StyleSheet.create({
	card: {
		borderRadius: 36,
		paddingHorizontal: 10,
		paddingVertical: 8,
		marginBottom: 6,
	},

	mobileRow: {
		flexDirection: "row",
		alignItems: "center", // vertically centers chevron & actions with the stacked block
		gap: 8,
	},
	mobileCenter: {
		flex: 1, // takes all space between chevron and actions
		minWidth: 0,
		flexDirection: "column",
		gap: 1,
	},
	typeLabel: {
		fontSize: 10,
		fontWeight: "700",
		letterSpacing: 0.3,
		flexShrink: 0,
		// full width naturally since parent is column
	},

	// ── Shared ────────────────────────────────────────────────────────────────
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
	nameRow: {
		flex: 1, // fills remaining width in mobileInputRow between chevron and actions
		minWidth: 0,
		flexDirection: "row",
		alignItems: "center",
		gap: 6,
	},
	typePill: { borderRadius: 999 },

	input: {
		paddingVertical: 0,
		paddingHorizontal: 0,
		paddingTop: 0,
		paddingBottom: 0,
		margin: 0,
		fontWeight: "500",
		includeFontPadding: false, // Android: removes built-in font padding that clips placeholder
		textAlignVertical: "center", // Android: centers text+placeholder vertically
	},
	inputFlex: {
		flex: 1,
		minWidth: 0,
	},
	roomChip: {
		flexDirection: "row",
		alignItems: "center",
		gap: 3,
		paddingHorizontal: 8,
		paddingVertical: 4,
		borderRadius: 999,
		width: 90,
		flexShrink: 0,
		flexGrow: 0,
	},
	roomChipText: {
		fontSize: 11,
		fontWeight: "500",
		flexShrink: 1,
	},
	floatingDropdown: {
		position: "absolute",
		borderRadius: 14,
		borderWidth: 1,
		overflow: "hidden",
		elevation: 20,
		shadowColor: "#000",
		shadowOffset: { width: 0, height: 4 },
		shadowOpacity: 0.14,
		shadowRadius: 12,
	},
	dropItem: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		paddingHorizontal: 16,
		paddingVertical: Platform.OS === "ios" ? 12 : 10,
		minHeight: DROPDOWN_ITEM_H,
	},
	dropItemText: { fontSize: 13 },
	actions: {
		flexDirection: "row",
		alignItems: "center",
		gap: 6,
		flexShrink: 0,
	},
	addChildBtn: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999 },
	addChildText: { fontSize: 10, fontWeight: "600" },
	childBlock: {
		borderLeftWidth: 1.5,
		marginLeft: 8,
		paddingLeft: 4,
	},
});
