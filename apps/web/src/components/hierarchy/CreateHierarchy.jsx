import { useState, useCallback, useEffect, useRef, useMemo } from "react";
import { useTheme } from "@innomate/theme";
import { FONT } from "../../config/fontConfig";
import {
	buildFinalPayload,
	getDescendants,
	toastSuccess,
	useHierarchy,
	VALID_NAME_REGEX,
} from "@packages/shared";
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

// ── Depth helper ──────────────────────────────────────────────────────────────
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
	const [errorId, setErrorId] = useState(null);
	const errorTimerRef = useRef(null);

	const ancestorChainRef = useRef(ancestorChain);
	const nodesRef = useRef(nodes);

	useEffect(() => {
		nodesRef.current = nodes;
	}, [nodes]);

	useEffect(() => {
		ancestorChainRef.current = ancestorChain;
	}, [ancestorChain]);

	// ── Seed first node if levelHierarchy arrives late ──
	useEffect(() => {
		if (nodes.length === 0 && addAtLevel) {
			const firstId = uid();
			setNodes([{ id: firstId, name: "", type: addAtLevel.value, parentId: null }]);
			setAutoFocusId(firstId);
		}
	}, [addAtLevel]);

	// ── Clear error when all names filled ──
	useEffect(() => {
		if (error && !nodes.some((n) => !n.name.trim())) {
			setError(null);
		}
	}, [nodes]);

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
	const showFieldError = (id) => {
		setErrorId(id);
		if (errorTimerRef.current) clearTimeout(errorTimerRef.current);
		errorTimerRef.current = setTimeout(() => setErrorId(null), 2500);
	};
	const handleDelete = useCallback((nodeId) => {
		setNodes((prev) => {
			const toRemove = new Set([nodeId, ...getDescendants(prev, nodeId)]);
			return prev.filter((n) => !toRemove.has(n.id));
		});
	}, []);

	// ── category stored as `catagory` to match DB/mobile ──
	const handleCategoryChange = useCallback((nodeId, category) => {
		setNodes((prev) => prev.map((n) => (n.id === nodeId ? { ...n, catagory: category } : n)));
	}, []);

	const handleEdit = useCallback((nodeId, name, category) => {
		if (!VALID_NAME_REGEX.test(name)) {
			showFieldError(nodeId);
			return;
		}
		setErrorId(null);

		setNodes((prev) =>
			prev.map((n) => {
				if (n.id !== nodeId) return n;
				return {
					...n,
					name,
					...(category != null ? { catagory: category.label } : { catagory: n.catagory }),
				};
			}),
		);
	}, []);

	const handleSave = useCallback(async () => {
		const currentNodes = nodesRef.current;
		const currentAncestorChain = ancestorChainRef.current;

		// ── Validate names ──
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

		// ── Validate category for last-level nodes ──
		if (roomTypes.length > 0) {
			const missingCategory = currentNodes.filter((n) => {
				const nodeActualDepth = getNodeDepth(currentNodes, n) + addAtDepth;
				const isLast = !levelHierarchy[nodeActualDepth + 1];
				return isLast && !n.catagory?.trim();
			});

			if (missingCategory.length > 0) {
				setError(
					missingCategory.length > 1
						? "Please select a room type for all rooms."
						: `Please select a room type for "${missingCategory[0].name || "the room"}".`,
				);
				setErrorKey((k) => k + 1);
				return;
			}
		}

		setError(null);
		setSaving(true);
		const timeoutId = setTimeout(() => setSaving(false), 15000);

		try {
			const payload = buildFinalPayload(currentNodes, currentAncestorChain);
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
	}, [createSubHierarchy, onSuccess, addAtDepth, levelHierarchy, roomTypes]);

	if (!addAtLevel) return null;

	return (
		<div className="flex flex-col h-full w-full" style={{ backgroundColor: theme.colors.card1 }}>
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
					{rootNodes.map((node, idx) => (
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
							hasError={errorId === node.id}
							errorMessage="Only letters, numbers and _ allowed"
							errorId={errorId}
						/>
					))}
				</div>

				<div style={{ cursor: hasEmpty ? "not-allowed" : "pointer" }}>
					<button
						onClick={() => handleAdd(null, addAtDepth)}
						disabled={hasEmpty}
						className="mt-2 w-full flex items-center justify-center gap-2 py-2.5 rounded-2xl font-semibold transition-all border-2 border-dashed active:scale-95"
						style={{
							borderColor: hasEmpty ? theme.colors.divider1 : theme.colors.primaryBrand + "55",
							color: hasEmpty ? theme.colors.textSecondary : theme.colors.primaryBrand,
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
