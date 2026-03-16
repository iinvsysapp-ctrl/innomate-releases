import { useState, useCallback, useEffect, useRef, useMemo } from "react";
import { useTheme } from "@innomate/theme";
import { FONT } from "../../config/fontConfig";
import { toastSuccess, useHierarchy } from "@packages/shared";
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

function buildDraftChildren(draftNodes, localParentId = null) {
	return draftNodes
		.filter((n) => n.parentId === localParentId)
		.map((n) => {
			const obj = {
				name: n.name,
				type: n.type,
				...(n.category ? { catagory: n.category } : {}),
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
			_id: ancestor.id,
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

export default function CreateHierarchy({
	levelHierarchy = [],
	onSuccess,
	onCancel,
	parentId = null,
	parentDepth = null,
	roomTypes,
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

	// ── Always-fresh ref to avoid stale closure in handleSave ──
	const nodesRef = useRef(nodes);
	useEffect(() => {
		nodesRef.current = nodes;
	}, [nodes]);

	const ancestorChainRef = useRef(ancestorChain);
	useEffect(() => {
		ancestorChainRef.current = ancestorChain;
	}, [ancestorChain]);

	const rootNodes = nodes.filter((n) => n.parentId === null);
	const hasNodes = nodes.length > 0;
	const hasEmpty = nodes.some((n) => !n.name.trim());
	const titleLevel = addAtLevel?.value ?? "Node";

	// ── Clear error once all fields are filled ──
	useEffect(() => {
		if (error && !nodes.some((n) => !n.name.trim())) {
			setError(null);
		}
	}, [nodes, error]);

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

	const handleEdit = useCallback((nodeId, name, category) => {
		setNodes((prev) =>
			prev.map((n) => {
				if (n.id !== nodeId) return n;
				return {
					...n,
					name,
					...(category != null // ← was !== undefined, now checks for null too
						? { category: category.label, categoryImage: "" }
						: { category: n.category }),
				};
			}),
		);
	}, []);

	const handleSave = useCallback(async () => {
		const currentNodes = nodesRef.current; // ← always fresh
		const currentAncestorChain = ancestorChainRef.current;
		console.warn("nodes before save", JSON.stringify(currentNodes));
		const unnamed = currentNodes.filter((n) => !n.name.trim());
		if (unnamed.length) {
			setError(
				`${unnamed.length} field${unnamed.length > 1 ? "s" : ""} ${unnamed.length > 1 ? "are" : "is"} missing a name.`,
			);
			setErrorKey((k) => k + 1);
			return;
		}
		if (!currentNodes.length) {
			setError("Add at least one node before saving.");
			setErrorKey((k) => k + 1);
			return;
		}

		setError(null);
		setSaving(true);
		const timeoutId = setTimeout(() => setSaving(false), 15000); // safety fallback
		try {
			const payload = buildFinalPayload(currentNodes, currentAncestorChain);
			console.warn("payloaaaaaaaaaaaa", payload, currentNodes);
			const res = await createSubHierarchy(payload, () => {
				toastSuccess("Successfully created!");
			});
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
	}, [createSubHierarchy, onSuccess]); // ← no nodes/ancestorChain in deps, using refs

	return (
		<div className="flex flex-col h-full w-full" style={{ backgroundColor: theme.colors.card }}>
			{/* HEADER */}
			<div
				className="shrink-0 px-6  py-3 xl:py-5" // ← added pt-4
				style={{ borderBottom: `1px solid ${theme.colors.divider}` }}
			>
				<h2 className="font-bold" style={{ color: theme.colors.text, fontSize: 18 }}>
					Add {titleLevel}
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
							theme={theme}
							autoFocusId={autoFocusId}
							roomTypes={roomTypes}
							isLastLevel={!levelHierarchy[addAtDepth + 1]}
						/>
					))}
				</div>

				<div style={{ cursor: hasEmpty ? "not-allowed" : "pointer" }}>
					<button
						onClick={() => handleAdd(null, addAtDepth)}
						disabled={hasEmpty}
						className="mt-2 w-full flex items-center justify-center gap-2 py-2.5 rounded-2xl font-semibold transition-all border-2 border-dashed active:scale-95"
						style={{
							borderColor: hasEmpty ? theme.colors.divider : theme.colors.primary + "55",
							color: hasEmpty ? theme.colors.textSecondary : theme.colors.primary,
							fontSize: FONT.SECONDARY,
							backgroundColor: "transparent",
							opacity: hasEmpty ? 0.5 : 1,
							pointerEvents: hasEmpty ? "none" : "auto",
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
							backgroundColor: "#ef444415",
							color: "#ef4444",
							fontSize: FONT.SECONDARY,
							animation: "hz-shake 0.45s cubic-bezier(0.36,0.07,0.19,0.97) both",
						}}
					>
						<InfoIcon color={"#ef4444"} />
						{error}
					</div>
				)}
			</div>

			{/* FOOTER */}
			<div
				className="shrink-0 px-6 py-4 flex gap-3"
				style={{ borderTop: `1px solid ${theme.colors.divider}` }}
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
