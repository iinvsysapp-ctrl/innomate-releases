import React, {
	useState,
	useCallback,
	useRef,
	useMemo,
	useEffect,
	createContext,
} from "react";
import {
	View,
	Text,
	TouchableOpacity,
	ScrollView,
	StyleSheet,
	ActivityIndicator,
	Animated,
	KeyboardAvoidingView,
	Platform,
	Keyboard,
	Dimensions,
	BackHandler,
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
	elementProps,
} from "@packages/shared";
import NodeRow from "./NodeRow";
import TransparentButton from "../../utils/TransparentBtn";

let _uid = 0;
const uid = () => `draft_${++_uid}`;

const FOOTER_HEIGHT = 144;
const { height: SCREEN_HEIGHT } = Dimensions.get("window");

export const ScrollContext = createContext({
	scrollToY: () => {},
	currentScrollY: { current: 0 },
	scrollCardIntoView: () => {},
});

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
	const scrollRef = useRef(null);
	const currentScrollY = useRef(0);

	const activeCardRef = useRef(null);
	const kbHeightRef = useRef(0);

	const [errorNodeId, setErrorNodeId] = useState(null);
	const errorTimerRef = useRef(null);
	// Track keyboard visibility to show/hide footer
	const [keyboardVisible, setKeyboardVisible] = useState(false);
	const [keyboardHeight, setKeyboardHeight] = useState(0);

	const addAtDepth = parentDepth == null ? 0 : parentDepth + 1;
	const addAtLevel = levelHierarchy[addAtDepth];
	const [focusedId, setFocusedId] = useState(null);
	const initialNodeId = useMemo(() => uid(), []);
	const [nodes, setNodes] = useState(() => {
		if (!addAtLevel) return [];
		return [
			{ id: initialNodeId, name: "", type: addAtLevel.value, parentId: null, category: null },
		];
	});
	const [autoFocusId, setAutoFocusId] = useState(initialNodeId);
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState(null);
	const addBtnRef = useRef(null);
	const errorShakeAnim = useRef(new Animated.Value(0)).current;
	const roomTypeRequired = !!(roomTypes && roomTypes.length > 0);

	const rootNodes = nodes.filter((n) => n.parentId === null);
	const hasNodes = nodes.length > 0;
	const titleLevel = addAtLevel?.value ?? "Node";

	// ── nodeDepthMap: BFS to get real depth of every node ────────────────────
	const nodeDepthMap = useMemo(() => {
		const map = new Map();
		const queue = nodes
			.filter((n) => n.parentId === null)
			.map((n) => ({ id: n.id, depth: addAtDepth }));
		const visited = new Set();
		while (queue.length) {
			const { id, depth } = queue.shift();
			if (visited.has(id)) continue;
			visited.add(id);
			map.set(id, depth);
			nodes
				.filter((n) => n.parentId === id)
				.forEach((child) => queue.push({ id: child.id, depth: depth + 1 }));
		}
		return map;
	}, [nodes, addAtDepth]);
	useEffect(() => {
		const backAction = () => {
			BackHandler.exitApp();
			return true;
		};

		const backHandler = BackHandler.addEventListener("hardwareBackPress", backAction);

		return () => backHandler.remove();
	}, []);

	const isLastDepthNode = useCallback(
		(nodeId) => {
			const depth = nodeDepthMap.get(nodeId) ?? addAtDepth;
			return !levelHierarchy[depth + 1];
		},
		[nodeDepthMap, levelHierarchy, addAtDepth],
	);
	const nodeIsIncomplete = useCallback(
		(n) => {
			if (!n.name.trim()) return true;
			if (roomTypeRequired) {
				const isDataLeaf = !nodes.some((other) => other.parentId === n.id);
				const isSchemaLeaf = isLastDepthNode(n.id); // no deeper level in hierarchy
				if (isDataLeaf && isSchemaLeaf && !n.category) return true;
			}
			return false;
		},
		[nodes, roomTypeRequired, isLastDepthNode],
	);

	const firstIncompleteNode = useMemo(
		() => nodes.find(nodeIsIncomplete),
		[nodes, nodeIsIncomplete],
	);
	const hasIncomplete = !!firstIncompleteNode;

	useEffect(() => {
		if (!nodes.some((n) => !n.name.trim())) setError(null);
	}, [nodes]);

	useEffect(
		() => () => {
			if (errorTimerRef.current) clearTimeout(errorTimerRef.current);
		},
		[],
	);

	// ── Keyboard listener ─────────────────────────────────────────────────────
	useEffect(() => {
		const showEvent = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
		const hideEvent = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

		const onShow = (e) => {
			const kbH = e.endCoordinates.height;
			kbHeightRef.current = kbH;
			setKeyboardHeight(kbH);
			setKeyboardVisible(true);

			// Scroll active card above the keyboard
			setTimeout(() => {
				if (!activeCardRef.current || !scrollRef.current) return;
				activeCardRef.current.measureInWindow((_x, cardY, _w, cardH) => {
					const visibleBottom = SCREEN_HEIGHT - kbH - 24;
					const cardBottom = cardY + cardH + 24;
					if (cardBottom > visibleBottom) {
						const extra = cardBottom - visibleBottom;
						scrollRef.current.scrollTo({
							y: Math.max(0, currentScrollY.current + extra),
							animated: true,
						});
					}
				});
			}, 80);
		};

		const onHide = () => {
			kbHeightRef.current = 0;
			setKeyboardHeight(0);
			setKeyboardVisible(false);
		};

		const s1 = Keyboard.addListener(showEvent, onShow);
		const s2 = Keyboard.addListener(hideEvent, onHide);
		return () => {
			s1.remove();
			s2.remove();
		};
	}, []);

	// ── Scroll helpers ────────────────────────────────────────────────────────
	const scrollToY = useCallback((y) => {
		scrollRef.current?.scrollTo({ y: Math.max(0, y), animated: true });
	}, []);

	const scrollToBottom = useCallback((delay = 80) => {
		setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), delay);
	}, []);

	const scrollCardIntoView = useCallback((cardRef, extraPad = 80) => {
		if (!cardRef?.current || !scrollRef.current) return;
		const scrollNode = scrollRef.current.getScrollableNode
			? scrollRef.current.getScrollableNode()
			: scrollRef.current;

		cardRef.current.measureLayout(
			scrollNode,
			(_x, cardY, _w, cardH) => {
				const targetScrollY = Math.max(0, cardY - extraPad);
				scrollRef.current?.scrollTo({ y: targetScrollY, animated: true });
			},
			() => {
				cardRef.current?.measureInWindow((_x, screenY, _w, cardH) => {
					const cardScrollY = currentScrollY.current + (screenY - extraPad);
					scrollRef.current?.scrollTo({ y: Math.max(0, cardScrollY), animated: true });
				});
			},
		);
	}, []);

	// ── Error helpers ─────────────────────────────────────────────────────────
	const showFieldError = useCallback((nodeId) => {
		setErrorNodeId(null);
		requestAnimationFrame(() => {
			setErrorNodeId(nodeId);
			if (errorTimerRef.current) clearTimeout(errorTimerRef.current);
			errorTimerRef.current = setTimeout(() => setErrorNodeId(null), 2500);
		});
	}, []);

	const triggerShake = useCallback(() => {
		Animated.sequence([
			Animated.timing(errorShakeAnim, { toValue: -8, duration: 40, useNativeDriver: true }),
			Animated.timing(errorShakeAnim, { toValue: 8, duration: 40, useNativeDriver: true }),
			Animated.timing(errorShakeAnim, { toValue: -6, duration: 40, useNativeDriver: true }),
			Animated.timing(errorShakeAnim, { toValue: 6, duration: 40, useNativeDriver: true }),
			Animated.timing(errorShakeAnim, { toValue: 0, duration: 40, useNativeDriver: true }),
		]).start();
	}, [errorShakeAnim]);

	// ── Node handlers ─────────────────────────────────────────────────────────
	const handleAdd = useCallback(
		(localParentId, depth) => {
			const level = levelHierarchy[depth];
			if (!level) return;
			const newId = uid();
			setNodes((prev) => [
				...prev,
				{ id: newId, name: "", type: level.value, parentId: localParentId, category: null },
			]);
			setAutoFocusId(newId);
			scrollToBottom(160);
		},
		[levelHierarchy, scrollToBottom],
	);

	const handleDelete = useCallback((nodeId) => {
		setNodes((prev) => {
			const toRemove = new Set([nodeId, ...getDescendants(prev, nodeId)]);
			return prev.filter((n) => !toRemove.has(n.id));
		});
	}, []);

	const handleRename = useCallback(
		(nodeId, name) => {
			if (!VALID_NAME_REGEX.test(name)) {
				showFieldError(nodeId);
				return;
			}
			setErrorNodeId(null);
			setNodes((prev) => prev.map((n) => (n.id === nodeId ? { ...n, name } : n)));
		},
		[showFieldError],
	);

	const handleCategoryChange = useCallback(
		(nodeId, category) => {
			const roomType = roomTypes?.find((r) => r.label === category);
			setNodes((prev) =>
				prev.map((n) =>
					n.id === nodeId ? { ...n, category, catagory_image: roomType?.image ?? null } : n,
				),
			);
		},
		[roomTypes],
	);

	// ── "Add another" root node ───────────────────────────────────────────────
	const handleAddRootNode = () => {
		if (!hasIncomplete) {
			handleAdd(null, addAtDepth);
			return;
		}
		const missingName = firstIncompleteNode && !firstIncompleteNode.name.trim();
		setError(
			missingName
				? "Fill all name fields before adding another."
				: "Select a room type for every room before adding another.",
		);
		triggerShake();
		addBtnRef.current?.shake();
		showFieldError(firstIncompleteNode.id);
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
	// ── Save ──────────────────────────────────────────────────────────────────
	const handleSave = useCallback(async () => {
		if (!hasNodes) {
			setError("Add at least one entry before saving.");
			return;
		}

		if (hasIncomplete) {
			const missingName = firstIncompleteNode && !firstIncompleteNode.name.trim();
			setError(
				missingName
					? "Fill all name fields before saving."
					: "Select a room type for every room before saving.",
			);
			triggerShake();
			addBtnRef.current?.shake();
			showFieldError(firstIncompleteNode.id);
			return;
		}

		if (roomTypeRequired) {
			const leafsMissingType = nodes.filter((n) => {
				const isDataLeaf = !nodes.some((other) => other.parentId === n.id);
				const isSchemaLeaf = isLastDepthNode(n.id); // no deeper level in hierarchy
				return isDataLeaf && isSchemaLeaf && !n.category;
			});
			if (leafsMissingType.length > 0) {
				setError("Please select a room type for all rooms.");
				triggerShake();
				showFieldError(leafsMissingType[0].id);
				return;
			}
		}

		setError(null);
		setSaving(true);
		try {
			const payload = buildFinalPayload(nodes, ancestorChain);

			const res = await createSubHierarchy(payload);
			if (res?.success) {
				onSuccess?.(res);
				setTimeout(() => toastShow("Successfully Created"), 350);
			} else {
				setError(res?.message ?? "Failed to save.");
			}
		} catch (err) {
			setError(err?.message ?? "An unexpected error occurred.");
		} finally {
			setSaving(false);
		}
	}, [
		nodes,
		hasNodes,
		hasIncomplete,
		firstIncompleteNode,
		ancestorChain,
		createSubHierarchy,
		onSuccess,
		triggerShake,
		showFieldError,
		roomTypeRequired,
		isLastDepthNode,
	]);

	const Icon = () => <PlusIcon color={theme.colors.primaryBrand} />;

	if (!addAtLevel) return null;

	// When keyboard is visible the footer hides, so the list only needs
	// enough bottom padding to clear the keyboard itself.
	const scrollBottomPadding = keyboardVisible ? keyboardHeight + 32 : FOOTER_HEIGHT + 32;

	// Memoized so ScrollContext consumers don't re-render on every CreateHierarchy
	// render. All four members are already stable (useRef / useCallback with []),
	// so this value's identity never changes.
	const scrollCtx = useMemo(
		() => ({ scrollToY, currentScrollY, scrollCardIntoView, activeCardRef }),
		[scrollToY, currentScrollY, scrollCardIntoView, activeCardRef],
	);

	return (
		<ScrollContext.Provider value={scrollCtx}>
			{/* No KeyboardAvoidingView — footer hides on keyboard open instead */}
			<View
				{...elementProps("CreateHierarchy_Container")}
				style={[styles.container, { backgroundColor: theme.colors.card1 }]}
			>
				{/* HEADER */}
				<View style={styles.header}>
					<View style={[styles.headerInner, { borderBottomColor: theme.colors.divider1 }]}>
						<Text style={[styles.headerTitle, { color: theme.colors.text }]}>Create Hierarchy</Text>
						<Text style={[styles.headerSub, { color: theme.colors.textSecondary }]}>
							{parentId
								? `Under: ${ancestorChain.map((a) => a.name).join(" › ")}`
								: "Building root level of hierarchy"}
						</Text>
					</View>
				</View>

				{/* BODY */}
				<ScrollView
					ref={scrollRef}
					style={styles.body}
					contentContainerStyle={{ paddingBottom: scrollBottomPadding }}
					keyboardShouldPersistTaps="handled"
					showsVerticalScrollIndicator={false}
					keyboardDismissMode="interactive"
					onScroll={(e) => {
						currentScrollY.current = e.nativeEvent.contentOffset.y;
					}}
					scrollEventThrottle={16}
				>
					{rootNodes.map((node, index) => (
						<NodeRow
							key={node.id}
							index={index}
							totalSiblings={rootNodes.length}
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
							focusedId={focusedId}
							setFocusedId={setFocusedId}
							roomTypes={roomTypes}
							errorNodeId={errorNodeId}
							errorMessage="Only letters, numbers and _ allowed"
						/>
					))}

					<View style={{ width: "100%", marginTop: 16 }}>
						<TransparentButton
							ref={addBtnRef}
							onPress={handleAddRootNode}
							Icon={Icon}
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

				{/* FOOTER — hidden while keyboard is open */}
				{!keyboardVisible && (
					<View
						style={[
							styles.footer,
							{ borderTopColor: theme.colors.divider1, backgroundColor: theme.colors.card1 },
						]}
					>
						<TouchableOpacity
							{...elementProps("CreateHierarchy_Save_Button")}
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
								<ActivityIndicator color="#fff" size="small" />
							) : (
								<Text style={styles.saveBtnText}>Save Changes</Text>
							)}
						</TouchableOpacity>
						{onCancel && (
							<TouchableOpacity
								{...elementProps("CreateHierarchy_Cancel_Button")}
								onPress={onCancel}
								disabled={saving}
								style={[styles.cancelBtn, { borderColor: theme.colors.textSecondary }]}
							>
								<Text style={[styles.cancelText, { color: theme.colors.textSecondary }]}>Cancel</Text>
							</TouchableOpacity>
						)}
					</View>
				)}
			</View>
		</ScrollContext.Provider>
	);
};

