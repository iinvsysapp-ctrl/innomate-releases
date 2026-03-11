import { useState, useCallback, useEffect, useRef, useMemo } from "react";
import { useTheme } from "@innomate/theme";
import { FONT } from "../../config/fontConfig";
import { useHierarchy } from "@packages/shared";
import { PlusIcon, SpinnerIcon } from "@packages/shared/src/commonAssets";
import NodeRow from "./NodeRow";

let _uid = 0;
const uid = () => `draft_${++_uid}`;

function buildDraftChildren(draftNodes, localParentId = null) {
	return draftNodes
		.filter((n) => n.parentId === localParentId)
		.map((n) => {
			const obj = {
				// NO id field — these are new nodes, server will assign ids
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
			_id: ancestor.id, // real server id — always present on ancestors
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
			console.warn("payload created", payload);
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
		<div className="flex flex-col h-full w-full" style={{ backgroundColor: theme.colors.card }}>
			{/* HEADER */}
			<div
				className="shrink-0 px-6 pt-5 pb-4"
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
							onRename={handleRename}
							theme={theme}
							autoFocusId={autoFocusId}
						/>
					))}
				</div>

				<button
					onClick={() => handleAdd(null, addAtDepth)}
					disabled={hasEmpty}
					className="mt-2 w-full flex items-center justify-center gap-2 py-2.5 rounded-2xl font-semibold transition-all active:scale-95 border-2 border-dashed"
					style={{
						borderColor: hasEmpty ? theme.colors.divider : theme.colors.primary + "55",
						color: hasEmpty ? theme.colors.textSecondary : theme.colors.primary,
						fontSize: FONT.SECONDARY,
						backgroundColor: "transparent",
						cursor: hasEmpty ? "not-allowed" : "pointer",
						opacity: hasEmpty ? 0.5 : 1,
					}}
				>
					<PlusIcon />
					Add another {titleLevel}
				</button>

				{error && (
					<div
						className="mt-4 flex items-center gap-2 px-4 py-3 rounded-2xl"
						style={{ backgroundColor: "#ef444415", color: "#ef4444", fontSize: FONT.SECONDARY }}
					>
						<svg width="14" height="14" viewBox="0 0 14 14" fill="none">
							<circle cx="7" cy="7" r="6" stroke="#ef4444" strokeWidth="1.4" />
							<path d="M7 4v3.5M7 9.5v.5" stroke="#ef4444" strokeWidth="1.4" strokeLinecap="round" />
						</svg>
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
					<button
						onClick={onCancel}
						disabled={saving}
						className="flex-1 py-3 rounded-full font-semibold transition-all active:scale-95"
						style={{
							border: `1.5px solid ${theme.colors.divider}`,
							color: theme.colors.textSecondary,
							fontSize: FONT.BODY,
							backgroundColor: "transparent",
						}}
					>
						Cancel
					</button>
				)}
				<button
					onClick={handleSave}
					disabled={saving || !hasNodes}
					className="flex-1 flex items-center justify-center gap-2 py-3 rounded-full font-semibold transition-all active:scale-95"
					style={{
						background:
							saving || !hasNodes
								? theme.colors.divider
								: `linear-gradient(135deg, ${theme.colors.primary}, #c8912a)`,
						color: saving || !hasNodes ? theme.colors.textSecondary : "#fff",
						fontSize: FONT.BODY,
						cursor: saving || !hasNodes ? "not-allowed" : "pointer",
					}}
				>
					{saving ? (
						<>
							<SpinnerIcon /> Saving…
						</>
					) : (
						"Save Changes"
					)}
				</button>
			</div>
		</div>
	);
}
