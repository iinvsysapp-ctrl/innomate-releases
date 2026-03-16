import { ArrowIcon, HIERARCHY_NAME_MAX_LENGTH, PlusIcon } from "@packages/shared";
import { useEffect, useRef, useState } from "react";
import { FONT } from "../../config/fontConfig";
import DeleteIcon from "@packages/shared/src/commonAssets/icons/DeleteIcon";
import useBreakpoint from "../../hooks/useBreakpoint";

const DEPTH_COLORS = ["#C9A35F", "#B8956B", "#A08070", "#8A7878"];

const NodeRow = ({
	node,
	nodes,
	depth,
	rootDepth,
	levelHierarchy,
	onAdd,
	onDelete,
	handleEdit,
	theme,
	autoFocusId,
	roomTypes = [],
	isLastLevel,
}) => {
	const inputRef = useRef(null);
	const [expanded, setExpanded] = useState(true);
	const [selectedOption, setSelectedOption] = useState(null);
	const [catOpen, setCatOpen] = useState(false);
	const width = useBreakpoint();
	const isTablet = width >= 768;

	const children = nodes.filter((n) => n.parentId === node.id);
	const hasChildren = children.length > 0;
	const childLevel = levelHierarchy[depth + 1];
	const canAddChild = !!childLevel;
	const isEmpty = !node.name.trim();
	const accentColor = DEPTH_COLORS[depth % DEPTH_COLORS.length];
	const nodeIsLastLevel = isLastLevel ?? !levelHierarchy[depth + 1];

	useEffect(() => {
		if (node.id === autoFocusId && inputRef.current) inputRef.current.focus();
	}, [node.id, autoFocusId]);

	const handleSelectOption = (opt) => {
		setSelectedOption(opt);
		setCatOpen(false);
		handleEdit(node.id, node.name, opt);
	};

	return (
		<div style={{ marginLeft: depth === rootDepth ? 0 : 20 }}>
			{/* ── Main row ── */}
			<div
				className="group flex items-start gap-2 rounded-2xl px-3 py-2.5 mb-1 transition-all"
				style={{ backgroundColor: theme.colors.background }}
			>
				{/* Chevron */}
				<button
					onClick={() => setExpanded((p) => !p)}
					className="shrink-0 h-5 mt-1.5 flex items-center justify-center"
					style={{
						opacity: hasChildren ? 1 : 0,
						pointerEvents: hasChildren ? "auto" : "none",
						color: theme.colors.textSecondary,
					}}
				>
					<ArrowIcon
						direction={expanded ? "down" : "right"}
						color={theme.colors.textSecondary}
						height={10}
					/>
				</button>

				{/* Center */}
				<div className="flex flex-1 min-w-0 flex-col gap-1.5">
					{isTablet ? (
						<div className="flex flex-row items-center gap-2">
							<span
								className="shrink-0 font-bold px-2 py-0.5 rounded-full whitespace-nowrap"
								style={{
									backgroundColor: accentColor + "22",
									color: accentColor,
									fontSize: 10,
								}}
							>
								{node.type}
							</span>
							<input
								ref={inputRef}
								type="text"
								value={node.name}
								onChange={(e) => handleEdit(node.id, e.target.value, selectedOption ?? undefined)}
								placeholder={`Enter ${node.type} name…`}
								maxLength={HIERARCHY_NAME_MAX_LENGTH}
								className="flex-1 min-w-0 bg-transparent h-8 outline-none font-medium"
								style={{
									color: theme.colors.text,
									fontSize: FONT.BASE,
									border: "none",
									caretColor: theme.colors.text,
								}}
							/>
						</div>
					) : (
						<div className="flex flex-col items-start gap-0">
							<span
								className="font-bold rounded-full whitespace-nowrap"
								style={{ color: accentColor, fontSize: 10 }}
							>
								{node.type}
							</span>
							<input
								ref={inputRef}
								type="text"
								value={node.name}
								onChange={(e) => handleEdit(node.id, e.target.value, selectedOption ?? undefined)}
								placeholder={`Enter ${node.type} name…`}
								className="w-full bg-transparent outline-none font-medium"
								style={{
									color: theme.colors.text,
									fontSize: FONT.BASE,
									border: "none",
									caretColor: theme.colors.text,
								}}
							/>
						</div>
					)}

					{/* Room type dropdown — last level only */}
					{nodeIsLastLevel && roomTypes.length > 0 && (
						<div className="relative">
							<button
								onClick={() => setCatOpen((p) => !p)}
								className="w-full flex items-center justify-between rounded-xl px-3 py-2 transition-all text-left"
								style={{
									backgroundColor: theme.colors.card,
									border: `1.5px solid ${catOpen ? theme.colors.primary : theme.colors.divider}`,
									fontSize: FONT.SECONDARY,
									color: selectedOption ? theme.colors.text : theme.colors.textSecondary,
								}}
							>
								<span>{selectedOption?.label ?? "Select room type…"}</span>
								<ArrowIcon
									direction={catOpen ? "up" : "down"}
									height={10}
									color={theme.colors.textSecondary}
								/>
							</button>

							{catOpen && (
								<div
									className="absolute z-20 mt-1 w-full rounded-xl overflow-hidden shadow-lg"
									style={{
										backgroundColor: theme.colors.card,
										border: `1px solid ${theme.colors.divider}`,
										maxHeight: 180,
										overflowY: "auto",
									}}
								>
									{roomTypes.map((opt) => (
										<button
											key={opt.value}
											onClick={() => handleSelectOption(opt)}
											className="w-full text-left px-3 py-2.5 font-medium transition-colors"
											style={{
												fontSize: FONT.SECONDARY,
												color:
													opt.value === selectedOption?.value ? theme.colors.primary : theme.colors.text,
												backgroundColor:
													opt.value === selectedOption?.value ? theme.colors.primaryHover : "transparent",
											}}
										>
											{opt.label}
										</button>
									))}
								</div>
							)}
						</div>
					)}
				</div>

				{/* Actions */}
				<div className="flex items-center gap-1 mt-1 opacity-100 xl:opacity-0 xl:group-hover:opacity-100 transition-opacity shrink-0">
					{canAddChild && (
						<div style={{ pointerEvents: isEmpty ? "none" : "auto" }}>
							<button
								onClick={() => onAdd(node.id, depth + 1)}
								disabled={isEmpty}
								className="flex items-center gap-1 px-2 py-1 rounded-full cursor-pointer font-semibold transition-all active:scale-95 whitespace-nowrap"
								style={{
									backgroundColor: isEmpty ? "transparent" : accentColor + "22",
									color: accentColor,
									fontSize: 10,
									opacity: isEmpty ? 0.35 : 1,
								}}
							>
								<PlusIcon />
								{childLevel.value}
							</button>
						</div>
					)}
					<button
						onClick={() => onDelete(node.id)}
						className="w-6 h-6 cursor-pointer rounded-full flex items-center justify-center transition-all active:scale-95"
						style={{ backgroundColor: theme.colors.icon.cancelIconbg }}
					>
						<DeleteIcon height={15} color={theme.colors.icon.deleteIconColor} />
					</button>
				</div>
			</div>

			{/* Children */}
			{expanded && hasChildren && (
				<div
					className="relative ml-8 lg:ml-14"
					style={{
						borderLeft: `1.5px solid ${theme.colors.divider}`,
						paddingLeft: 6,
					}}
				>
					{children.map((child) => (
						<NodeRow
							key={child.id}
							node={child}
							nodes={nodes}
							depth={depth + 1}
							rootDepth={rootDepth}
							levelHierarchy={levelHierarchy}
							onAdd={onAdd}
							onDelete={onDelete}
							handleEdit={handleEdit}
							theme={theme}
							autoFocusId={autoFocusId}
							roomTypes={roomTypes}
						/>
					))}
				</div>
			)}
		</div>
	);
};

export default NodeRow;
