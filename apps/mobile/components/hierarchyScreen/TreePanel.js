import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import DetailSkeleton from "../skeleton/hierarchyModule/DetailContentSkeleton";
import NoHierarchyComponent from "./NoHierarchyComponent";
import SectionLabel from "./SectionLabel";
import TreeNode from "./TreeNode";

// ── TreePanel ──────────
const TreePanel = ({
	theme,
	rootLoading,
	rootIds,
	firstLevelLabel,
	levelHierarchy,
	nodeMap,
	childMap,
	ancestorIds,
	selectedId,
	handleSelect,
	handleToggle,
	openAddPopup,
}) => (
	<View style={[styles.panel, { backgroundColor: theme.colors.card }]}>
		<View style={[styles.panelHeader, { borderBottomColor: theme.colors.divider }]}>
			<Text style={[styles.panelTitle, { color: theme.colors.text }]}>Hierarchy Tree</Text>
			{rootIds.length > 0 && (
				<TouchableOpacity
					onPress={() => openAddPopup(null, null)}
					style={[styles.addRootBtn, { backgroundColor: theme.colors.primaryLight }]}
				>
					<Text style={[styles.addRootText, { color: theme.colors.primary }]}>
						＋ Add {firstLevelLabel}
					</Text>
				</TouchableOpacity>
			)}
		</View>

		<ScrollView style={styles.treeScroll} contentContainerStyle={{ padding: 12 }}>
			{rootLoading ? (
				<DetailSkeleton />
			) : rootIds.length === 0 ? (
				<NoHierarchyComponent
					onAddHierarchy={() => openAddPopup(null, null)}
					levelHierarchy={levelHierarchy}
				/>
			) : (
				<>
					<SectionLabel type={firstLevelLabel} count={rootIds.length} />
					{rootIds.map((id) => (
						<TreeNode
							key={id}
							nodeId={id}
							depth={0}
							nodeMap={nodeMap}
							childMap={childMap}
							ancestorIds={ancestorIds}
							selectedId={selectedId}
							onSelect={handleSelect}
							onToggle={handleToggle}
							onInfoClick={handleSelect}
							checkedIds={null}
							onCheck={null}
						/>
					))}
				</>
			)}
		</ScrollView>
	</View>
);
export default TreePanel;

const styles = StyleSheet.create({
	panel: { flex: 1, margin: 12, borderRadius: 20, overflow: "hidden" },
	panelHeader: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		paddingHorizontal: 16,
		paddingVertical: 14,
		borderBottomWidth: 1,
	},
	panelTitle: { fontSize: 16, fontWeight: "700" },
	addRootBtn: {
		flexDirection: "row",
		alignItems: "center",
		paddingHorizontal: 12,
		paddingVertical: 6,
		borderRadius: 999,
	},
	addRootText: { fontSize: 12, fontWeight: "600" },
	treeScroll: { flex: 1 },
});
