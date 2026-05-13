import React, { useMemo, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { getCountLabel, toBadge, elementProps } from "@packages/shared";
import { useTheme } from "@innomate/theme";

const BASE = -30;
const DASH_W = 20;
const GAP = 8;
const CHEVRON_HALF = 9;
const INDENT = DASH_W + GAP + CHEVRON_HALF;
const ROW_MID = 34;

function NodeCheckbox({ checked, indeterminate, onChange, theme }) {
	const ref = useRef(null);
	const primary = theme?.colors?.primaryBrand || "#c9a35f";

	useEffect(() => {
		if (ref.current) ref.current.indeterminate = Boolean(indeterminate);
	}, [indeterminate]);

	return (
		<label className="relative h-4 w-4 shrink-0 cursor-pointer">
			{/* hidden native input — keeps accessibility + form behaviour */}
			<input
				{...elementProps("TreeNodeRow_Checkbox_Input")}
				ref={ref}
				type="checkbox"
				checked={checked}
				onChange={onChange}
				className="sr-only"
			/>

			{/* custom visual */}
			<span
				className="absolute inset-0 rounded flex items-center justify-center border transition-colors"
				style={{
					backgroundColor: checked || indeterminate ? primary : "transparent",
					borderColor: checked || indeterminate ? primary : theme.colors.textPrimary, // stone-300
				}}
			>
				{/* checkmark */}
				{checked && !indeterminate && (
					<svg viewBox="0 0 10 8" className="w-2.5 h-2.5" fill="none">
						<path
							d="M1 4l3 3 5-6"
							stroke="white"
							strokeWidth="1.8"
							strokeLinecap="round"
							strokeLinejoin="round"
						/>
					</svg>
				)}

				{/* indeterminate dash */}
				{indeterminate && (
					<svg viewBox="0 0 10 2" className="w-2.5 h-0.5" fill="none">
						<path d="M1 1h8" stroke="white" strokeWidth="1.8" strokeLinecap="round" />
					</svg>
				)}
			</span>
		</label>
	);
}

export default function TreeNodeRow({
	node,
	level,
	childrenNodes,
	selectionState,
	onToggleExpand,
	onToggleCheck,
	isLoading,
	childHeading,
	childCount,
	childGroups,
}) {
	const hasChildren = node?.leaf === false;
	const { theme } = useTheme();
	const countLabel = useMemo(() => getCountLabel(node), [node]);
	const rowOffset = useMemo(() => level * INDENT + BASE, [level]);
	const rowStyle = useMemo(
		() => ({
			marginLeft: `${rowOffset}px`,
		}),
		[rowOffset],
	);
	const connectorLeft = useMemo(() => (level + 1) * INDENT + BASE, [level]);
	const isSelectedDevice = Boolean(node?.isDevice && selectionState?.checked);

	return (
		<motion.div layout className="rounded-xl relative">
			{node.expanded && hasChildren && (
				<div
          {...elementProps("TreeNodeRow_Container")}
					className="absolute w-px  pointer-events-none z-10"
					style={{
						left: connectorLeft,
						top: ROW_MID,
						bottom: 0,
						backgroundColor: theme.colors.divider1,
					}}
				/>
			)}

			<div
				className={`relative  flex items-center justify-between pr-3 py-2.5 rounded-2xl  transition-colors`}
				style={rowStyle}
			>
				{isSelectedDevice && (
					<div
						className="absolute inset-y-0 right-0 w-[95%] rounded-full bg-[#F8F6F2] pointer-events-none"
						style={{ backgroundColor: theme.colors.primaryBrand + "30" }}
					/>
				)}

				<div className="flex items-center z-20 gap-2 min-w-0">
					{level > -1 ? (
						<span
							className="w-5 h-px shrink-0 "
							style={{ backgroundColor: theme.colors.divider1 }}
						/>
					) : (
						<span className="w-5 shrink-0" />
					)}
					{hasChildren ? (
						<button
							{...elementProps("TreeNodeRow_ToggleExpand_Button")}
							type="button"
							onClick={onToggleExpand}
							className="shrink-0 text-stone-500 rounded-full p-0.5 hover:bg-stone-100 transition-colors"
						>
							<motion.span
								animate={{ rotate: node.expanded ? 0 : -90 }}
								transition={{ duration: 0.2 }}
								className="block"
							>
								<ChevronDown size={14} />
							</motion.span>
						</button>
					) : (
						<span className="w-4.5 shrink-0" />
					)}

					<NodeCheckbox
						checked={selectionState.checked}
						indeterminate={selectionState.indeterminate}
						onChange={(e) => onToggleCheck(e.target.checked)}
						theme={theme}
					/>

					<div
						style={{ color: "#FFFFFF", backgroundColor: theme.colors.primaryBrand }}
						className="w-7 h-7 z-20 shrink-0 rounded-full  text-xs font-semibold flex items-center justify-center"
					>
						{toBadge(node)}
					</div>

					<div className="min-w-0 z-20">
						<p style={{ color: theme.colors.textPrimary }} className="text-sm font-medium truncate">
							{node.name}
						</p>
						<p style={{ color: theme.colors.textSecondary }} className="text-[10px]  truncate">
							{node.type}{" "}
							<span style={{ color: theme.colors.textSecondary }} className="md:hidden  font-normal">
								{` · ${countLabel}`}
							</span>
						</p>
					</div>
				</div>

				<span
					style={{
						color: isSelectedDevice ? theme.colors.textButton : theme.colors.textSecondary,
						backgroundColor: isSelectedDevice ? theme.colors.primaryBrand : theme.colors.card2,
					}}
					className={`shrink-0 hidden md:block  z-20 ml-2 text-xs px-2 py-1 rounded-full whitespace-nowrap  `}
				>
					{countLabel}
				</span>
			</div>

			<AnimatePresence>
				{node.expanded && (
					<motion.div
						initial={{ opacity: 0, height: 0 }}
						animate={{ opacity: 1, height: "auto" }}
						exit={{ opacity: 0, height: 0 }}
						transition={{ duration: 0.24, ease: "easeInOut" }}
						className="overflow-hidden"
					>
						{Array.isArray(childGroups) && childGroups.length > 0 ? (
							childGroups.map((group) => (
								<div key={group.key} className="relative  pt-1 pb-1">
									<div
										className="flex items-center gap-2"
										style={{ paddingLeft: `${connectorLeft}px` }}
									>
										<div
											className="h-px w-[50%]  shrink-0"
											style={{ backgroundColor: theme.colors.divider1 }}
										/>
										<div
											style={{
												color: theme.colors.primaryBrand,
												backgroundColor: "#FFF5E3",
											}}
											className="px-3 py-1 rounded-full text-[10px]  font-semibold uppercase tracking-wide whitespace-nowrap"
										>
											{group.heading || "Hierarchy"}
											{typeof group.count === "number" ? ` · ${group.count}` : ""}
										</div>
										<div
											className="h-px w-[50%] shrink-0 "
											style={{ backgroundColor: theme.colors.divider1 }}
										/>
									</div>
									<div className="pb-1">
										{(group.children || []).map((child, i) => (
											<div key={child?.id || i}>{child.render()}</div>
										))}
									</div>
								</div>
							))
						) : (
							<div className="relative pr-3 pt-1 pb-2">
								<div className="flex items-center gap-2" style={{ paddingLeft: `${connectorLeft}px` }}>
									<div
										className="h-px w-[50%] shrink-0 "
										style={{ backgroundColor: theme.colors.divider1 }}
									/>
									<div
										style={{
											color: theme.colors.primaryBrand,
											backgroundColor: "#FFF5E3",
										}}
										className="px-3 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wide whitespace-nowrap"
									>
										{childHeading || "Hierarchy"}
										{typeof childCount === "number" ? ` · ${childCount}` : ""}
									</div>
									<div
										className="h-px w-[50%] shrink-0 "
										style={{ backgroundColor: theme.colors.divider1 }}
									/>
								</div>
							</div>
						)}

						{isLoading && (
							<p
								className="py-2 text-xs "
								style={{ paddingLeft: `${connectorLeft + 8}px`, color: theme.colors.textPrimary }}
							>
								Loading…
							</p>
						)}

						{!isLoading && childrenNodes.length === 0 && (
							<p
								className="py-2 text-xs"
								style={{ paddingLeft: `${connectorLeft + 8}px`, color: theme.colors.textPrimary }}
							>
								No devices found.
							</p>
						)}

						{(!Array.isArray(childGroups) || childGroups.length === 0) && (
							<div className="pb-1">
								{childrenNodes.map((child, i) => (
									<div key={child?.id || i}>{child.render()}</div>
								))}
							</div>
						)}
					</motion.div>
				)}
			</AnimatePresence>
		</motion.div>
	);
}
