// components/dashBoard/CostSavings/steps/HierarchyPickerForLevel.jsx

import React, { useCallback, useEffect, useState } from "react";
import {
	View,
	Text,
	TouchableOpacity,
	StyleSheet,
	ScrollView,
	ActivityIndicator,
} from "react-native";
import Svg, { Polyline, Rect } from "react-native-svg";
import { useHierarchy } from "@packages/shared";
import { hpFromPx, rfFromPx, wpFromPx } from "../../../config/responsiveConvert";
import { BORDER_RADIUS } from "@packages/shared/theme/base/spacing";

// ─── Small SVG icons ──────────────────────────────────────────────────────────
const ChevronDown = ({ color, size = 12 }) => (
	<Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
		<Polyline
			points="6 9 12 15 18 9"
			stroke={color}
			strokeWidth="2.5"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</Svg>
);
const ChevronRight = ({ color, size = 12 }) => (
	<Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
		<Polyline
			points="9 18 15 12 9 6"
			stroke={color}
			strokeWidth="2.5"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</Svg>
);
const GridIcon = ({ color, size = 16 }) => (
	<Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
		<Rect
			x="3"
			y="3"
			width="7"
			height="7"
			stroke={color}
			strokeWidth="2"
			strokeLinecap="round"
		/>
		<Rect
			x="14"
			y="3"
			width="7"
			height="7"
			stroke={color}
			strokeWidth="2"
			strokeLinecap="round"
		/>
		<Rect
			x="3"
			y="14"
			width="7"
			height="7"
			stroke={color}
			strokeWidth="2"
			strokeLinecap="round"
		/>
		<Rect
			x="14"
			y="14"
			width="7"
			height="7"
			stroke={color}
			strokeWidth="2"
			strokeLinecap="round"
		/>
	</Svg>
);

// ─── A single node row (recursive) ────────────────────────────────────────────

const NodeRow = ({
	node,
	depth,
	nodeMap,
	childMap,
	selectedId,
	onSelect,
	onToggle,
	disabled,
	theme,
	selectableType,
}) => {
	const hasChildren = (node.children_count ?? 0) > 0;
	const isSelected = !disabled && selectedId === node._id;
	const isSelectable = !selectableType || node.type === selectableType;
	const isExpanded = node.expanded === true;
	const children = childMap[node._id] ?? [];
	const initials = (node.name ?? "?")
		.split(" ")
		.map((w) => w[0])
		.join("")
		.slice(0, 2)
		.toUpperCase();

	// Avatar colour — matches web: primaryBrand when selected or expanded, primaryActive otherwise
	const avatarBg =
		isSelected || isExpanded
			? theme.colors.primaryBrand
			: theme.colors.primaryActive ?? "rgba(201,163,95,0.2)";
	const avatarColor = isSelected || isExpanded ? "#fff" : theme.colors.textSecondary;

	return (
		<View>
			{/* Pill row — no border, transparent bg unless selected */}
			<TouchableOpacity
				onPress={() => !disabled && isSelectable && onSelect(node)}
				disabled={disabled}
				activeOpacity={0.7}
				style={[
					styles.row,
					{
						backgroundColor: isSelected
							? theme.colors.primaryActive ?? "rgba(201,163,95,0.18)"
							: "transparent",
						opacity: disabled ? 0.45 : isSelectable ? 1 : 0.55,
					},
				]}
			>
				{/* Expand arrow — matches web's small ArrowIcon */}
				<TouchableOpacity
					onPress={
						hasChildren
							? (e) => {
									onToggle(node._id);
							  }
							: undefined
					}
					hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
					style={[styles.chevBtn, { opacity: hasChildren ? 1 : 0 }]}
					activeOpacity={0.6}
				>
					{node.loading ? (
						<ActivityIndicator size="small" color={theme.colors.primaryBrand} />
					) : isExpanded ? (
						<ChevronDown color={theme.colors.textSecondary} size={10} />
					) : (
						<ChevronRight color={theme.colors.textSecondary} size={10} />
					)}
				</TouchableOpacity>

				{/* Round avatar circle — matches web's rounded-full */}
				<View style={[styles.avatar, { backgroundColor: avatarBg }]}>
					<Text style={[styles.avatarText, { color: avatarColor }]}>{initials}</Text>
				</View>

				{/* Name + type */}
				<View style={{ flex: 1, minWidth: 0 }}>
					<Text
						style={[
							styles.nodeName,
							{
								color: isSelected ? theme.colors.primaryBrand : theme.colors.text,
							},
						]}
						numberOfLines={1}
					>
						{node.name}
					</Text>
					{!!node.type && (
						<Text style={[styles.nodeType, { color: theme.colors.textSecondary }]}>{node.type}</Text>
					)}
				</View>
			</TouchableOpacity>

			{/* Children — indented with vertical connector line, matching web's ml-5 + hz-children */}
			{isExpanded && children.length > 0 && (
				<View style={styles.childrenWrap}>
					{/* Vertical connector line */}
					<View style={[styles.connectorLine, { backgroundColor: theme.colors.divider1 }]} />
					<View style={{ flex: 1 }}>
						{children.map((childId) => {
							const childNode = nodeMap.get(childId);
							if (!childNode) return null;
							return (
								<NodeRow
									key={childId}
									node={childNode}
									depth={depth + 1}
									nodeMap={nodeMap}
									childMap={childMap}
									selectedId={selectedId}
									onSelect={onSelect}
									onToggle={onToggle}
									disabled={disabled}
									theme={theme}
									selectableType={selectableType}
								/>
							);
						})}
					</View>
				</View>
			)}
		</View>
	);
};

