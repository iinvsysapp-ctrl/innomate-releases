import React, { useCallback, useEffect, useRef, useState } from "react";
import {
	ActivityIndicator,
	Animated,
	Platform,
	ScrollView,
	StyleSheet,
	Text,
	TouchableOpacity,
	View,
	UIManager,
} from "react-native";

import {
	useFilterTree,
	safeStr,
	safeGetCountLabel,
	toBadgeText,
	elementProps,
	useTheme,
	setStatisticsFilterData,
	NetworkErrorScreen,
} from "@packages/shared";
import InfoIcon_SVG from "../SvgIcon/infoIcon_Svg";
import BackIcon_SVG from "../SvgIcon/BackIcon";
import { FONT_FAMILY_BOLD, FONT_FAMILY_REGULAR } from "../../config/theme";
import { hpFromPx, rfFromPx } from "../../config/responsiveConvert";
import HeaderComponent from "../../components/header_component";
import { BORDER_RADIUS } from "@packages/shared/theme/base/spacing";
import { useSelector } from "react-redux";

if (Platform.OS === "android" && UIManager.setLayoutAnimationEnabledExperimental) {
	UIManager.setLayoutAnimationEnabledExperimental(true);
}

const T = {
	bg: "#EDE8E0",
	card: "#FFFFFF",
	brand: "#B8924A",
	brandLight: "#F5EFE4",
	text: "#1C1C1E",
	textSub: "#8A8A8A",
	divider: "#E5DDD0",
	badgeBg: "#F0EBE1",
	rowHighlight: "#F5EFE4",
	red: "#E05454",
	white: "#FFFFFF",
};

const CARD_H_PAD = 8;
const ROW_PAD_L = 8;
const LEVEL_INDENT = 20;
const CHEVRON_W = 20;
const ROW_V_PAD = 10;
const CONTENT_H = 32;
const ROW_HEIGHT = ROW_V_PAD * 2 + CONTENT_H;

const chevronCenterX = (level) =>
	CARD_H_PAD + ROW_PAD_L + CHEVRON_W / 2 + level * LEVEL_INDENT;

function CollapseView({ expanded, children }) {
	const heightAnim = useRef(new Animated.Value(expanded ? 9999 : 0)).current;
	const opacityAnim = useRef(new Animated.Value(expanded ? 1 : 1)).current;
	const naturalH = useRef(null);
	const prevExpanded = useRef(expanded);

	const onInnerLayout = useCallback(
		(e) => {
			const h = e.nativeEvent.layout.height;
			if (h === 0) return;

			if (naturalH.current === null) {
				naturalH.current = h;
				heightAnim.setValue(prevExpanded.current ? h : 0);
				opacityAnim.setValue(prevExpanded.current ? 1 : 1);
				return;
			}

			if (prevExpanded.current && h !== naturalH.current) {
				naturalH.current = h;
				heightAnim.setValue(h);
			} else {
				naturalH.current = h;
			}
		},
		[heightAnim, opacityAnim],
	);

	useEffect(() => {
		if (prevExpanded.current === expanded) return;
		prevExpanded.current = expanded;

		if (naturalH.current === null) {
			if (expanded) {
				heightAnim.setValue(9999);
				opacityAnim.setValue(1);
			}
			return;
		}

		Animated.parallel([
			Animated.timing(heightAnim, {
				toValue: expanded ? naturalH.current : 0,
				duration: 220,
				useNativeDriver: false,
			}),
			Animated.timing(opacityAnim, {
				toValue: expanded ? 1 : 1,
				duration: 200,
				useNativeDriver: false,
			}),
		]).start();
	}, [expanded, heightAnim, opacityAnim]);

	return (
		<Animated.View style={{ overflow: "hidden", height: heightAnim, opacity: opacityAnim }}>
			<View onLayout={onInnerLayout}>{children}</View>
		</Animated.View>
	);
}

function GroupHeading({ label, count, theme }) {
	return (
		<View style={styles.groupHeadingRow}>
			<View style={[styles.groupLine, { backgroundColor: theme.colors.divider1 }]} />
			<View style={styles.groupPill}>
				<Text style={styles.groupPillText}>
					{label.toUpperCase()}
					{typeof count === "number" ? ` · ${count}` : ""}
				</Text>
			</View>
			<View style={[styles.groupLine, { backgroundColor: theme.colors.divider1 }]} />
		</View>
	);
}

