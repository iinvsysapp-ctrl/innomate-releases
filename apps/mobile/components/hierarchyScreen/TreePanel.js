import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import DetailSkeleton from "../skeleton/hierarchyModule/DetailContentSkeleton";
import NoHierarchyComponent from "./NoHierarchyComponent";
import SectionLabel from "./SectionLabel";
import TreeNode from "./TreeNode";
import BottomSheet from "./BottomSheet";
import CreateHierarchy from "./CreateHierarchy";
import { useState } from "react";
import TreeSkeleton from "../skeleton/hierarchyModule/TreeSkeleton";
import { useNavigation } from "@react-navigation/native";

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
	selectedDevice,
	handleSelect,
	handleToggle,
	openAddPopup,
	onDeviceSelect,
	onStoreDevices,
	deviceListeners,
	checkedIds,
	deviceCheckedIds,
	onCheck,
	onDeviceCheck,
	relocateMode,
	onRelocateToggle,
	// detail props for tree node sheets
	removeNode,
	updateNode,
	roomTypes,
	onUpdateDevice,
	deviceVersion,
	onRefreshDevice,
	// create hierarchy
	refreshNode,
	onNavigate,
	auth,
}) => {
	const [createSheetVisible, setCreateSheetVisible] = useState(false);
	const [createContext, setCreateContext] = useState(null);
	const navigation = useNavigation();

	const handleOpenCreate = (parentId = null, parentDepth = null) => {
		if (levelHierarchy.length == 0) {
			return navigation.navigate("creatHierarchy");
		}
		let ancestorChain = [];
		if (parentId) {
			const chain = [];
			let cur = nodeMap.get(parentId);
			while (cur) {
				chain.unshift({ id: cur._id ?? cur.id, name: cur.name, type: cur.type });
				cur = cur.parent_id ? nodeMap.get(cur.parent_id) : null;
			}
			ancestorChain = chain;
		}
		setCreateContext({ parentId, parentDepth, ancestorChain });
		setCreateSheetVisible(true);
	};

	return (
		<View style={[styles.panel, { backgroundColor: theme.colors.card1 }]}>
			<View style={[styles.panelHeader, { borderBottomColor: theme.colors.divider1 }]}>
				<Text style={[styles.panelTitle, { color: theme.colors.text }]}>Hierarchy Tree</Text>
				<View style={styles.headerActions}>
					{/* <TouchableOpacity
						onPress={onRelocateToggle}
						style={[
							styles.headerBtn,
							{
								backgroundColor: relocateMode ? theme.colors.primaryActive : theme.colors.primaryLight,
								marginRight: 8,
							},
						]}
					>
						<Text style={[styles.headerBtnText, { color: theme.colors.primaryBrand }]}>
							{relocateMode ? "Cancel" : "Relocate"}
						</Text>
					</TouchableOpacity> */}
					{rootIds.length > 0 && (
						<TouchableOpacity
							onPress={() => handleOpenCreate(null, null)}
							style={[styles.headerBtn]}
						>
							<Text style={[styles.headerBtnText, { color: theme.colors.primaryBrand }]}>
								＋ Add {firstLevelLabel}
							</Text>
						</TouchableOpacity>
					)}
				</View>
			</View>

			<ScrollView
				style={styles.treeScroll}
				showsVerticalScrollIndicator={false}
				contentContainerStyle={{ padding: 12 }}
			>
				{rootLoading ? (
					<TreeSkeleton />
				) : rootIds.length === 0 ? (
					<NoHierarchyComponent
						onAddHierarchy={() => handleOpenCreate(null, null)}
						levelHierarchy={levelHierarchy}
						auth={auth}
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
								selectedDevice={selectedDevice}
								onSelect={(node) => handleSelect(node._id)}
								onToggle={handleToggle}
								onInfoClick={(id) => handleSelect(id)}
								checkedIds={checkedIds}
								onCheck={onCheck}
								deviceCheckedIds={deviceCheckedIds}
								onDeviceCheck={onDeviceCheck}
								onDeviceSelect={onDeviceSelect}
								onStoreDevices={onStoreDevices}
								deviceListeners={deviceListeners}
								levelHierarchy={levelHierarchy}
								roomTypes={roomTypes}
								removeNode={removeNode}
								updateNode={updateNode}
								openAddPopup={handleOpenCreate} // ← use local create sheet
								onUpdateDevice={onUpdateDevice}
								onRefreshDevice={onRefreshDevice}
								deviceVersion={deviceVersion}
								onRefreshAfterCreate={refreshNode}
								onNavigate={onNavigate}
							/>
						))}
					</>
				)}
			</ScrollView>

			{/* ── Create Hierarchy Bottom Sheet ── */}
			<BottomSheet
				visible={createSheetVisible}
				onClose={() => {
					setCreateSheetVisible(false);
					setCreateContext(null);
				}}
				fullHeight={true}
			>
				{createContext && (
					<CreateHierarchy
						levelHierarchy={levelHierarchy}
						parentId={createContext.parentId}
						parentDepth={createContext.parentDepth}
						ancestorChain={createContext.ancestorChain ?? []}
						roomTypes={roomTypes}
						onSuccess={async () => {
							await refreshNode?.(createContext.parentId ?? null);
							setCreateSheetVisible(false);
							setCreateContext(null);
						}}
						onCancel={() => {
							setCreateSheetVisible(false);
							setCreateContext(null);
						}}
					/>
				)}
			</BottomSheet>
		</View>
	);
};

export default TreePanel;

const styles = StyleSheet.create({
	panel: { flex: 1, marginHorizontal: 12, marginTop: 20, borderRadius: 20, overflow: "hidden" },
	panelHeader: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		paddingHorizontal: 16,
		paddingVertical: 14,
		borderBottomWidth: 1,
	},
	headerActions: { flexDirection: "row", alignItems: "center" },
	panelTitle: { fontSize: 16, fontWeight: "700" },
	headerBtn: {
		flexDirection: "row",
		alignItems: "center",
		paddingHorizontal: 12,
		paddingVertical: 6,
		borderRadius: 999,
	},
	headerBtnText: { fontSize: 12, fontWeight: "600" },
	treeScroll: { flex: 1 },
});
