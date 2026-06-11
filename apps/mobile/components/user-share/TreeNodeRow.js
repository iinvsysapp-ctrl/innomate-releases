import React, { useMemo } from "react";
import { PixelRatio, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { useTheme } from "@innomate/theme";
import { ArrowIcon, toBadge, elementProps } from "@packages/shared";

const BASE = -15;
const DASH_W = 20;
const GAP = 8;
const CHEVRON_HALF = 9;
const INDENT = DASH_W + GAP + CHEVRON_HALF;
const ROW_MID = 34;
const STROKE_2 = PixelRatio.roundToNearestPixel(1.4);

function NodeCheckbox({ checked, indeterminate, onChange, primaryBrand }) {
	const filled = checked || indeterminate;

	return (
		<TouchableOpacity
			{...elementProps("TreeNodeRow_Button1")}
			onPress={() => onChange(!checked)}
			activeOpacity={0.7}
			style={[
				styles.checkbox,
				{
					backgroundColor: filled ? primaryBrand : "transparent",
					borderColor: filled ? primaryBrand : "#d6d3d1",
				},
			]}
			hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
		>
			{checked && !indeterminate && (
				<View {...elementProps("TreeNodeRow_Container")} style={styles.checkmarkWrap}>
					<View style={[styles.checkmarkShort, { backgroundColor: "#fff" }]} />
					<View style={[styles.checkmarkLong, { backgroundColor: "#fff" }]} />
				</View>
			)}
			{indeterminate && <View style={[styles.dashLine, { backgroundColor: "#fff" }]} />}
		</TouchableOpacity>
	);
}

export default function TreeNodeRow({
	node,
	level,
	childrenNodes,
	selectionState,
	onToggleExpand,
	onToggleCheck,
	isLoading,
	childHeading,
	childCount,
	childGroups,
}) {
	const { theme } = useTheme();

	const primaryBrand = theme?.colors?.primaryBrand || "#c9a35f";
	const textPrimary = theme?.colors?.textPrimary || "#23262A";
	const textSecondary = theme?.colors?.textSecondary || "#78716c";
	const textColor = theme?.colors?.textPrimary || "#1c1917";

	const hasChildren = node?.leaf === false;
	const isSelectedRow = Boolean(selectionState?.checked);
	const selectedBgWidth = node?.isDevice ? "95%" : "98%";

	const rowMarginLeft = useMemo(() => level * INDENT + BASE, [level]);
	const connectorLeft = useMemo(
		() => PixelRatio.roundToNearestPixel((level + 1) * INDENT + BASE),
		[level],
	);

	return (
		<View style={styles.wrapper}>
			{node.expanded && hasChildren && (
				<View
					style={[
						styles.connectorLine,
						{ left: connectorLeft, top: ROW_MID + 20, backgroundColor: theme.colors.divider1 },
					]}
				/>
			)}

			<View style={[styles.row, { marginLeft: rowMarginLeft }]}>
				{isSelectedRow && <View style={[styles.selectedBg, { width: selectedBgWidth }]} />}

				<View style={styles.rowLeft}>
					{level > 0 ? (
						<View style={[styles.dashLine2, { backgroundColor: theme.colors.divider1 }]} />
					) : (
						<View style={styles.dashSpacer} />
					)}

					{hasChildren ? (
						<TouchableOpacity
							{...elementProps("TreeNodeRow_ToggleExpand_Button")}
							onPress={onToggleExpand}
							style={styles.chevronBtn}
							hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
						>
							<ArrowIcon direction={node.expanded ? "down" : "right"} color={textSecondary} />
						</TouchableOpacity>
					) : (
						<View style={styles.chevronSpacer} />
					)}

					<NodeCheckbox
						checked={selectionState.checked}
						indeterminate={selectionState.indeterminate}
						onChange={onToggleCheck}
						primaryBrand={primaryBrand}
					/>

					<View
						style={[
							styles.avatarBadge,
							{
								backgroundColor: isSelectedRow ? theme.colors.primaryBrand : theme.colors.primaryHover,
							},
						]}
					>
						<Text
							style={[
								styles.avatarText,
								{ color: isSelectedRow ? theme.colors.textButton : textColor },
							]}
						>
							{toBadge(node)}
						</Text>
					</View>

					<View style={styles.nodeTextWrap}>
						<Text
							numberOfLines={1}
							style={[styles.nodeName, { color: isSelectedRow ? "#000" : textColor }]}
						>
							{node.name}
						</Text>
						<Text numberOfLines={1} style={[styles.nodeType, { color: textSecondary }]}>
							{node.type}
						</Text>
					</View>
				</View>
			</View>

			{Boolean(node.expanded) && (
				<Animated.View
					entering={FadeIn.duration(140)}
					exiting={FadeOut.duration(100)}
					style={styles.expandedBlock}
				>
					{Array.isArray(childGroups) && childGroups.length > 0 ? (
						childGroups.map((group) => (
							<View key={group.key} style={styles.groupSection}>
								<GroupHeading
									connectorLeft={connectorLeft}
									heading={group.heading || "Hierarchy"}
									count={group.count}
									primaryBrand={primaryBrand}
									theme={theme}
								/>

								<View style={styles.groupChildren}>
									{(group.children || []).map((child, i) => (
										<View key={child?.id || i}>{child.render()}</View>
									))}
								</View>
							</View>
						))
					) : (
						<>
							<GroupHeading
								connectorLeft={connectorLeft}
								heading={childHeading || "Hierarchy"}
								count={childCount}
								primaryBrand={primaryBrand}
								theme={theme}
							/>
							<View style={styles.groupChildren}>
								{childrenNodes.map((child, i) => (
									<View key={child?.id || i}>{child.render()}</View>
								))}
							</View>
						</>
					)}

					{isLoading && (
						<Text style={[styles.statusText, { paddingLeft: connectorLeft + 8 }]}>Loading…</Text>
					)}

					{!isLoading && childrenNodes.length === 0 && (
						<Text style={[styles.statusText, { paddingLeft: connectorLeft + 8 }]}>
							No devices found.
						</Text>
					)}
				</Animated.View>
			)}
		</View>
	);
}

function GroupHeading({ connectorLeft, heading, count, primaryBrand, theme }) {
	return (
		<View style={[styles.groupHeadingRow, { paddingLeft: connectorLeft }]}>
			<View style={[styles.headingLineShort, { backgroundColor: theme.colors.divider1 }]} />

			<View style={[styles.headingBadge, { backgroundColor: "#FFF5E3" }]}>
				<Text style={[styles.headingBadgeText, { color: primaryBrand }]}>{heading}</Text>
				<View style={styles.dotContainer}>
					<View style={[styles.dotCircle, { backgroundColor: theme.colors.primaryBrand }]} />
				</View>
				<Text style={[styles.headingBadgeText, { color: primaryBrand }]}>
					{typeof count === "number" ? count : ""}
				</Text>
			</View>
			<View style={[styles.headingLineFull, { backgroundColor: theme.colors.divider1 }]} />
		</View>
	);
}

const styles = StyleSheet.create({
	wrapper: {
		borderRadius: 12,
		position: "relative",
		overflow: "visible",
	},
	connectorLine: {
		position: "absolute",
		width: STROKE_2,
		bottom: 0,

		zIndex: 10,
	},
	row: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		paddingRight: 12,
		paddingVertical: 10,
		borderRadius: 16,
		position: "relative",
		overflow: "hidden",
	},
	selectedBg: {
		position: "absolute",
		top: 0,
		right: 0,
		bottom: 0,
		width: "95%",
		borderRadius: 999,
		backgroundColor: "#F8F6F2",
		zIndex: 0,
	},
	rowLeft: {
		flexDirection: "row",
		alignItems: "center",
		flex: 1,
		minWidth: 0,
		gap: 6,
		zIndex: 20,
	},
	dashLine2: {
		width: DASH_W,
		height: STROKE_2,

		flexShrink: 0,
	},
	dashSpacer: {
		width: DASH_W,
		flexShrink: 0,
	},
	chevronBtn: {
		width: 22,
		height: 22,
		borderRadius: 11,
		alignItems: "center",
		justifyContent: "center",
		flexShrink: 0,
	},
	chevronSpacer: {
		width: 18,
		flexShrink: 0,
	},
	checkbox: {
		width: 16,
		height: 16,
		borderRadius: 4,
		borderWidth: 1.5,
		alignItems: "center",
		justifyContent: "center",
		flexShrink: 0,
	},
	checkmarkWrap: {
		width: 10,
		height: 8,
		position: "relative",
	},
	checkmarkShort: {
		position: "absolute",
		width: 3.5,
		height: 1.8,
		borderRadius: 1,
		bottom: 1,
		left: 0,
		transform: [{ rotate: "45deg" }],
	},
	checkmarkLong: {
		position: "absolute",
		width: 6.5,
		height: 1.8,
		borderRadius: 1,
		bottom: 2.5,
		left: 2,
		transform: [{ rotate: "-50deg" }],
	},
	dashLine: {
		width: 8,
		height: 1.8,
		borderRadius: 1,
	},
	avatarBadge: {
		width: 28,
		height: 28,
		borderRadius: 14,
		alignItems: "center",
		justifyContent: "center",
		flexShrink: 0,
		zIndex: 20,
	},
	avatarText: {
		fontSize: 10,
		fontWeight: "600",
	},
	nodeTextWrap: {
		flex: 1,
		minWidth: 0,
		zIndex: 20,
	},
	nodeName: {
		fontSize: 13,
		fontWeight: "500",
	},
	nodeType: {
		fontSize: 11,
		color: "#78716c",
		marginTop: 1,
	},
	groupSection: {
		paddingTop: 4,
		paddingBottom: 4,
		position: "relative",
	},
	groupChildren: {
		paddingBottom: 4,
	},
	groupHeadingRow: {
		flexDirection: "row",
		alignItems: "center",
		gap: 8,
		marginVertical: 4,
	},
	headingLineShort: {
		height: STROKE_2,
		width: 100,
		flexShrink: 0,
		backgroundColor: "#e7e5e4",
	},
	headingBadge: {
		flexDirection: "row",
		alignItems: "center",
		paddingHorizontal: 10,
		paddingVertical: 3,
		borderRadius: 999,
		flexShrink: 0,
	},
	headingBadgeText: {
		fontSize: 10,
		fontWeight: "600",
		textTransform: "uppercase",
		letterSpacing: 0.6,
	},
	headingLineFull: {
		flex: 1,
		height: STROKE_2,
		backgroundColor: "#e7e5e4",
	},
	expandedBlock: {
		width: "100%",
	},
	statusText: {
		paddingVertical: 8,
		fontSize: 12,
		color: "#78716c",
	},
	dotCircle: {
		width: 3,
		height: 3,
		borderRadius: 2,
	},
	dotContainer: {
		width: 14,
		alignItems: "center",
		justifyContent: "center",
	},
});