function RadioDot({ selected }) {
	return (
		<View style={[styles.radioOuter, selected && styles.radioOuterActive]}>
			{selected && <View style={styles.radioInner} />}
		</View>
	);
}

function BadgeAvatar({ text }) {
	return (
		<View style={styles.badge}>
			<Text style={styles.badgeText}>{text}</Text>
		</View>
	);
}

// ─── SwitchRow ────────────────────────────────────────────────────────────────
function SwitchRow({ sw, deviceNode, parentLevel, isSelected, onSelect, theme }) {
	const myLevel = parentLevel + 1;
	const parentLineX = chevronCenterX(parentLevel);
	const myChevronStart = chevronCenterX(myLevel) - CHEVRON_W / 2;
	const stubWidth = myChevronStart - parentLineX;
	const rowPadLeft = parentLineX;

	return (
		<TouchableOpacity
			{...elementProps("Filter_Button1")}
			activeOpacity={0.7}
			onPress={() => onSelect(sw, deviceNode)}
			style={[styles.treeRow, { paddingLeft: rowPadLeft }, isSelected && styles.rowHighlighted]}
		>
			<View
				style={[
					styles.connectorShort,
					{ width: stubWidth, backgroundColor: theme.colors.divider1 },
				]}
			/>
			<View style={styles.chevronPlaceholder} />
			<RadioDot selected={isSelected} />
			<View style={[styles.badge, styles.switchBadge]}>
				<Text style={styles.switchIcon}>⇄</Text>
			</View>
			<View style={styles.rowLabel}>
				<Text
					style={[
						[styles.rowName, { color: theme.colors.textPrimary }],
						isSelected && [styles.rowNameSelected, { color: theme.colors.primaryBrand }],
					]}
					numberOfLines={1}
				>
					{safeStr(sw.switch_name)}
				</Text>
				<Text style={[styles.rowType, { color: theme.colors.textSecondary }]}>Switch</Text>
			</View>
			<View style={[styles.countPill, isSelected && styles.countPillSelected]}>
				<Text style={[[styles.countText], isSelected && [styles.countTextSelected]]}>
					{safeStr(sw.switch_type) || "Switch"}
				</Text>
			</View>
		</TouchableOpacity>
	);
}