export default CreateHierarchy;

const styles = StyleSheet.create({
	container: { flex: 1 },
	header: { paddingHorizontal: 16, paddingTop: 20, paddingBottom: 0 },
	headerInner: { borderBottomWidth: 1, paddingBottom: 12, alignItems: "center" },
	headerTitle: { fontSize: 18, fontWeight: "700" },
	headerSub: { fontSize: 12, marginTop: 4, textAlign: "center" },
	body: { flex: 1, paddingHorizontal: 16, paddingTop: 16 },
	errorBox: {
		marginTop: 14,
		borderRadius: 12,
		flexDirection: "row",
		alignItems: "center",
		padding: 12,
	},
	errorText: { fontSize: 12, marginLeft: 8, flex: 1 },
	footer: {
		position: "absolute",
		bottom: 0,
		left: 0,
		right: 0,
		flexDirection: "column",
		gap: 10,
		paddingHorizontal: 24,
		paddingVertical: 16,
		paddingBottom: Platform.OS === "ios" ? 28 : 16,
		borderTopWidth: 1,
	},
	saveBtn: {
		width: "100%",
		paddingVertical: 14,
		borderRadius: 999,
		alignItems: "center",
		justifyContent: "center",
	},
	saveBtnText: { color: "#fff", fontSize: 14, fontWeight: "600" },
	cancelBtn: {
		width: "100%",
		paddingVertical: 12,
		borderRadius: 999,
		borderWidth: 1.5,
		alignItems: "center",
		justifyContent: "center",
	},
	cancelText: { fontSize: 14, fontWeight: "600" },
});
