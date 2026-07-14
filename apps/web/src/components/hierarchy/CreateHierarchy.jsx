import { useState, useCallback, useEffect, useRef, useMemo } from "react";
import { useTheme } from "@innomate/theme";
import { FONT } from "../../config/fontConfig";
import { buildFinalPayload, getDescendants, toastSuccess, useHierarchy, VALID_NAME_REGEX, elementProps } from "@packages/shared";
import {
	InfoIcon,
	PlusIcon,
	SpinnerIcon as SpinnerSvg,
} from "@packages/shared/src/commonAssets";
import NodeRow from "./NodeRow";
import TransparentButton from "../../utils/TransparentButton";
import Button from "../../utils/Button";

let _uid = 0;
const uid = () => `draft_${++_uid}`;

const getNodeDepth = (nodes, node) => {
	let depth = 0;
	let current = node;
	while (current.parentId !== null) {
		const parent = nodes.find((n) => n.id === current.parentId);
		if (!parent) break;
		depth++;
		current = parent;
	}
	return depth;
};

/**
 * getSiblings — returns all nodes that share the same parentId as the given node,
 * excluding the node itself.
 */
const getSiblings = (nodes, node) =>
	nodes.filter((n) => n.id !== node.id && n.parentId === node.parentId);

/**
 * findDuplicateNameNode
 *
 * Given a list of nodes, finds the first node whose name (trimmed, lowercase)
 * matches a sibling's name. Returns that node or null.
 */
const findDuplicateNameNode = (nodes) => {
	for (const node of nodes) {
		if (!node.name.trim()) continue;
		const siblings = getSiblings(nodes, node);
		const isDupe = siblings.some(
			(s) => s.name.trim().toLowerCase() === node.name.trim().toLowerCase(),
		);
		if (isDupe) return node;
	}
	return null;
};