// ─── TreeNodeRow ──────────────────────────────────────────────────────────────
function TreeNodeRow({
	node,
	level,
	childrenNodes,
	childGroups,
	switchRows,
	isSelected,
	onToggleExpand,
	onSelect,
	isLoading,
	renderNode,
	theme,
}) {
	const hasSwitches = Array.isArray(switchRows) && switchRows.length > 0;
	const hasHierarchyChildren = Array.isArray(childGroups) && childGroups.length > 0;
	const hasChildren = node?.leaf === false || hasSwitches || hasHierarchyChildren;

	const lineX = chevronCenterX(level);
	const parentLineX = level > 0 ? chevronCenterX(level - 1) : 0;
	const myChevronStart = lineX - CHEVRON_W / 2;
	const stubWidth = level > 0 ? myChevronStart - parentLineX : 0;
	const rowPadLeft = level > 0 ? parentLineX : CARD_H_PAD + ROW_PAD_L;

	const isExpanded = Boolean(node.expanded) && hasChildren;

	return (
		<View style={styles.nodeWrapper}>
			{/* Vertical connector line */}
			{isExpanded && (
				<View
					style={[
						styles.verticalLine,
						{ left: lineX, top: ROW_HEIGHT, backgroundColor: theme.colors.divider1 },
					]}
				/>
			)}

			{/* ── Main row ── */}
			<TouchableOpacity
				{...elementProps("Filter_Button2")}
				activeOpacity={0.75}
				onPress={() => onSelect(node)}
				style={[styles.treeRow, { paddingLeft: rowPadLeft }, isSelected && styles.rowHighlighted]}
			>
				{level > 0 && (
					<View
						style={[
							styles.connectorShort,
							{ width: stubWidth, backgroundColor: theme.colors.divider1 },
						]}
					/>
				)}

				{hasChildren ? (
					<TouchableOpacity
						{...elementProps("Filter_Button3")}
						onPress={(e) => {
							e.stopPropagation?.();
							onToggleExpand();
						}}
						hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
						style={styles.chevronBtn}
					>
						<Text style={[styles.chevron, isExpanded && styles.chevronOpen]}>›</Text>
					</TouchableOpacity>
				) : (
					<View style={styles.chevronPlaceholder} />
				)}

				<RadioDot selected={isSelected} />
				<BadgeAvatar text={toBadgeText(node)} />

				<View style={styles.rowLabel}>
					<Text
						style={[
							[styles.rowName, { color: theme.colors.textPrimary }],
							isSelected && [styles.rowNameSelected, { color: theme.colors.primaryBrand }],
						]}
						numberOfLines={1}
					>
						{safeStr(node.name)}
					</Text>
					<Text style={[styles.rowType, { color: theme.colors.textSecondary }]}>
						{safeStr(node.type) || (node.isDevice ? "Device" : "")}
					</Text>
				</View>

				<View style={[styles.countPill, isSelected && styles.countPillSelected]}>
					<Text style={[styles.countText, isSelected && styles.countTextSelected]}>
						{safeGetCountLabel(node)}
					</Text>
				</View>
			</TouchableOpacity>

			{hasChildren && (
				<CollapseView expanded={isExpanded}>
					<View>
						{hasSwitches && (
							<View style={{ paddingTop: 4 }}>
								<GroupHeading label="Switches" count={switchRows.length} theme={theme} />
								{switchRows}
							</View>
						)}

						{hasHierarchyChildren
							? childGroups.map((group) => (
									<View key={group.key} style={{ paddingTop: 4 }}>
										<GroupHeading label={group.heading} count={group.count} theme={theme} />
										{group.children.map((child, i) => (
											<View key={child?.id || i}>{renderNode(child.id)}</View>
										))}
									</View>
							  ))
							: !node.isDevice &&
							  childrenNodes.length > 0 && (
									<View style={{ paddingTop: 4 }}>
										<GroupHeading label="Hierarchy" count={childrenNodes.length} theme={theme} />
										{childrenNodes.map((child, i) => (
											<View key={child?.id || i}>{renderNode(child.id)}</View>
										))}
									</View>
							  )}

						{isLoading && (
							<ActivityIndicator
								size="small"
								color={T.brand}
								style={{ marginVertical: 8, marginLeft: lineX + 16 }}
							/>
						)}

						{!isLoading && !hasSwitches && childrenNodes.length === 0 && !node.isDevice && (
							<Text style={[styles.emptyText, { marginLeft: lineX + 16 }]}>No items found.</Text>
						)}
					</View>
				</CollapseView>
			)}
		</View>
	);
}