// ─── Main ─────────────────────────────────────────────────────────────────────

export default function HierarchyPickerForLevel({
	theme,
	targetLevel,
	selected,
	onSelect,
	onChangeLevel,
}) {
	const { hierarchy, getDescendantHierarchy } = useHierarchy();
	const [nodeMap, setNodeMap] = useState(new Map());
	const [childMap, setChildMap] = useState({});
	const [rootIds, setRootIds] = useState([]);
	const [loading, setLoading] = useState(true);

	const isAllSelected = selected?.applyToAll === true;

	// ── Seed from hierarchy ──────────────────────────────────────────────────
	useEffect(() => {
		const nodes = (hierarchy ?? [])
			.filter((n) => n && typeof n === "object" && (n._id || n.id))
			.map((n) => ({ ...n, id: n._id ?? n.id }));

		if (!nodes.length) {
			getDescendantHierarchy(null).finally(() => setLoading(false));
			return;
		}

		setNodeMap((prev) => {
			const next = new Map(prev);
			nodes.forEach((n) => {
				const existing = next.get(n._id);
				next.set(n._id, {
					expanded: existing?.expanded ?? false,
					loading: existing?.loading ?? false,
					childrenLoaded: existing?.childrenLoaded ?? false,
					...n,
					children_count: Math.max(existing?.children_count ?? 0, n.children_count ?? 0),
					has_children: existing?.has_children || n.has_children || n.children_count > 0,
				});
			});
			return next;
		});

		const roots = nodes.filter((n) => !n.parent_id);
		setRootIds(roots.map((n) => n._id));
		setLoading(false);
	}, [hierarchy]);

	const updateNode = useCallback((id, patch) => {
		setNodeMap((prev) => {
			const next = new Map(prev);
			next.set(id, { ...prev.get(id), ...patch });
			return next;
		});
	}, []);

	const handleToggle = useCallback(
		async (id) => {
			const node = nodeMap.get(id);
			if (!node) return;
			if (node.expanded) {
				updateNode(id, { expanded: false });
				return;
			}
			const hasChildren = (node.children_count ?? 0) > 0;
			if (!hasChildren) {
				updateNode(id, { expanded: true });
				return;
			}
			updateNode(id, { expanded: true, loading: true });
			try {
				if (!node.childrenLoaded) {
					const res = await getDescendantHierarchy(id);
					const all = Array.isArray(res?.data?.data)
						? res.data.data
						: Array.isArray(res?.data)
						? res.data
						: [];
					const children = all.filter((n) => n.parent_id === id);
					setNodeMap((prev) => {
						const next = new Map(prev);
						children.forEach((n) => {
							const existing = next.get(n._id);
							next.set(n._id, {
								expanded: false,
								loading: false,
								...n,
								childrenLoaded: existing?.childrenLoaded ?? false,
								children_count: existing?.children_count ?? n.children_count ?? 0,
							});
						});
						const cur = next.get(id);
						next.set(id, {
							...cur,
							loading: false,
							childrenLoaded: true,
							expanded: true,
							children_count: children.length,
							has_children: children.length > 0,
						});
						return next;
					});
					setChildMap((prev) => ({ ...prev, [id]: children.map((c) => c._id) }));
				}
			} catch {
				updateNode(id, { expanded: false, loading: false });
			} finally {
				updateNode(id, { loading: false });
			}
		},
		[nodeMap, updateNode, getDescendantHierarchy],
	);

	const handleSelect = useCallback(
		(node) => {
			const id = node._id ?? node.id;
			const path = [];
			let cur = node;
			while (cur) {
				path.unshift(cur.name);
				cur = cur.parent_id ? nodeMap.get(cur.parent_id) : null;
			}
			onSelect({
				id,
				name: node.name,
				type: node.type,
				path: path.join(" / "),
			});
		},
		[nodeMap, onSelect],
	);

	const handleSelectAll = () => {
		if (isAllSelected) {
			onSelect(null);
			return;
		}
		onSelect({
			id: "__ALL__",
			name: `All ${targetLevel?.value}s`,
			type: targetLevel?.value,
			path: `All ${targetLevel?.value}s`,
			applyToAll: true,
			levelIndex: targetLevel?.index,
			levelRootId: rootIds[0] ?? null,
		});
	};

	if (loading) {
		return (
			<View style={{ gap: hpFromPx(6), paddingVertical: hpFromPx(8) }}>
				{[1, 2, 3].map((i) => (
					<View key={i} style={[styles.skeleton, { backgroundColor: theme.colors.card2 }]} />
				))}
			</View>
		);
	}

	return (
		<View>
			{/* Info banner */}
			<View
				style={[
					styles.infoBox,
					{
						borderColor: "rgba(201,146,42,0.2)",
						backgroundColor: "rgba(201,146,42,0.08)",
					},
				]}
			>
				<Text style={[styles.infoIcon, { color: theme.colors.primaryBrand }]}>i</Text>
				<Text style={[styles.infoText, { color: theme.colors.textPrimary }]}>
					Pick one <Text style={{ fontWeight: "700" }}>{targetLevel?.value}</Text>, or apply to all
					of them.
				</Text>
				{onChangeLevel && (
					<TouchableOpacity onPress={onChangeLevel} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
						<Text
							style={{
								fontSize: rfFromPx(11),
								flexShrink: 0,
								color: theme.colors.primaryBrand,
								fontWeight: "700",
								textDecorationLine: "underline",
							}}
						>
							Change level
						</Text>
					</TouchableOpacity>
				)}
			</View>

			{/* Apply to all card */}
			<TouchableOpacity
				onPress={handleSelectAll}
				activeOpacity={0.85}
				style={[
					styles.applyAll,
					{
						backgroundColor: isAllSelected ? "rgba(201,146,42,0.06)" : theme.colors.card1,
						borderColor: isAllSelected ? theme.colors.primaryBrand : theme.colors.divider1,
						borderWidth: isAllSelected ? 1.5 : 1,
					},
				]}
			>
				<View
					style={[
						styles.applyAllIcon,
						{
							backgroundColor: isAllSelected ? "rgba(201,146,42,0.18)" : theme.colors.card2,
						},
					]}
				>
					<GridIcon
						color={isAllSelected ? theme.colors.primaryBrand : theme.colors.textSecondary}
						size={16}
					/>
				</View>
				<View style={{ flex: 1 }}>
					<Text style={[styles.applyAllTitle, { color: theme.colors.textPrimary }]}>
						Apply to all {targetLevel?.value}s
					</Text>
					<Text style={[styles.applyAllSub, { color: theme.colors.textSecondary }]}>
						Same tariff across every {targetLevel?.value?.toLowerCase()} in your hierarchy
					</Text>
				</View>
				{isAllSelected && (
					<View style={[styles.checkBadge, { backgroundColor: theme.colors.primaryBrand }]}>
						<Text style={{ color: "#fff", fontSize: rfFromPx(10), fontWeight: "700" }}>✓</Text>
					</View>
				)}
			</TouchableOpacity>

			{/* Divider */}
			<View style={styles.divider}>
				<View style={[styles.dividerLine, { backgroundColor: theme.colors.divider1 }]} />
				<Text style={[styles.dividerText, { color: theme.colors.textSecondary }]}>
					OR PICK A SPECIFIC ONE
				</Text>
				<View style={[styles.dividerLine, { backgroundColor: theme.colors.divider1 }]} />
			</View>

			{/* Tree */}
			<ScrollView
				style={{ maxHeight: hpFromPx(280) }}
				nestedScrollEnabled
				showsVerticalScrollIndicator={false}
			>
				<View style={{ gap: hpFromPx(6) }}>
					{rootIds.map((id) => {
						const node = nodeMap.get(id);
						if (!node) return null;
						return (
							<NodeRow
								key={id}
								node={node}
								depth={0}
								nodeMap={nodeMap}
								childMap={childMap}
								selectedId={selected?.id}
								onSelect={handleSelect}
								onToggle={handleToggle}
								disabled={isAllSelected}
								theme={theme}
								selectableType={targetLevel?.value}
							/>
						);
					})}
				</View>
			</ScrollView>
		</View>
	);
}

