import React from "react";
import { elementProps } from "@packages/shared";

const ChildHierarchyRow = () => {
	const inputRef = useRef(null);
	const [expanded, setExpanded] = useState(true);
	const children = nodes.filter((n) => n.parentId === node.id);
	const hasChildren = children.length > 0;
	const childLevel = levelHierarchy[depth + 1];
	const canAddChild = !!childLevel;
	const accentColor = DEPTH_COLORS[depth % DEPTH_COLORS.length];

	useEffect(() => {
		if (node.id === autoFocusId && inputRef.current) {
			inputRef.current.focus();
		}
	}, [node.id, autoFocusId]);

	return (
		<div
          {...elementProps("ChildHierarchyRow_Container")} style={{ marginLeft: depth === 0 ? 0 : 20 }}>
			<div
				className="group flex items-center gap-2 rounded-2xl px-3 py-2.5 mb-1 transition-all"
				style={{ backgroundColor: theme.colors.background }}
			>
				<button
					{...elementProps("ChildHierarchyRow_Button1")}
					onClick={() => setExpanded((p) => !p)}
					className="shrink-0 w-5 h-5 flex items-center justify-center"
					style={{
						opacity: hasChildren ? 1 : 0,
						pointerEvents: hasChildren ? "auto" : "none",
						color: theme.colors.textSecondary,
					}}
				>
					<ChevronIcon open={expanded} />
				</button>

				<span
					className="shrink-0 font-bold px-2 py-0.5 rounded-full whitespace-nowrap"
					style={{ backgroundColor: accentColor + "22", color: accentColor, fontSize: 10 }}
				>
					{node.type}
				</span>

				<input
					{...elementProps("ChildHierarchyRow_Input")}
					ref={inputRef}
					type="text"
					value={node.name}
					onChange={(e) => onRename(node.id, e.target.value)}
					placeholder={`${node.type} name…`}
					className="flex-1 min-w-0 bg-transparent outline-none font-medium"
					style={{ color: theme.colors.text, fontSize: FONT.BODY, border: "none" }}
				/>

				<div className="flex items-center gap-1 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity shrink-0">
					{canAddChild && (
						<button
							{...elementProps("ChildHierarchyRow_Button2")}
							onClick={() => onAdd(node.id, depth + 1)}
							className="flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold transition-all active:scale-95 whitespace-nowrap"
							style={{ backgroundColor: accentColor + "22", color: accentColor, fontSize: 10 }}
						>
							<PlusIcon />
							{childLevel.value}
						</button>
					)}

					<button
						{...elementProps("ChildHierarchyRow_Button3")}
						onClick={() => onDelete(node.id)}
						className="w-6 h-6 rounded-full flex items-center justify-center transition-all active:scale-95"
						style={{ color: "#ef4444", backgroundColor: "#ef444415" }}
					>
						<TrashIcon size={13} />
					</button>
				</div>
			</div>

			{expanded && hasChildren && (
				<div
					className="relative"
					style={{ borderLeft: `1.5px solid ${theme.colors.divider1}`, marginLeft: 14 }}
				>
					{children.map((child) => (
						<NodeRow
							key={child.id}
							node={child}
							nodes={nodes}
							depth={depth + 1}
							levelHierarchy={levelHierarchy}
							onAdd={onAdd}
							onDelete={onDelete}
							onRename={onRename}
							theme={theme}
							autoFocusId={autoFocusId}
						/>
					))}
				</div>
			)}
		</div>
	);
};

export default ChildHierarchyRow;
