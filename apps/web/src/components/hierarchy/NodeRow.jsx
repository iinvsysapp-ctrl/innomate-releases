import { ArrowIcon, HIERARCHY_NAME_MAX_LENGTH, PlusIcon, WarningIcon, elementProps } from "@packages/shared";
import { useEffect, useRef, useState } from "react";
import { FONT } from "../../config/fontConfig";
import DeleteIcon from "@packages/shared/src/commonAssets/icons/DeleteIcon";
import useBreakpoint from "../../hooks/useBreakpoint";

const DEPTH_COLORS = ["#C9A35F", "#B8956B", "#A08070", "#8A7878"];

// Tooltip messages per error type
const ERROR_MESSAGES = {
	name: "Only letters, numbers and _ allowed",
	duplicate: "This name already exists at this level",
	roomType: "Please select a room type",
};

const RoomChip = ({
	selectedOption,
	catOpen,
	setCatOpen,
	roomTypes,
	onSelect,
	theme,
	hasError,
}) => {
	const errorColor = theme.colors.red ?? "#E05252";
	return (
		<div
          {...elementProps("NodeRow_Container")} className="relative shrink-0">
			<button
				{...elementProps("NodeRow_Button1")}
				data-room-chip // used by showFieldError to focus this element
				onClick={() => setCatOpen((p) => !p)}
				className="flex items-center gap-1 px-2 py-1 rounded-full border whitespace-nowrap transition-all"
				style={{
					backgroundColor: hasError ? (theme.colors.redSubtleBg ?? "#FEF2F2") : "white",
					borderColor: hasError
						? errorColor
						: catOpen
							? theme.colors.primaryBrand
							: theme.colors.divider1,
					borderWidth: hasError || catOpen ? 1.5 : 1,
					fontSize: 10,
					fontWeight: "500",
					color: hasError
						? errorColor
						: selectedOption
							? theme.colors.primaryBrand
							: theme.colors.textSecondary,
					maxWidth: 110,
				}}
			>
				<span className="truncate" style={{ maxWidth: 80 }}>
					{selectedOption?.label ?? "Room type"}
				</span>
				<ArrowIcon
					direction={catOpen ? "up" : "down"}
					height={7}
					color={
						hasError
							? errorColor
							: selectedOption
								? theme.colors.primaryBrand
								: theme.colors.textSecondary
					}
				/>
			</button>

			{catOpen && (
				<div
					className="absolute z-20 mt-1 rounded-xl overflow-hidden shadow-lg"
					style={{
						right: 0,
						minWidth: 160,
						backgroundColor: theme.colors.card1,
						border: `1px solid ${theme.colors.divider1}`,
						maxHeight: 180,
						overflowY: "auto",
					}}
				>
					{roomTypes.map((opt) => (
						<button
							{...elementProps("NodeRow_Button2")}
							key={opt.value}
							onClick={() => onSelect(opt)}
							className="w-full text-left px-3 py-2.5 font-medium transition-colors"
							style={{
								fontSize: FONT.SECONDARY,
								color:
									opt.value === selectedOption?.value ? theme.colors.primaryBrand : theme.colors.text,
								backgroundColor:
									opt.value === selectedOption?.value ? theme.colors.primaryHover : "transparent",
							}}
						>
							{opt.label}
							{opt.value === selectedOption?.value && (
								<span style={{ color: theme.colors.primaryBrand, fontSize: 11, marginLeft: 6 }}>
									✓
								</span>
							)}
						</button>
					))}
				</div>
			)}
		</div>
	);
};

