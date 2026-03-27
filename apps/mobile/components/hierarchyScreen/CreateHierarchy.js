import React, { useState, useCallback, useRef, useMemo, useEffect } from "react";
import {
	View,
	Text,
	TouchableOpacity,
	ScrollView,
	StyleSheet,
	ActivityIndicator,
	Animated,
} from "react-native";
import { useTheme } from "@innomate/theme";
import {
	buildFinalPayload,
	getDescendants,
	InfoIcon,
	PlusIcon,
	toastShow,
	useHierarchy,
	VALID_NAME_REGEX,
} from "@packages/shared";
import NodeRow from "./NodeRow";
import TransparentButton from "../../utils/TransparentBtn";

let _uid = 0;
const uid = () => `draft_${++_uid}`;

const FOOTER_HEIGHT = 140;

const CreateHierarchy = ({
	levelHierarchy = [],
	onSuccess,
	onCancel,
	parentId = null,
	parentDepth = null,
	ancestorChain = [],
	roomTypes,
}) => {
	const { theme } = useTheme();
	const { createSubHierarchy } = useHierarchy();
	const inputRefs = useRef({});
	const [errorNodeId, setErrorNodeId] = useState(null);
	const errorTimerRef = useRef(null);
	const addAtDepth = parentDepth == null ? 0 : parentDepth + 1;
	const addAtLevel = levelHierarchy[addAtDepth];
	const [focusedId, setFocusedId] = useState(null);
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
	const addBtnRef = useRef(null);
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
		if (!VALID_NAME_REGEX.test(name)) {
			showFieldError(nodeId);
			return; // reject keystroke — value stays unchanged
		}
		setErrorNodeId(null);
		setNodes((prev) => prev.map((n) => (n.id === nodeId ? { ...n, name } : n)));
	}, []);
	const Icon = () => {
		return <PlusIcon color={theme.colors.primaryBrand} />;
	};
	const errorShakeAnim = useRef(new Animated.Value(0)).current;
	useEffect(() => {
		if (!hasEmpty) setError(null);
	}, [nodes]);
	useEffect(
		() => () => {
			if (errorTimerRef.current) clearTimeout(errorTimerRef.current);
		},
		[],
	);
	const showFieldError = (nodeId) => {
		setErrorNodeId(null); // force false→true transition every time
		requestAnimationFrame(() => {
			setErrorNodeId(nodeId);
			if (errorTimerRef.current) clearTimeout(errorTimerRef.current);
			errorTimerRef.current = setTimeout(() => setErrorNodeId(null), 2500);
		});
	};
	const triggerErrorShake = () => {
		Animated.sequence([
			Animated.timing(errorShakeAnim, { toValue: -8, duration: 40, useNativeDriver: true }),
			Animated.timing(errorShakeAnim, { toValue: 8, duration: 40, useNativeDriver: true }),
			Animated.timing(errorShakeAnim, { toValue: -6, duration: 40, useNativeDriver: true }),
			Animated.timing(errorShakeAnim, { toValue: 6, duration: 40, useNativeDriver: true }),
			Animated.timing(errorShakeAnim, { toValue: 0, duration: 40, useNativeDriver: true }),
		]).start();
	};
	const handleSave = useCallback(async () => {
		const unnamed = nodes.filter((n) => !n.name.trim());

		if (unnamed.length) {
			setError("Fill all fields");
			triggerErrorShake();
			addBtnRef.current?.shake();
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

			if (res?.success) {
				onSuccess?.(res);
				setTimeout(() => {
					toastShow("Successfully Created");
				}, 350);
			} else setError(res?.message ?? "Failed to save hierarchy.");
		} catch (err) {
			setError(err?.message ?? "An unexpected error occurred.");
		} finally {
			setSaving(false);
		}
	}, [nodes, hasNodes, ancestorChain, createSubHierarchy, onSuccess]);
	// Add this handler alongside handleRename
	const handleCategoryChange = useCallback((nodeId, category) => {
		setNodes((prev) => prev.map((n) => (n.id === nodeId ? { ...n, category: category } : n)));
	}, []);
	if (!addAtLevel) return null;

	return (
		<View style={[styles.container, { backgroundColor: theme.colors.card1 }]}>
			{/* HEADER */}
			<View style={[styles.header]}>
				<View
					style={{
						width: "100%",
						paddingHorizontal: 8,
						borderBottomWidth: 1,
						borderBottomColor: theme.colors.divider1,
						paddingBottom: 8,
						flexDirection: "column",
						alignItems: "center",
						justifyContent: "center",
					}}
				>
					<Text style={[styles.headerTitle, { color: theme.colors.text }]}>Create Hierarchy</Text>
					<Text style={[styles.headerSub, { color: theme.colors.textSecondary }]}>
						{parentId
							? `Under: ${ancestorChain.map((a) => a.name).join(" › ")}`
							: "Building root level of hierarchy"}
					</Text>
				</View>
			</View>
			{/* BODY — bottom padding reserves space for the absolute footer */}
			<ScrollView
				style={styles.body}
				contentContainerStyle={{ paddingBottom: FOOTER_HEIGHT + 16 }}
				keyboardShouldPersistTaps="handled"
				showsVerticalScrollIndicator={false}
			>
				{rootNodes.map((node, index) => (
					<NodeRow
						index={index}
						totalSiblings={rootNodes.length}
						key={node.id}
						node={node}
						nodes={nodes}
						depth={addAtDepth}
						rootDepth={addAtDepth}
						levelHierarchy={levelHierarchy}
						onCategoryChange={handleCategoryChange}
						onAdd={handleAdd}
						onDelete={handleDelete}
						onRename={handleRename}
						theme={theme}
						autoFocusId={autoFocusId}
						inputRefs={inputRefs}
						focusedId={focusedId}
						setFocusedId={setFocusedId}
						roomTypes={roomTypes}
						errorNodeId={errorNodeId}
						errorMessage="Only letters, numbers and _ allowed"
					/>
				))}

				<View style={{ width: "100%", marginTop: 15 }}>
					<TransparentButton
						ref={addBtnRef}
						onPress={() => {
							if (hasEmpty) {
								setError("Fill all fields");
								triggerErrorShake();
								addBtnRef.current?.shake(); // 🔥 button shake
								return;
							}

							handleAdd(null, addAtDepth);
						}}
						Icon={Icon}
						disabled={hasEmpty}
						label={`Add another ${titleLevel}`}
					/>
				</View>

				{error && (
					<Animated.View
						style={[
							styles.errorBox,
							{
								backgroundColor: theme.colors.redSubtleBg,
								transform: [{ translateX: errorShakeAnim }],
							},
						]}
					>
						<InfoIcon height={15} color={theme.colors.redLight} />
						<Text style={[styles.errorText, { color: theme.colors.redLight }]}>{error}</Text>
					</Animated.View>
				)}
			</ScrollView>

			{/* FOOTER — absolutely pinned to bottom, keyboard cannot move it */}
			<View
				style={[
					styles.footer,
					{
						borderTopColor: theme.colors.divider1,
						backgroundColor: theme.colors.card1,
					},
				]}
			>
				<TouchableOpacity
					onPress={handleSave}
					disabled={saving || !hasNodes}
					style={[
						styles.saveBtn,
						{
							backgroundColor:
								saving || !hasNodes ? theme.colors.divider1 : theme.colors.primaryBrand,
						},
					]}
				>
					{saving ? (
						<ActivityIndicator color={theme.colors.primaryBrand} size="small" />
					) : (
						<Text style={styles.saveBtnText}>Save Changes</Text>
					)}
				</TouchableOpacity>
				{onCancel && (
					<TouchableOpacity
						onPress={onCancel}
						disabled={saving}
						style={[styles.cancelBtn, { borderColor: theme.colors.textSecondary }]}
					>
						<Text style={[styles.cancelText, { color: theme.colors.textSecondary }]}>Cancel</Text>
					</TouchableOpacity>
				)}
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
		flexDirection: "column",
		alignItems: "center",
		justifyContent: "center",
	},
	headerTitle: { fontSize: 18, fontWeight: "700" },
	headerSub: { fontSize: 12, marginTop: 2 },

	body: { flex: 1, paddingHorizontal: 16, paddingTop: 16 },

	addMoreBtn: {
		marginTop: 8,
		borderWidth: 2,
		borderRadius: 16,
		paddingVertical: 10,
		alignItems: "center",
	},
	addMoreText: { fontSize: 12, fontWeight: "600" },

	errorBox: {
		marginTop: 12,
		borderRadius: 12,
		flexDirection: "row",
		padding: 12,
	},
	errorText: { fontSize: 12, marginLeft: 7 },

	// Absolutely pinned — sits on top of the ScrollView, keyboard never touches it
	footer: {
		position: "absolute",
		bottom: 0,
		left: 0,
		right: 0,
		// height: FOOTER_HEIGHT,
		flexDirection: "column",
		gap: 12,
		paddingHorizontal: 24,
		paddingVertical: 16,
		borderTopWidth: 1,
	},
	cancelBtn: {
		width: "100%",
		paddingVertical: 14,
		borderRadius: 999,
		borderWidth: 1.5,
		alignItems: "center",
		justifyContent: "center",
	},
	cancelText: { fontSize: 14, fontWeight: "600" },
	saveBtn: {
		width: "100%",
		paddingVertical: 14,
		borderRadius: 999,
		alignItems: "center",
		justifyContent: "center",
	},
	saveBtnText: { color: "#fff", fontSize: 14, fontWeight: "600" },
});

export default CreateHierarchy;
