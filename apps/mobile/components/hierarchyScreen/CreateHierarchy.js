import React, { useState, useCallback, useRef, useMemo } from "react";
import {
	View,
	Text,
	TouchableOpacity,
	ScrollView,
	StyleSheet,
	ActivityIndicator,
} from "react-native";
import { useTheme } from "@innomate/theme";
import { useHierarchy } from "@packages/shared";
import NodeRow from "./NodeRow";

// ── helpers ───────────────────────────────────────────────────────────────────
let _uid = 0;
const uid = () => `draft_${++_uid}`;

function buildDraftChildren(draftNodes, localParentId = null) {
	return draftNodes
		.filter((n) => n.parentId === localParentId)
		.map((n) => {
			const obj = {
				name: n.name,
				type: n.type,
				...(n.category ? { catagory: n.category, catagory_image: n.categoryImage ?? "" } : {}),
			};
			const children = buildDraftChildren(draftNodes, n.id);
			if (children.length) obj.children = children;
			return obj;
		});
}

function buildFinalPayload(draftNodes, ancestorChain = []) {
	const newNodes = buildDraftChildren(draftNodes, null);
	if (!ancestorChain.length) return { hierarchy: newNodes };
	let innermost = null;
	for (let i = ancestorChain.length - 1; i >= 0; i--) {
		const ancestor = ancestorChain[i];
		const obj = {
			name: ancestor.name,
			type: ancestor.type,
			...(ancestor.catagory
				? { catagory: ancestor.catagory, catagory_image: ancestor.catagory_image }
				: {}),
			children: innermost ? [innermost] : newNodes,
		};
		innermost = obj;
	}
	return { hierarchy: [innermost] };
}

function getDescendants(nodes, nodeId) {
	const result = [];
	const children = nodes.filter((n) => n.parentId === nodeId);
	for (const c of children) {
		result.push(c.id);
		result.push(...getDescendants(nodes, c.id));
	}
	return result;
}

const FOOTER_HEIGHT = 80;