export default function CreateHierarchy({
	levelHierarchy = [],
	onSuccess,
	onCancel,
	parentId = null,
	parentDepth = null,
	roomTypes = [],
	ancestorChain = [],
}) {
	const { theme } = useTheme();
	const { createSubHierarchy } = useHierarchy();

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
	const [errorKey, setErrorKey] = useState(0);

	/**
	 * errorState: { id: string, type: "name" | "roomType" | "duplicate" }
	 *
	 * - "name"      → invalid characters typed
	 * - "roomType"  → last-level node missing room type selection
	 * - "duplicate" → sibling already has the same name
	 *
	 * NodeRow uses errorState.type to show the correct tooltip message.
	 */
	const [errorState, setErrorState] = useState(null); // { id, type }
	const errorTimerRef = useRef(null);

	const nodeRefMap = useRef({});
	const ancestorChainRef = useRef(ancestorChain);
	const nodesRef = useRef(nodes);

	useEffect(() => {
		nodesRef.current = nodes;
	}, [nodes]);
	useEffect(() => {
		ancestorChainRef.current = ancestorChain;
	}, [ancestorChain]);

	useEffect(() => {
		if (nodes.length === 0 && addAtLevel) {
			const firstId = uid();
			setNodes([{ id: firstId, name: "", type: addAtLevel.value, parentId: null }]);
			setAutoFocusId(firstId);
		}
	}, [addAtLevel]);

	useEffect(() => {
		if (error && !nodes.some((n) => !n.name.trim())) setError(null);
	}, [nodes]);

	const rootNodes = nodes.filter((n) => n.parentId === null);
	const hasNodes = nodes.length > 0;
	const hasEmpty = nodes.some((n) => !n.name.trim());
	const hasSameName = useMemo(() => {
		return nodes.some((node) => {
			if (!node.name.trim()) return false;
			const siblings = getSiblings(nodes, node);
			return siblings.some((s) => s.name.trim().toLowerCase() === node.name.trim().toLowerCase());
		});
	}, [nodes]);
	const hasMissingRoomType = nodes.some((n) => {
		const nodeDepth = getNodeDepth(nodes, n) + addAtDepth;
		const isDataLeaf = !nodes.some((other) => other.parentId === n.id);
		const isSchemaLeaf = !levelHierarchy[nodeDepth + 1]; // no deeper level in hierarchy
		return isDataLeaf && isSchemaLeaf && roomTypes.length > 0 && !n.catagory?.trim();
	});
	const titleLevel = addAtLevel?.value ?? "Node";

	// ── showFieldError ────────────────────────────────────────────────────────
	const showFieldError = useCallback((id, type = "name") => {
		setErrorState({ id, type });
		if (errorTimerRef.current) clearTimeout(errorTimerRef.current);
		errorTimerRef.current = setTimeout(() => setErrorState(null), 2500);

		const el = nodeRefMap.current[id];
		if (el) {
			el.scrollIntoView({ behavior: "smooth", block: "center" });
			setTimeout(() => {
				// For name/duplicate errors focus the input; for roomType focus the chip button
				const target =
					type === "roomType" ? el.querySelector("[data-room-chip]") : el.querySelector("input");
				target?.focus();
			}, 350);
		}
	}, []);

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

	const handleEdit = useCallback(
		(nodeId, name, category) => {
			// 1. Character validation
			if (!VALID_NAME_REGEX.test(name)) {
				showFieldError(nodeId, "name");
				return;
			}

			// 2. Tentatively update then check for duplicate siblings
			const updatedNodes = nodesRef.current.map((n) => {
				if (n.id !== nodeId) return n;
				return {
					...n,
					name,
					...(category != null ? { catagory: category.label } : { catagory: n.catagory }),
				};
			});

			const dupeNode = updatedNodes.find((n) => {
				if (n.id !== nodeId) return false;
				const siblings = getSiblings(updatedNodes, n);
				return (
					n.name.trim() &&
					siblings.some((s) => s.name.trim().toLowerCase() === n.name.trim().toLowerCase())
				);
			});

			if (dupeNode) {
				// Still apply the change so the user sees what they typed,
				// but flag it as a duplicate immediately
				setNodes(updatedNodes);
				showFieldError(nodeId, "duplicate");
				return;
			}

			// 3. Clear any error for this node and apply
			setErrorState((prev) => (prev?.id === nodeId ? null : prev));
			setNodes(updatedNodes);
		},
		[showFieldError],
	);

	const handleSave = useCallback(async () => {
		const currentNodes = nodesRef.current;
		const currentAncestorChain = ancestorChainRef.current;

		// ── Empty name check ──
		const unnamed = currentNodes.filter((n) => !n.name.trim());
		if (unnamed.length) {
			setError(
				`${unnamed.length} field${unnamed.length > 1 ? "s" : ""} ${unnamed.length > 1 ? "are" : "is"} missing a name.`,
			);
			setErrorKey((k) => k + 1);
			showFieldError(unnamed[0].id, "name");
			return;
		}

		if (!currentNodes.length) {
			setError("Add at least one node before saving.");
			setErrorKey((k) => k + 1);
			return;
		}

		// ── Duplicate sibling name check ──
		const dupeNode = findDuplicateNameNode(currentNodes);
		if (dupeNode) {
			setError(
				`"${dupeNode.name.trim()}" already exists at this level. Each name must be unique.`,
			);
			setErrorKey((k) => k + 1);
			showFieldError(dupeNode.id, "duplicate");
			return;
		}

		// ── Room type check ──
		if (roomTypes.length > 0) {
			const missingCategory = currentNodes.filter((n) => {
				const nodeActualDepth = getNodeDepth(currentNodes, n) + addAtDepth;
				const isDataLeaf = !currentNodes.some((other) => other.parentId === n.id);
				const isSchemaLeaf = !levelHierarchy[nodeActualDepth + 1]; // no deeper level in hierarchy
				return isDataLeaf && isSchemaLeaf && !n.catagory?.trim();
			});
			if (missingCategory.length > 0) {
				setError(
					missingCategory.length > 1
						? "Please select a room type for all rooms."
						: `Please select a room type for "${missingCategory[0].name || "the room"}".`,
				);
				setErrorKey((k) => k + 1);
				showFieldError(missingCategory[0].id, "roomType");
				return;
			}
		}

		setError(null);
		setSaving(true);
		const timeoutId = setTimeout(() => setSaving(false), 15000);
		try {
			const payload = buildFinalPayload(currentNodes, currentAncestorChain);
			const res = await createSubHierarchy(payload, () => toastSuccess("Successfully created!"));
			if (res?.success) {
				onSuccess?.(res);
			} else {
				setError(res?.message ?? "Failed to save hierarchy.");
			}
		} catch (err) {
			setError(err?.message ?? "An unexpected error occurred.");
		} finally {
			clearTimeout(timeoutId);
			setSaving(false);
		}
	}, [createSubHierarchy, onSuccess, addAtDepth, levelHierarchy, roomTypes, showFieldError]);
	const disableAdd = hasEmpty || hasMissingRoomType || hasSameName;
	if (!addAtLevel) return null;

	return (
		<div
          {...elementProps("CreateHierarchy_Container")} className="flex flex-col h-full w-full" style={{ backgroundColor: theme.colors.card1 }}>
			{/* HEADER */}
			<div
				className="shrink-0 px-6 py-3 xl:py-5"
				style={{ borderBottom: `1px solid ${theme.colors.divider1}` }}
			>
				<h2 className="font-bold" style={{ color: theme.colors.text, fontSize: 18 }}>
					Add Hierarchy
				</h2>
				<p
					className="mt-0.5"
					style={{ color: theme.colors.textSecondary, fontSize: FONT.SECONDARY }}
				>
					{parentId
						? `Under: ${ancestorChain.map((a) => a.name).join(" › ")}`
						: "Building root level of hierarchy"}
				</p>
			</div>

			{/* BODY */}
			<div className="flex-1 overflow-y-auto min-h-0 px-6 py-4">
				<div>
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
							handleEdit={handleEdit}
							onCategoryChange={handleCategoryChange}
							theme={theme}
							autoFocusId={autoFocusId}
							roomTypes={roomTypes}
							isLastLevel={!levelHierarchy[addAtDepth + 1]}
							errorState={errorState}
							registerRef={(id, el) => {
								if (el) nodeRefMap.current[id] = el;
								else delete nodeRefMap.current[id];
							}}
						/>
					))}
				</div>

				<div style={{ cursor: disableAdd ? "not-allowed" : "pointer" }}>
					<button
						{...elementProps("CreateHierarchy_Button")}
						onClick={() => {
							if (hasEmpty) {
								const firstEmpty = nodes.find((n) => !n.name.trim());
								showFieldError(firstEmpty.id, "name");
								return;
							}

							if (hasMissingRoomType) {
								const firstMissing = nodes.find((n) => {
									const nodeDepth = getNodeDepth(nodes, n) + addAtDepth;
									const isLast = !levelHierarchy[nodeDepth + 1];
									return isLast && !n.catagory?.trim();
								});
								showFieldError(firstMissing.id, "roomType");
								return;
							}

							handleAdd(null, addAtDepth);
						}}
						disabled={disableAdd}
						className="mt-2 w-full flex items-center justify-center gap-2 py-2.5 rounded-2xl font-semibold transition-all border-2 border-dashed active:scale-95"
						style={{
							borderColor: disableAdd ? theme.colors.divider1 : theme.colors.primaryBrand + "55",
							color: disableAdd ? theme.colors.textSecondary : theme.colors.primaryBrand,
							fontSize: FONT.SECONDARY,
							backgroundColor: "transparent",
							opacity: disableAdd ? 0.5 : 1,
							pointerEvents: disableAdd ? "none" : "auto",
						}}
					>
						<PlusIcon />
						Add another {titleLevel}
					</button>
				</div>

				{error && (
					<div
						key={errorKey}
						className="mt-4 flex items-center gap-2 px-4 py-3 rounded-2xl"
						style={{
							backgroundColor: theme.colors.redSubtleBg,
							color: theme.colors.redLight,
							fontSize: FONT.SECONDARY,
							animation: "hz-shake 0.45s cubic-bezier(0.36,0.07,0.19,0.97) both",
						}}
					>
						<InfoIcon color="#ef4444" />
						{error}
					</div>
				)}
			</div>

			{/* FOOTER */}
			<div
				className="shrink-0 px-6 py-4 flex gap-3"
				style={{ borderTop: `1px solid ${theme.colors.divider1}` }}
			>
				{onCancel && (
					<div className="flex-1">
						<TransparentButton onClick={onCancel} disabled={saving} title="Cancel" />
					</div>
				)}
				<div className="flex-1">
					<Button
						onClick={handleSave}
						disabled={saving || !hasNodes}
						Icon={saving ? () => <SpinnerSvg /> : null}
						title={saving ? "Saving…" : "Save Changes"}
					/>
				</div>
			</div>
		</div>
	);
}