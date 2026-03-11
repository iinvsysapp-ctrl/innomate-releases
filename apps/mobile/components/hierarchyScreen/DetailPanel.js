import { StyleSheet, Text, View } from "react-native";
import CreateHierarchy from "./CreateHierarchy";
import DetailContent from "./DetailContent";

// ── DetailPanel  ─────────────────────────────
const DetailPanel = ({
	theme,
	addContext,
	selectedNode,
	breadcrumb,
	levelHierarchy,
	removeNode,
	setSelectedId,
	setAddContext,
	setPanel,
	getDescendantHierarchy,
	openAddPopup,
}) => (
	<View style={[styles.panel, { backgroundColor: theme.colors.card }]}>
		{addContext ? (
			<CreateHierarchy
				levelHierarchy={levelHierarchy}
				parentId={addContext.parentId}
				parentDepth={addContext.parentDepth}
				ancestorChain={addContext.ancestorChain ?? []}
				onSuccess={() => {
					getDescendantHierarchy(null);
					setAddContext(null);
					setPanel("tree");
				}}
				onCancel={() => {
					setAddContext(null);
					setPanel("tree");
				}}
			/>
		) : selectedNode ? (
			<DetailContent
				node={selectedNode}
				breadcrumb={breadcrumb}
				onNavigate={(id) => setSelectedId(id)}
				openAddPopup={openAddPopup}
				childLabel={levelHierarchy[breadcrumb.length]?.value ?? "Child"}
				removeNode={removeNode}
			/>
		) : (
			<View style={styles.emptyState}>
				<Text style={[styles.emptyTitle, { color: theme.colors.text }]}>No item selected</Text>
				<Text style={[styles.emptySubtitle, { color: theme.colors.textSecondary }]}>
					Tap any node in the tree to view details.
				</Text>
			</View>
		)}
	</View>
);
export default DetailPanel;

const styles = StyleSheet.create({
	panel: { flex: 1, margin: 12, borderRadius: 20, overflow: "hidden" },
	emptyState: {
		flex: 1,
		alignItems: "center",
		justifyContent: "center",
		padding: 40,
	},
	emptyTitle: { fontSize: 15, fontWeight: "700", textAlign: "center", marginBottom: 8 },
	emptySubtitle: { fontSize: 13, textAlign: "center", lineHeight: 18 },
});