// ── Main ──────────────────────────────────────────────────────────────────────
const CreateHierarchy = ({
	levelHierarchy = [],
	onSuccess,
	onCancel,
	parentId = null,
	parentDepth = null,
	ancestorChain = [],
}) => {
	const { theme } = useTheme();
	const { createSubHierarchy } = useHierarchy();
	const inputRefs = useRef({});

	const addAtDepth = parentDepth == null ? 0 : parentDepth + 1;
	const addAtLevel = levelHierarchy[addAtDepth];

	const initialNodeId = useMemo(() => uid(), []);
	const [nodes, setNodes] = useState(() => {
		if (!addAtLevel) return [];
		return [{ id: initialNodeId, name: "", type: addAtLevel.value, parentId: null }];
	});
	const [autoFocusId, setAutoFocusId] = useState(initialNodeId);
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState(null);

	const rootNodes = nodes.filter((n) => n.parentId === null);
	const hasNodes = nodes.length > 0;
	const hasEmpty = nodes.some((n) => !n.name.trim());
	const titleLevel = addAtLevel?.value ?? "Node";

	const handleAdd = useCallback(
		(localParentId, depth) => {
			const level = levelHierarchy[depth];
			if (!level) return;
			const newId = uid();
			setNodes((prev) => [
				...prev,
				{ id: newId, name: "", type: level.value, parentId: localParentId },
			]);
			setAutoFocusId(newId);
		},
		[levelHierarchy],
	);

	const handleDelete = useCallback((nodeId) => {
		setNodes((prev) => {
			const toRemove = new Set([nodeId, ...getDescendants(prev, nodeId)]);
			return prev.filter((n) => !toRemove.has(n.id));
		});
	}, []);

	const handleRename = useCallback((nodeId, name) => {
		setNodes((prev) => prev.map((n) => (n.id === nodeId ? { ...n, name } : n)));
	}, []);

	const handleSave = useCallback(async () => {
		const unnamed = nodes.filter((n) => !n.name.trim());
		if (unnamed.length) {
			setError(`${unnamed.length} node(s) are missing names.`);
			return;
		}
		if (!hasNodes) {
			setError("Add at least one node before saving.");
			return;
		}
		setError(null);
		setSaving(true);
		try {
			const payload = buildFinalPayload(nodes, ancestorChain);
			const res = await createSubHierarchy(payload);
			if (res?.success) onSuccess?.(res);
			else setError(res?.message ?? "Failed to save hierarchy.");
		} catch (err) {
			setError(err?.message ?? "An unexpected error occurred.");
		} finally {
			setSaving(false);
		}
	}, [nodes, hasNodes, ancestorChain, createSubHierarchy, onSuccess]);

	if (!addAtLevel) return null;

	return (
		<View style={[styles.container, { backgroundColor: theme.colors.card }]}>
			{/* HEADER */}
			<View style={[styles.header, { borderBottomColor: theme.colors.divider }]}>
				<Text style={[styles.headerTitle, { color: theme.colors.text }]}>Create Hierarchy</Text>
				<Text style={[styles.headerSub, { color: theme.colors.textSecondary }]}>
					{parentId
						? `Under: ${ancestorChain.map((a) => a.name).join(" › ")}`
						: "Building root level of hierarchy"}
				</Text>
			</View>

			{/* BODY — bottom padding reserves space for the absolute footer */}
			<ScrollView
				style={styles.body}
				contentContainerStyle={{ paddingBottom: FOOTER_HEIGHT + 16 }}
				keyboardShouldPersistTaps="handled"
				showsVerticalScrollIndicator={false}
			>
				{rootNodes.map((node) => (
					<NodeRow
						key={node.id}
						node={node}
						nodes={nodes}
						depth={addAtDepth}
						rootDepth={addAtDepth}
						levelHierarchy={levelHierarchy}
						onAdd={handleAdd}
						onDelete={handleDelete}
						onRename={handleRename}
						theme={theme}
						autoFocusId={autoFocusId}
						inputRefs={inputRefs}
					/>
				))}

				<TouchableOpacity
					onPress={() => handleAdd(null, addAtDepth)}
					disabled={hasEmpty}
					style={[
						styles.addMoreBtn,
						{ borderColor: hasEmpty ? theme.colors.divider : theme.colors.primary + "55" },
					]}
				>
					<Text
						style={[
							styles.addMoreText,
							{ color: hasEmpty ? theme.colors.textSecondary : theme.colors.primary },
						]}
					>
						+ Add another {titleLevel}
					</Text>
				</TouchableOpacity>

				{error && (
					<View style={styles.errorBox}>
						<Text style={styles.errorText}>{error}</Text>
					</View>
				)}
			</ScrollView>

			{/* FOOTER — absolutely pinned to bottom, keyboard cannot move it */}
			<View
				style={[
					styles.footer,
					{
						borderTopColor: theme.colors.divider,
						backgroundColor: theme.colors.card,
					},
				]}
			>
				{onCancel && (
					<TouchableOpacity
						onPress={onCancel}
						disabled={saving}
						style={[styles.cancelBtn, { borderColor: theme.colors.divider }]}
					>
						<Text style={[styles.cancelText, { color: theme.colors.textSecondary }]}>Cancel</Text>
					</TouchableOpacity>
				)}
				<TouchableOpacity
					onPress={handleSave}
					disabled={saving || !hasNodes}
					style={[
						styles.saveBtn,
						{ backgroundColor: saving || !hasNodes ? theme.colors.divider : theme.colors.primary },
					]}
				>
					{saving ? (
						<ActivityIndicator color="#fff" size="small" />
					) : (
						<Text style={styles.saveBtnText}>Save Changes</Text>
					)}
				</TouchableOpacity>
			</View>
		</View>
	);
};

const styles = StyleSheet.create({
	container: { flex: 1 },

	header: {
		paddingHorizontal: 16,
		paddingTop: 20,
		paddingBottom: 16,
		borderBottomWidth: 1,
	},
	headerTitle: { fontSize: 18, fontWeight: "700" },
	headerSub: { fontSize: 12, marginTop: 2 },

	body: { flex: 1, paddingHorizontal: 16, paddingTop: 16 },

	addMoreBtn: {
		marginTop: 8,
		borderWidth: 2,
		borderStyle: "dashed",
		borderRadius: 16,
		paddingVertical: 10,
		alignItems: "center",
	},
	addMoreText: { fontSize: 12, fontWeight: "600" },

	errorBox: {
		marginTop: 12,
		backgroundColor: "#ef444415",
		borderRadius: 12,
		padding: 12,
	},
	errorText: { color: "#ef4444", fontSize: 12 },

	// Absolutely pinned — sits on top of the ScrollView, keyboard never touches it
	footer: {
		position: "absolute",
		bottom: 0,
		left: 0,
		right: 0,
		height: FOOTER_HEIGHT,
		flexDirection: "row",
		gap: 12,
		paddingHorizontal: 24,
		paddingVertical: 16,
		borderTopWidth: 1,
	},
	cancelBtn: {
		flex: 1,
		paddingVertical: 14,
		borderRadius: 999,
		borderWidth: 1.5,
		alignItems: "center",
		justifyContent: "center",
	},
	cancelText: { fontSize: 14, fontWeight: "600" },
	saveBtn: {
		flex: 1,
		paddingVertical: 14,
		borderRadius: 999,
		alignItems: "center",
		justifyContent: "center",
	},
	saveBtnText: { color: "#fff", fontSize: 14, fontWeight: "600" },
});

export default CreateHierarchy;