// ─── FilterScreen ─────────────────────────────────────────────────────────────
export default function FilterScreen({
	route,
	navigation,
	// initialFilter = null,
	// onFilterSubmit = () => {},
	// onClose = () => {},
	// onResetFilter = null,
	// theme,
	// isTablet,
}) {
	const {
		roots,
		nodesById,
		childrenById,
		loadingTop,
		subLoadingId,
		restoring,
		selectedNode,
		selectedSwitch,
		breadcrumbParts,
		canApply,
		topHeading,
		error,
		toggleExpand,
		handleSelectNode,
		handleSelectSwitch,
		buildResult,
		resetSelection,
		fetchAllDescendants,
	} = useFilterTree({ initialFilter: route?.params?.initialFilter });
	const { theme } = useTheme();
	const isTablet = useSelector((state) => state.ui_state.isTablet);

	const textButton = theme?.colors?.textButton || "#ffffff";
	const [showResetConfirm, setShowResetConfirm] = useState(false);

	const renderNode = useCallback(
		(nodeId) => {
			const node = nodesById[nodeId];
			if (!node) return null;

			const childIds = childrenById[nodeId] || [];
			const childRenderers = childIds
				.map((childId) => {
					const childNode = nodesById[childId];
					if (!childNode) return null;
					return {
						id: childId,
						type: childNode.type,
						isDevice: Boolean(childNode.isDevice),
					};
				})
				.filter(Boolean);

			const hierarchyChildren = childRenderers.filter((c) => !c.isDevice);
			const deviceChildren = childRenderers.filter((c) => c.isDevice);

			const childGroups = [
				hierarchyChildren.length > 0 && {
					key: "sub-levels",
					heading: safeStr(hierarchyChildren[0]?.type) || "Levels",
					count: hierarchyChildren.length,
					children: hierarchyChildren,
				},
				deviceChildren.length > 0 && {
					key: "devices",
					heading: "Linked Devices",
					count: deviceChildren.length,
					children: deviceChildren,
				},
			].filter(Boolean);

			const switchRows =
				node.isDevice && Array.isArray(node.switches)
					? node.switches.map((sw) => {
							const key = `${nodeId}__${sw.switch_id}`;
							return (
								<SwitchRow
									key={key}
									sw={sw}
									deviceNode={node}
									parentLevel={node.level || 0}
									isSelected={selectedSwitch?.key === key}
									onSelect={handleSelectSwitch}
									theme={theme}
								/>
							);
					  })
					: [];

			return (
				<TreeNodeRow
					key={nodeId}
					node={node}
					level={node.level || 0}
					childrenNodes={childRenderers}
					childGroups={childGroups}
					switchRows={switchRows}
					isSelected={selectedNode?._id === nodeId}
					onToggleExpand={() => toggleExpand(nodeId)}
					onSelect={handleSelectNode}
					isLoading={subLoadingId === nodeId}
					renderNode={renderNode}
					theme={theme}
				/>
			);
		},
		[
			childrenById,
			handleSelectNode,
			handleSelectSwitch,
			nodesById,
			selectedNode,
			selectedSwitch,
			subLoadingId,
			toggleExpand,
		],
	);

	const handleApply = () => {
		const result = buildResult();
		if (!result) return;
		setStatisticsFilterData(result);
		navigation.goBack();
	};

	const swipeAnim = useRef(new Animated.Value(0)).current;
	useEffect(() => {
		Animated.timing(swipeAnim, {
			toValue: showResetConfirm ? -90 : 0,
			duration: 200,
			useNativeDriver: true,
		}).start();
	}, [showResetConfirm]);

	const breadcrumbStr = breadcrumbParts.join(" > ");
	const breadcrumbLast = breadcrumbParts[breadcrumbParts.length - 1] || "";
	const breadcrumbParents = breadcrumbParts.slice(0, -1).join(" > ");

	return (
		<View
			{...elementProps("Filter_Container")}
			style={[styles.screen, { backgroundColor: theme.colors.background }]}
		>
			{/* Header */}
			{/* <View style={styles.headerBar}>
				<TouchableOpacity
					{...elementProps("Filter_CloseButton")}
					onPress={onClose}
					hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
				>
					<BackIcon_SVG color={theme.colors.textPrimary} />
				</TouchableOpacity>
				<Text style={[styles.headerTitle, { color: theme.colors.textPrimary }]}>Filter</Text>
				<View />
			</View> */}
			<NetworkErrorScreen
				loading={loadingTop}
				error={error}
				theme={theme}
				onRetry={fetchAllDescendants}
			>
				<HeaderComponent
					onBackPress={() => navigation.goBack()}
					title={"Filter"}
					theme={theme}
					{...elementProps("Filter_CloseButton")}
				/>

				{/* Hint */}
				<View style={styles.hintRow}>
					<View style={[styles.hintPill, { backgroundColor: theme.colors.card1 }]}>
						<InfoIcon_SVG isTablet={isTablet} color={theme.colors.textSecondary} />

						<Text style={[styles.hintText, { color: theme.colors.textSecondary }]}>
							Choose devices to filter.
						</Text>
					</View>
				</View>

				{/* Card */}
				<View style={[styles.card, { backgroundColor: theme.colors.card1 }]}>
					<View style={styles.cardHeader}>
						<Text style={[styles.cardTitle, { color: theme.colors.textPrimary }]}>
							Hierarchy Tree
						</Text>
						{breadcrumbParts.length > 0 && (
							<Text style={styles.cardBreadcrumb}>
								{breadcrumbParents ? `${breadcrumbParents} > ` : ""}
								<Text style={styles.cardBreadcrumbBold}>{breadcrumbLast}</Text>
							</Text>
						)}
					</View>
					<View style={[styles.cardDivider, { backgroundColor: theme.colors.divider1 }]} />

					<ScrollView
						{...elementProps("Filter_ScrollView")}
						style={styles.treeScroll}
						contentContainerStyle={styles.treeScrollContent}
						showsVerticalScrollIndicator={false}
					>
						<GroupHeading label={topHeading.label} count={topHeading.count} theme={theme} />

						{loadingTop || restoring ? (
							<View style={styles.loadingRow}>
								<ActivityIndicator size="small" color={T.brand} />
								<Text style={styles.loadingText}>
									{restoring ? "Restoring selection…" : "Loading hierarchy…"}
								</Text>
							</View>
						) : (
							roots.map((rootId) => <View key={rootId}>{renderNode(rootId)}</View>)
						)}

						<View style={{ height: 120 }} />
					</ScrollView>
				</View>

				{/* Sticky bottom bar */}
				{canApply && (
					<View style={styles.bottomBar}>
						<View style={styles.bottomLeft}>
							{breadcrumbParts.length > 0 && (
								<>
									<Text style={styles.bottomSelectedLabel}>Selected</Text>
									<Text style={styles.bottomBreadcrumb}>{breadcrumbStr}</Text>
								</>
							)}
						</View>

						<View style={styles.bottomActions}>
							<View style={[styles.barWrapper, { borderRadius: 24 }]}>
								{/* Reset row revealed on swipe */}
								<View style={styles.resetRow}>
									<TouchableOpacity
										{...elementProps("Filter_Button4")}
										onPress={() => {
											resetSelection();
											setShowResetConfirm(false);
										}}
										style={styles.removeBtn}
									>
										<Text style={styles.removeBtnText}>Remove</Text>
									</TouchableOpacity>
								</View>

								{/* Animated sliding bar */}
								<Animated.View
									style={[
										styles.bar,
										{
											backgroundColor: "#FCF4E4", // ← matches Viewdevices, no white
											borderRadius: BORDER_RADIUS.md,
											transform: [{ translateX: swipeAnim }],
										},
									]}
								>
									{/* Labels on the left — mirrors Viewdevices barLabels */}
									<View style={styles.barLabels}>
										<Text numberOfLines={1} style={styles.selectionLabel}>
											{/* reuse your existing label or breadcrumb here */}
											{breadcrumbStr || "Filter Applied"}
										</Text>
									</View>

									{/* Apply button */}
									<TouchableOpacity
										{...elementProps("Filter_Button5")}
										onPress={() => {
											setShowResetConfirm(false);
											handleApply();
										}}
										style={[styles.nextBtn, { backgroundColor: theme?.colors?.primaryBrand }]}
										activeOpacity={0.8}
									>
										<Text style={[styles.nextBtnText, { color: textButton }]}>Apply</Text>
									</TouchableOpacity>

									{/* ✕ toggles swipe-reveal (same as Viewdevices) */}
									<TouchableOpacity
										{...elementProps("Filter_Button6")}
										onPress={() => setShowResetConfirm((prev) => !prev)}
										style={styles.closeBarBtn}
										hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
									>
										<Text style={styles.closeBarText}>✕</Text>
									</TouchableOpacity>
								</Animated.View>
							</View>
						</View>
					</View>
				)}
			</NetworkErrorScreen>
		</View>
	);
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
	screen: {
		flex: 1,
		backgroundColor: T.bg,
		// marginBottom: hpFromPx(10),
	},

	headerBar: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		paddingHorizontal: 20,
		paddingTop: Platform.OS === "ios" ? 56 : 20,
		paddingBottom: 12,
		// backgroundColor: T.bg,
	},
	backArrow: {
		fontSize: 28,
		color: T.text,
		lineHeight: 32,
		fontWeight: "300",
	},
	headerTitle: {
		fontSize: rfFromPx(28),
		fontFamily: FONT_FAMILY_BOLD,
		letterSpacing: 0.2,
	},

	hintRow: {
		alignItems: "center",
		marginBottom: 12,
		marginTop: 12,
	},
	hintPill: {
		flexDirection: "row",
		alignItems: "center",
		gap: 6,
		backgroundColor: "rgba(255,255,255,0.75)",
		borderRadius: 20,
		paddingHorizontal: 14,
		paddingVertical: 6,
	},
	hintIcon: { fontSize: 14, color: T.textSub },
	hintText: { fontSize: 13, color: T.textSub },

	card: {
		flex: 1,
		marginHorizontal: 12,
		backgroundColor: T.card,
		borderRadius: BORDER_RADIUS.md,
		overflow: "hidden",
		// shadowColor: "#F1EBE6",
		// shadowOffset: { width: 0, height: 2 },
		// shadowOpacity: 0.06,
		// shadowRadius: 12,
		// elevation: 4,
	},
	cardHeader: {
		paddingHorizontal: 20,
		paddingTop: 18,
		paddingBottom: 12,
	},
	cardTitle: {
		fontSize: 18,
		fontFamily: FONT_FAMILY_BOLD,
		color: T.text,
		marginBottom: 2,
	},
	cardBreadcrumb: {
		fontSize: 13,
		color: T.textSub,
	},
	cardBreadcrumbBold: {
		color: T.brand,
		fontWeight: "600",
	},
	cardDivider: {
		height: 1,
		// backgroundColor: T.divider,
		marginHorizontal: 16,
	},

	treeScroll: { flex: 1 },
	treeScrollContent: {
		paddingHorizontal: CARD_H_PAD,
		paddingTop: 12,
	},

	groupHeadingRow: {
		flexDirection: "row",
		alignItems: "center",
		marginVertical: 8,
		paddingHorizontal: 8,
	},
	groupLine: {
		flex: 1,
		height: 1,
		// backgroundColor: T.divider,
	},
	groupPill: {
		backgroundColor: T.brandLight,
		borderRadius: 20,
		paddingHorizontal: 12,
		paddingVertical: 4,
		marginHorizontal: 8,
	},
	groupPillText: {
		fontSize: 10,
		fontWeight: "700",
		color: T.brand,
		letterSpacing: 0.8,
	},

	nodeWrapper: {
		marginTop: 4,
		overflow: "visible",
	},

	treeRow: {
		flexDirection: "row",
		alignItems: "center",
		paddingVertical: ROW_V_PAD,
		paddingRight: 12,
		borderRadius: 40,
		position: "relative",
	},
	rowHighlighted: {
		backgroundColor: T.rowHighlight,
	},

	connectorShort: {
		height: 1,
		// backgroundColor: T.divider,
		flexShrink: 0,
	},

	verticalLine: {
		position: "absolute",
		bottom: 0,
		width: 1,
		// backgroundColor: T.divider,
		zIndex: 0,
	},

	chevronBtn: {
		width: CHEVRON_W,
		height: CHEVRON_W,
		alignItems: "center",
		justifyContent: "center",
		marginRight: 8,
	},
	chevron: {
		fontSize: 20,
		color: T.textSub,
		lineHeight: 22,
		fontWeight: "300",
	},
	chevronOpen: {
		transform: [{ rotate: "90deg" }],
	},
	chevronPlaceholder: {
		width: CHEVRON_W,
		marginRight: 8,
	},

	radioOuter: {
		width: 18,
		height: 18,
		borderRadius: 9,
		borderWidth: 1.5,
		borderColor: T.divider,
		alignItems: "center",
		justifyContent: "center",
		flexShrink: 0,
		marginRight: 8,
	},
	radioOuterActive: {
		borderColor: T.brand,
		backgroundColor: T.brand,
	},
	radioInner: {
		width: 8,
		height: 8,
		borderRadius: 4,
		backgroundColor: T.white,
	},

	badge: {
		width: 32,
		height: 32,
		borderRadius: 16,
		backgroundColor: T.brand,
		alignItems: "center",
		justifyContent: "center",
		flexShrink: 0,
		marginRight: 8,
	},
	badgeText: {
		fontSize: 11,
		fontWeight: "700",
		color: T.white,
		letterSpacing: 0.3,
	},
	switchBadge: {
		backgroundColor: T.brand,
	},
	switchIcon: {
		fontSize: 14,
		color: T.white,
	},

	rowLabel: {
		flex: 1,
		minWidth: 0,
	},
	rowName: {
		fontSize: 14,
		color: T.text,
		fontFamily: FONT_FAMILY_REGULAR,
	},
	rowNameSelected: {
		color: T.brand,
	},
	rowType: {
		fontSize: 11,
		color: T.textSub,
		marginTop: 1,
	},

	countPill: {
		backgroundColor: T.badgeBg,
		borderRadius: 20,
		paddingHorizontal: 10,
		paddingVertical: 4,
		flexShrink: 0,
	},
	countPillSelected: {
		backgroundColor: T.brand,
	},
	countText: {
		fontSize: 11,
		color: T.textSub,
		fontWeight: "500",
	},
	countTextSelected: {
		color: T.white,
		fontWeight: "600",
	},

	loadingRow: {
		flexDirection: "row",
		alignItems: "center",
		gap: 8,
		paddingVertical: 16,
		paddingHorizontal: 16,
	},
	loadingText: {
		fontSize: 13,
		color: T.textSub,
	},
	emptyText: {
		fontSize: 12,
		color: T.textSub,
		paddingVertical: 8,
	},

	bottomBar: {
		position: "absolute",
		bottom: 0,
		alignSelf: "center", // ✅ centers horizontally
		width: "90%",

		backgroundColor: "#FFF5E3",
		borderRadius: BORDER_RADIUS.lg,
		paddingHorizontal: 20,
		paddingTop: 2,
		paddingBottom: Platform.OS === "ios" ? 10 : 2,

		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",

		marginBottom: 10,

		// shadowColor: "#000",
		// shadowOffset: { width: 0, height: -4 },
		// shadowOpacity: 0.08,
		// shadowRadius: 16,
		// elevation: 12,
	},
	bottomLeft: {
		flex: 1,
		marginRight: 12,
	},
	bottomSelectedLabel: {
		fontSize: 14,
		color: "#4CAF50",
		fontWeight: "700",
		// textTransform: "uppercase",
		letterSpacing: 0.6,
	},
	bottomBreadcrumb: {
		fontSize: 12,
		color: T.textSub,
	},
	bottomActions: {
		flexDirection: "row",
		alignItems: "center",
		gap: 10,
	},
	applyBtn: {
		backgroundColor: T.brand,
		borderRadius: 30,
		paddingHorizontal: 24,
		paddingVertical: 12,
	},
	applyBtnText: {
		color: T.white,
		fontWeight: "700",
		fontSize: 14,
	},

	barWrapper: {
		// width: "100%",
		overflow: "hidden",
		position: "relative",
	},

	// ── Reset row (revealed on swipe) ─────────────────────────────────────
	resetRow: {
		position: "absolute",
		top: 0,
		bottom: 0,
		right: 0,
		left: 0,
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "flex-end",
		paddingRight: 12,
		backgroundColor: "rgba(254,202,202,0.8)", // rose-100/80
	},
	removeBtn: {
		paddingHorizontal: 12,
		paddingVertical: 4,
	},
	removeBtnText: {
		color: "#e11d48", // rose-600
		fontSize: 14,
		fontWeight: "600",
	},

	// ── Animated sliding bar ──────────────────────────────────────────────
	bar: {
		flexDirection: "row",
		alignItems: "center",
		paddingHorizontal: 16,
		paddingVertical: 10,
		gap: 8,
	},

	// ── Labels ────────────────────────────────────────────────────────────
	barLabels: {
		flex: 1,
		minWidth: 0,
	},
	selectionLabel: {
		fontSize: 13,
		fontWeight: "600",
		color: "#44403c", // stone-700
	},
	hierarchyLabel: {
		fontSize: 11,
		color: "#78716c", // stone-500
		marginTop: 1,
	},

	// ── Next button ───────────────────────────────────────────────────────
	nextBtn: {
		flexDirection: "row",
		alignItems: "center",
		gap: 4,
		borderRadius: 999,
		paddingHorizontal: 12,
		paddingVertical: 6,
		flexShrink: 0,
	},
	nextBtnText: {
		fontSize: 12,
		fontWeight: "600",
	},
	nextArrow: {
		fontSize: 13,
		fontWeight: "700",
	},

	// ── Close / toggle X button ───────────────────────────────────────────
	closeBarBtn: {
		width: 32,
		height: 32,
		borderRadius: BORDER_RADIUS.md,
		alignItems: "center",
		justifyContent: "center",
		flexShrink: 0,
	},
	closeBarText: {
		fontSize: 14,
		color: "#78716c",
	},

	// ── Modal backdrop ────────────────────────────────────────────────────
	backdrop: {
		...StyleSheet.absoluteFillObject,
		backgroundColor: "rgba(0,0,0,0.35)",
		zIndex: 40,
	},
	// closeBtn: {
	// 	width: 38,
	// 	height: 38,
	// 	borderRadius: 19,
	// 	backgroundColor: T.badgeBg,
	// 	alignItems: "center",
	// 	justifyContent: "center",
	// },
	// closeBtnText: {
	// 	fontSize: 14,
	// 	color: T.textSub,
	// 	fontWeight: "600",
	// },
	// removeBtn: {
	// 	fontSize: 13,
	// 	color: T.red,
	// 	fontWeight: "600",
	// },
});
