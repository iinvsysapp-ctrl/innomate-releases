import React, { useState, useEffect, useCallback } from "react";
import {
	View,
	Text,
	TouchableOpacity,
	ScrollView,
	StyleSheet,
	SafeAreaView,
} from "react-native";
import { useTheme } from "@innomate/theme";
import { useHierarchy } from "@packages/shared";
import { useNavigation } from "@react-navigation/native";
import TreeNode from "../components/hierarchyScreen/TreeNode";
import SectionLabel from "../components/hierarchyScreen/SectionLabel";
import DetailContent from "../components/hierarchyScreen/DetailContent";
import CreateHierarchy from "../components/hierarchyScreen/CreateHierarchy";
import NoHierarchyComponent from "../components/hierarchyScreen/NoHierarchyComponent";
import DetailSkeleton from "../components/skeleton/hierarchyModule/DetailContentSkeleton";
import HeaderComponent from "../components/header_component";
import TreePanel from "../components/hierarchyScreen/TreePanel";
import DetailPanel from "../components/hierarchyScreen/DetailPanel";

// ── utils ─────────────────────────────────────────────────────────────────────
function getBreadcrumb(nodeMap, childMap, targetId) {
	const parentOf = {};
	for (const [pid, cids] of Object.entries(childMap)) {
		for (const cid of cids) parentOf[cid] = pid;
	}
	const path = [];
	let cur = targetId;
	while (cur) {
		const node = nodeMap.get(cur);
		if (node) path.unshift({ id: cur, name: node.name });
		cur = parentOf[cur];
	}
	return path;
}

// ── Main ──────────────────────────────────────────────────────────────────────
export default function ManageHierarchy() {
	const { theme } = useTheme();
	const navigation = useNavigation();
	const { hierarchy, getDescendantHierarchy, getHierarchyLevels, removeNode } = useHierarchy();

	const [nodeMap, setNodeMap] = useState(new Map());
	const [childMap, setChildMap] = useState({});
	const [rootIds, setRootIds] = useState([]);
	const [rootLoading, setRootLoading] = useState(true);
	const [selectedId, setSelectedId] = useState(null);
	const [levelHierarchy, setLevelHierarchy] = useState([]);
	const [addContext, setAddContext] = useState(null);
	const [panel, setPanel] = useState("tree");

	// sync hierarchy → nodeMap
	useEffect(() => {
		const nodes = (hierarchy ?? [])
			.filter((n) => n && typeof n === "object" && (n._id || (n.id && typeof n.id === "string")))
			.map((n) => ({ ...n, id: n._id ?? n.id }));

		if (!nodes.length) {
			setNodeMap(new Map());
			setRootIds([]);
			setRootLoading(false);
			return;
		}

		setNodeMap((prev) => {
			const next = new Map(prev);
			nodes.forEach((n) => {
				const existing = next.get(n._id);
				next.set(n._id, {
					...n,
					expanded: existing?.expanded ?? false,
					loading: existing?.loading ?? false,
					childrenLoaded: existing?.childrenLoaded ?? false,
				});
			});
			return next;
		});

		setRootIds(nodes.filter((n) => !n.parent_id).map((n) => n._id));
		setRootLoading(false);
	}, [hierarchy]);

	useEffect(() => {
		setRootLoading(true);
		getHierarchyLevels()
			.then((levelsRes) => {
				if (levelsRes?.data) {
					const normalised = levelsRes.data.map((item) =>
						typeof item === "string" ? { value: item, type: item.toLowerCase() } : item,
					);
					setLevelHierarchy(normalised);
				}
				return getDescendantHierarchy(null);
			})
			.catch(() => setRootLoading(false));
	}, []);

	const updateNode = useCallback((id, patch) => {
		setNodeMap((prev) => {
			const next = new Map(prev);
			next.set(id, { ...prev.get(id), ...patch });
			return next;
		});
	}, []);

	const addNodesToMap = useCallback((nodes) => {
		setNodeMap((prev) => {
			const next = new Map(prev);
			nodes.forEach((n) => {
				if (!next.has(n._id))
					next.set(n._id, { ...n, expanded: false, loading: false, childrenLoaded: false });
			});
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
			if (!node.childrenLoaded) {
				updateNode(id, { expanded: true, loading: true });
				try {
					const res = await getDescendantHierarchy(id);
					const children = res?.data ?? [];
					addNodesToMap(children);
					setChildMap((prev) => ({ ...prev, [id]: children.map((c) => c._id) }));
					updateNode(id, { loading: false, childrenLoaded: true });
				} catch {
					updateNode(id, { expanded: false, loading: false });
				}
			} else {
				updateNode(id, { expanded: true });
			}
		},
		[nodeMap, updateNode, addNodesToMap, getDescendantHierarchy],
	);

	const handleSelect = useCallback((id) => {
		setSelectedId(id);
		setPanel("detail");
	}, []);

	const openAddPopup = useCallback(
		(parentId = null, parentDepth = null) => {
			let ancestorChain = [];
			if (parentId) {
				const chain = [];
				let cur = nodeMap.get(parentId);
				while (cur) {
					chain.unshift({ name: cur.name, type: cur.type });
					cur = cur.parent_id ? nodeMap.get(cur.parent_id) : null;
				}
				ancestorChain = chain;
			}
			setAddContext({ parentId, parentDepth, ancestorChain });
			setPanel("detail");
		},
		[nodeMap],
	);

	const selectedNode = selectedId ? nodeMap.get(selectedId) : null;
	const breadcrumb = selectedId ? getBreadcrumb(nodeMap, childMap, selectedId) ?? [] : [];
	const firstLevelLabel = levelHierarchy[0]?.value ?? "Apartment";
	const ancestorIds = new Set(breadcrumb.slice(0, -1).map((b) => b.id));

	return (
		<SafeAreaView style={[styles.safeArea, { backgroundColor: theme.colors.background }]}>
			<HeaderComponent
				onPressTrigger={() => {}}
				navigation={navigation}
				showMenu={false}
				toggleMenu={() => {}}
				title="Manage Hierarchy"
				onBackPress={
					panel === "detail"
						? () => {
								setPanel("tree");
								setAddContext(null);
						  }
						: undefined
				}
			/>

			{panel === "tree" ? (
				<TreePanel
					theme={theme}
					rootLoading={rootLoading}
					rootIds={rootIds}
					firstLevelLabel={firstLevelLabel}
					levelHierarchy={levelHierarchy}
					nodeMap={nodeMap}
					childMap={childMap}
					ancestorIds={ancestorIds}
					selectedId={selectedId}
					handleSelect={handleSelect}
					handleToggle={handleToggle}
					openAddPopup={openAddPopup}
				/>
			) : (
				<DetailPanel
					theme={theme}
					addContext={addContext}
					selectedNode={selectedNode}
					breadcrumb={breadcrumb}
					levelHierarchy={levelHierarchy}
					removeNode={removeNode}
					setSelectedId={setSelectedId}
					setAddContext={setAddContext}
					setPanel={setPanel}
					getDescendantHierarchy={getDescendantHierarchy}
					openAddPopup={openAddPopup}
				/>
			)}
		</SafeAreaView>
	);
}

const styles = StyleSheet.create({
	safeArea: { flex: 1 },
});
