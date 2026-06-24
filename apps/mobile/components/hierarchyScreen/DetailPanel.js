// import { useState, useEffect } from "react";
// import { StyleSheet, Text, View } from "react-native";
// import CreateHierarchy from "./CreateHierarchy";
// import DetailContent from "./DetailContent";
// import DeviceDetailContent from "./DeviceDetailContent";
// import BottomSheet from "./BottomSheet";
// import { elementProps } from "@packages/shared";

// const DetailPanel = ({
// 	theme,
// 	addContext,
// 	selectedNode,
// 	selectedDevice,
// 	breadcrumb,
// 	deviceBreadcrumb,
// 	levelHierarchy,
// 	roomTypes,
// 	removeNode,
// 	setSelectedId,
// 	setAddContext,
// 	setPanel,
// 	getDescendantHierarchy,
// 	openAddPopup,
// 	updateNode,
// 	onUpdateDevice,
// 	deviceVersion,
// 	onRefreshDevice,
// 	refreshNode,
// }) => {
// 	const [sheetVisible, setSheetVisible] = useState(false);
// 	const [sheetMode, setSheetMode] = useState("detail"); // "detail" | "create"

// 	// Open sheet whenever a device is selected
// 	useEffect(() => {
// 		if (selectedDevice) {
// 			setSheetVisible(true);
// 			setSheetMode("detail");
// 		}
// 	}, [selectedDevice]);

// 	const handleSheetClose = () => {
// 		setSheetVisible(false);
// 		setSheetMode("detail");
// 		setPanel("tree");
// 	};

// 	return (
// 		<View
// 			{...elementProps("DetailPanel_Container")}
// 			style={[styles.panel, { backgroundColor: theme.colors.card1 }]}
// 		>
// 			{/* Main panel content — device case removed, handled by sheet */}
// 			{addContext ? (
// 				<CreateHierarchy
// 					levelHierarchy={levelHierarchy}
// 					parentId={addContext.parentId}
// 					parentDepth={addContext.parentDepth}
// 					ancestorChain={addContext.ancestorChain ?? []}
// 					roomTypes={roomTypes}
// 					onSuccess={() => {
// 						refreshNode(addContext?.parentId ?? null);
// 						setAddContext(null);
// 						setPanel("tree");
// 					}}
// 					onCancel={() => {
// 						setAddContext(null);
// 						setPanel("tree");
// 					}}
// 				/>
// 			) : selectedNode ? (
// 				<DetailContent
// 					node={selectedNode}
// 					breadcrumb={breadcrumb}
// 					onNavigate={(id) => setSelectedId(id)}
// 					openAddPopup={openAddPopup}
// 					childLabel={levelHierarchy[breadcrumb.length]?.value ?? "Child"}
// 					removeNode={removeNode}
// 					levelHierarchy={levelHierarchy}
// 					roomTypes={roomTypes}
// 					updateNode={updateNode}
// 				/>
// 			) : (
// 				<View style={styles.emptyState}>
// 					<Text style={[styles.emptyTitle, { color: theme.colors.text }]}>No item selected</Text>
// 					<Text style={[styles.emptySubtitle, { color: theme.colors.textSecondary }]}>
// 						Tap any node in the tree to view details.
// 					</Text>
// 				</View>
// 			)}

// 			{/* Device bottom sheet — same pattern as TreeNode */}
// 			<BottomSheet
// 				visible={sheetVisible}
// 				onClose={handleSheetClose}
// 				fullHeight={sheetMode === "create"}
// 			>
// 				{selectedDevice && (
// 					<DeviceDetailContent
// 						key={`dc-${selectedDevice.device_Id ?? selectedDevice._id}-${deviceVersion}`}
// 						device={selectedDevice}
// 						breadcrumb={deviceBreadcrumb}
// 						onUpdateDevice={onUpdateDevice}
// 						onRefresh={onRefreshDevice}
// 						onClose={handleSheetClose}
// 						onNavigate={(id) => setSelectedId(id)}
// 					/>
// 				)}
// 			</BottomSheet>
// 		</View>
// 	);
// };

// export default DetailPanel;

// const styles = StyleSheet.create({
// 	panel: { flex: 1, margin: 12, borderRadius: 20, overflow: "hidden" },
// 	emptyState: { flex: 1, alignItems: "center", justifyContent: "center", padding: 40 },
// 	emptyTitle: { fontSize: 15, fontWeight: "700", textAlign: "center", marginBottom: 8 },
// 	emptySubtitle: { fontSize: 13, textAlign: "center", lineHeight: 18 },
// });