const styles = StyleSheet.create({
	skeleton: {
		height: hpFromPx(56),
		borderRadius: wpFromPx(12),
		opacity: 0.6,
	},

	infoBox: {
		flexDirection: "row",
		alignItems: "center",
		gap: wpFromPx(8),
		padding: wpFromPx(10),
		borderWidth: 1,
		borderRadius: BORDER_RADIUS.md,
		marginBottom: hpFromPx(10),
	},
	infoIcon: {
		fontSize: rfFromPx(12),
		fontWeight: "700",
	},
	infoText: {
		fontSize: rfFromPx(11),
		flex: 1,
		lineHeight: rfFromPx(16),
	},

	applyAll: {
		flexDirection: "row",
		alignItems: "center",
		gap: wpFromPx(10),
		padding: wpFromPx(12),
		borderRadius: wpFromPx(11),
		marginBottom: hpFromPx(10),
	},
	applyAllIcon: {
		width: wpFromPx(34),
		height: wpFromPx(34),
		borderRadius: wpFromPx(9),
		alignItems: "center",
		justifyContent: "center",
	},
	applyAllTitle: {
		fontSize: rfFromPx(13),
		fontWeight: "600",
	},
	applyAllSub: {
		fontSize: rfFromPx(10.5),
		marginTop: hpFromPx(1),
	},
	checkBadge: {
		width: wpFromPx(18),
		height: wpFromPx(18),
		borderRadius: wpFromPx(9),
		alignItems: "center",
		justifyContent: "center",
	},

	divider: {
		flexDirection: "row",
		alignItems: "center",
		gap: wpFromPx(8),
		marginVertical: hpFromPx(10),
	},
	dividerLine: {
		flex: 1,
		height: 1,
	},
	dividerText: {
		fontSize: rfFromPx(10),
		fontWeight: "600",
		letterSpacing: 0.6,
	},

	// Pill row — matches web's rounded-[36px] pill
	row: {
		flexDirection: "row",
		alignItems: "center",
		paddingVertical: hpFromPx(8),
		paddingHorizontal: wpFromPx(8),
		borderRadius: wpFromPx(36),
		gap: wpFromPx(6),
		marginBottom: hpFromPx(2),
	},
	chevBtn: {
		width: wpFromPx(18),
		height: wpFromPx(18),
		alignItems: "center",
		justifyContent: "center",
		flexShrink: 0,
	},
	// Round avatar — matches web's rounded-full
	avatar: {
		width: wpFromPx(32),
		height: wpFromPx(32),
		borderRadius: wpFromPx(16), // perfect circle
		alignItems: "center",
		justifyContent: "center",
		flexShrink: 0,
	},
	avatarText: {
		fontSize: rfFromPx(10),
		fontWeight: "700",
	},
	nodeName: {
		fontSize: rfFromPx(13),
		fontWeight: "600",
	},
	nodeType: {
		fontSize: rfFromPx(10),
		marginTop: hpFromPx(1),
	},
	// Children container with vertical connector line
	childrenWrap: {
		flexDirection: "row",
		marginLeft: wpFromPx(20),
	},
	connectorLine: {
		width: 1,
		marginRight: wpFromPx(8),
		marginVertical: hpFromPx(4),
		marginBottom: hpFromPx(16),
		borderRadius: 1,
	},
});
