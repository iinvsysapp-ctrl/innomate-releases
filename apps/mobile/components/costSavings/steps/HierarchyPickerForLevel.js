// components/dashBoard/CostSavings/steps/HierarchyPickerForLevel.jsx

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
	View,
	Text,
	TouchableOpacity,
	StyleSheet,
	ScrollView,
	ActivityIndicator,
} from "react-native";
import { useHierarchy } from "@packages/shared";
import { hpFromPx, rfFromPx, wpFromPx } from "../../../config/responsiveConvert";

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
}) => {
	const hasChildren = (node.children_count ?? 0) > 0;
	const isSelected = !disabled && selectedId === node._id;
	const children = childMap[node._id] ?? [];

	return (
		<View>
			<TouchableOpacity
				onPress={() => !disabled && onSelect(node)}
				disabled={disabled}
				activeOpacity={0.7}
				style={[
					styles.row,
					{
						paddingLeft: wpFromPx(8 + depth * 18),
						backgroundColor: isSelected ? "rgba(201,146,42,0.08)" : theme.colors.card1,
						borderColor: isSelected ? theme.colors.primaryBrand : theme.colors.divider1,
						borderWidth: isSelected ? 1.5 : 1,
						opacity: disabled ? 0.5 : 1,
					},
				]}
			>
				{/* Expand/collapse chevron */}
				{hasChildren ? (
					<TouchableOpacity
						onPress={() => onToggle(node._id)}
						hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
						style={styles.chevBtn}
					>
						{node.loading ? (
							<ActivityIndicator size="small" color={theme.colors.textSecondary} />
						) : (
							<Text style={{ color: theme.colors.textSecondary, fontSize: rfFromPx(11) }}>
								{node.expanded ? "▼" : "▶"}
							</Text>
						)}
					</TouchableOpacity>
				) : (
					<View style={styles.chevBtn} />
				)}

				<View style={{ flex: 1 }}>
					<Text style={[styles.nodeName, { color: theme.colors.textPrimary }]} numberOfLines={1}>
						{node.name}
					</Text>
					{!!node.type && (
						<Text style={[styles.nodeType, { color: theme.colors.textSecondary }]}>{node.type}</Text>
					)}
				</View>

				{isSelected && (
					<View style={[styles.checkBadge, { backgroundColor: theme.colors.primaryBrand }]}>
						<Text style={{ color: "#fff", fontSize: rfFromPx(10), fontWeight: "700" }}>✓</Text>
					</View>
				)}
			</TouchableOpacity>

			{/* Children */}
			{node.expanded &&
				children.map((childId) => {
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
						/>
					);
				})}
		</View>
	);
};

// ─── Main ─────────────────────────────────────────────────────────────────────

export default function HierarchyPickerForLevel({ theme, targetLevel, selected, onSelect }) {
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
					<View key={i} style={[styles.skeleton, { backgroundColor: theme.colors.cardPassive }]} />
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
							backgroundColor: isAllSelected ? "rgba(201,146,42,0.18)" : theme.colors.cardPassive,
						},
					]}
				>
					<Text
						style={{
							color: isAllSelected ? theme.colors.primaryBrand : theme.colors.textSecondary,
							fontSize: rfFromPx(14),
						}}
					>
						▦
					</Text>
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
		borderRadius: wpFromPx(9),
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

	row: {
		flexDirection: "row",
		alignItems: "center",
		paddingVertical: hpFromPx(10),
		paddingRight: wpFromPx(10),
		borderRadius: wpFromPx(10),
		gap: wpFromPx(6),
	},
	chevBtn: {
		width: wpFromPx(24),
		height: wpFromPx(24),
		alignItems: "center",
		justifyContent: "center",
	},
	nodeName: {
		fontSize: rfFromPx(13),
		fontWeight: "600",
	},
	nodeType: {
		fontSize: rfFromPx(10),
		marginTop: hpFromPx(1),
	},
});