const NodeRow = ({
	node,
	nodes,
	depth,
	rootDepth,
	levelHierarchy,
	onCategoryChange,
	onAdd,
	onDelete,
	handleEdit,
	theme,
	autoFocusId,
	roomTypes = [],
	isLastLevel,
	errorState, // { id: string, type: "name" | "roomType" | "duplicate" } | null
	registerRef,
}) => {
	const inputRef = useRef(null);
	const cardRef = useRef(null);
	const [expanded, setExpanded] = useState(true);
	const [selectedOption, setSelectedOption] = useState(null);
	const [catOpen, setCatOpen] = useState(false);
	const [showTooltip, setShowTooltip] = useState(false);
	const tooltipTimerRef = useRef(null);

	const width = useBreakpoint();
	const isTablet = width >= 768;

	const children = nodes.filter((n) => n.parentId === node.id);
	const hasChildren = children.length > 0;
	const childLevel = levelHierarchy[depth + 1];
	const canAddChild = !!childLevel;
	const isEmpty = !node.name.trim();
	const accentColor = DEPTH_COLORS[depth % DEPTH_COLORS.length];
	const nodeIsLastLevel = isLastLevel ?? !levelHierarchy[depth + 1];
	const showRoomType = nodeIsLastLevel && roomTypes.length > 0;

	const errorColor = theme.colors.red ?? "#E05252";
	const errorBg = theme.colors.redSubtleBg ?? "#FEF2F2";

	// Derived error flags for this specific node
	const isThisNodeError = errorState?.id === node.id;
	const errorType = isThisNodeError ? errorState.type : null;
	// Card outline only for name / duplicate errors (not roomType — chip handles that)
	const cardHasError = isThisNodeError && errorType !== "roomType";
	const chipHasError = isThisNodeError && errorType === "roomType";
	const tooltipMessage = errorType ? ERROR_MESSAGES[errorType] : "";

	// ── Register DOM node ─────────────────────────────────────────────────────
	useEffect(() => {
		registerRef?.(node.id, cardRef.current);
		return () => registerRef?.(node.id, null);
	}, [node.id]); // eslint-disable-line

	// ── Auto-focus ────────────────────────────────────────────────────────────
	useEffect(() => {
		if (node.id === autoFocusId && inputRef.current) inputRef.current.focus();
	}, [node.id, autoFocusId]);

	// ── Tooltip visibility ────────────────────────────────────────────────────
	useEffect(() => {
		if (tooltipTimerRef.current) clearTimeout(tooltipTimerRef.current);
		if (isThisNodeError) {
			setShowTooltip(true);
			tooltipTimerRef.current = setTimeout(() => setShowTooltip(false), 2500);
		} else {
			setShowTooltip(false);
		}
		return () => {
			if (tooltipTimerRef.current) clearTimeout(tooltipTimerRef.current);
		};
	}, [isThisNodeError, errorType]);

	const handleSelectOption = (opt) => {
		setSelectedOption(opt);
		setCatOpen(false);
		onCategoryChange(node.id, opt.label);
		handleEdit(node.id, node.name, opt);
	};

	return (
		<div ref={cardRef} style={{ marginLeft: depth === rootDepth ? 0 : 5, position: "relative" }}>
			{/* Tooltip — correct message per error type */}
			{showTooltip && tooltipMessage && (
				<div
					style={{
						position: "absolute",
						bottom: "calc(100% - 12px)",
						left: 12,
						zIndex: 9999,
						display: "flex",
						flexDirection: "column",
						alignItems: "flex-start",
						animation: "tooltipFadeIn 0.15s ease",
						pointerEvents: "none",
					}}
				>
					<div
						style={{
							background: errorBg,
							border: `0.5px solid ${errorColor}`,
							borderRadius: 8,
							padding: "5px 10px",
							fontSize: 12,
							color: errorColor,
							whiteSpace: "nowrap",
							display: "flex",
							alignItems: "center",
							gap: 6,
						}}
					>
						<WarningIcon />
						<span style={{ fontSize: 10 }}>{tooltipMessage}</span>
					</div>
					{/* Caret pointing down */}
					<div
						style={{
							marginLeft: 14,
							width: 0,
							height: 0,
							borderLeft: "5px solid transparent",
							borderRight: "5px solid transparent",
							borderTop: `5px solid ${errorColor}`,
						}}
					/>
				</div>
			)}

			{/* Card */}
			<div
				className="group flex items-start gap-2 rounded-[36px] px-3 py-2.5 mb-1 transition-all"
				style={{
					backgroundColor: theme.colors.background,
					outline: cardHasError ? `1.5px solid ${errorColor}` : "1.5px solid transparent",
					outlineOffset: 0,
				}}
			>
				{/* Chevron */}
				<button
					{...elementProps("NodeRow_Button3")}
					onClick={() => setExpanded((p) => !p)}
					className="shrink-0 h-5 mt-1.5 flex items-center cursor-pointer justify-center"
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
								style={{ backgroundColor: accentColor + "22", color: accentColor, fontSize: 10 }}
							>
								{node.type}
							</span>
							<div className="flex flex-1 min-w-0 flex-row items-center gap-2">
								<input
									{...elementProps("NodeRow_Input1")}
									ref={inputRef}
									type="text"
									value={node.name}
									onChange={(e) => handleEdit(node.id, e.target.value, selectedOption ?? undefined)}
									placeholder={`Enter ${node.type} name…`}
									maxLength={HIERARCHY_NAME_MAX_LENGTH}
									className="flex-1 min-w-0 bg-transparent h-8 outline-none font-medium rounded-xl px-2 transition-all"
									style={{
										color: theme.colors.text,
										fontSize: FONT.BASE,
										border: "none",
										caretColor: theme.colors.text,
									}}
								/>
								{showRoomType && (
									<RoomChip
										selectedOption={selectedOption}
										catOpen={catOpen}
										setCatOpen={setCatOpen}
										roomTypes={roomTypes}
										onSelect={handleSelectOption}
										theme={theme}
										hasError={chipHasError}
									/>
								)}
							</div>
						</div>
					) : (
						<div className="flex flex-col items-start gap-0">
							<span
								className="font-bold rounded-full whitespace-nowrap"
								style={{ color: accentColor, fontSize: 10 }}
							>
								{node.type}
							</span>
							<div className="flex w-full flex-row items-center gap-2 min-w-0">
								<input
									{...elementProps("NodeRow_Input2")}
									ref={inputRef}
									type="text"
									value={node.name}
									onChange={(e) => handleEdit(node.id, e.target.value, selectedOption ?? undefined)}
									placeholder={`Enter ${node.type} name…`}
									maxLength={HIERARCHY_NAME_MAX_LENGTH}
									className="flex-1 min-w-0 bg-transparent outline-none font-medium rounded-xl px-2 transition-all"
									style={{
										color: theme.colors.text,
										fontSize: FONT.BASE,
										border: "none",
										caretColor: theme.colors.text,
									}}
								/>
								{showRoomType && (
									<RoomChip
										selectedOption={selectedOption}
										catOpen={catOpen}
										setCatOpen={setCatOpen}
										roomTypes={roomTypes}
										onSelect={handleSelectOption}
										theme={theme}
										hasError={chipHasError}
									/>
								)}
							</div>
						</div>
					)}
				</div>

				{/* Actions */}
				<div className="flex items-center gap-1 mt-1 opacity-100 xl:opacity-0 xl:group-hover:opacity-100 transition-opacity shrink-0">
					{canAddChild && (
						<div style={{ pointerEvents: isEmpty ? "none" : "auto" }}>
							<button
								{...elementProps("NodeRow_Button4")}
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
						{...elementProps("NodeRow_Button5")}
						onClick={() => onDelete(node.id)}
						className="w-6 h-6 cursor-pointer rounded-full flex items-center justify-center transition-all active:scale-95"
						style={{ backgroundColor: theme.colors.redSubtleBg }}
					>
						<DeleteIcon height={15} color={theme.colors.redLight} />
					</button>
				</div>
			</div>

			{/* Children */}
			{expanded && hasChildren && (
				<div
					className="relative ml-8 lg:ml-8"
					style={{ borderLeft: `1.5px solid ${theme.colors.divider1}`, paddingLeft: 6 }}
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
							onCategoryChange={onCategoryChange}
							theme={theme}
							autoFocusId={autoFocusId}
							roomTypes={roomTypes}
							errorState={errorState}
							registerRef={registerRef}
						/>
					))}
				</div>
			)}
		</div>
	);
};

export default NodeRow;
