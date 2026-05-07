/**
 * FilterComponent.jsx  —  web/FilterComponent.jsx
 *
 * React (web) hierarchy-tree filter panel.
 * ALL business logic now lives in shared/useFilterTree.js — this file is
 * pure UI only.
 *
 * Props: same as before
 *   theme, statisticsType, onClose, onFilterSubmit, initialFilter
 */

import React, { useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, ToggleLeft } from "lucide-react";
import { ENERGY, useFilterTree, safeStr, safeGetCountLabel, toBadgeText, elementProps } from "@packages/shared";
import StatisticsTab from "./statisticsTab";

// ─── Design tokens ────────────────────────────────────────────────────────────
const PRIMARY_LIGHT = "#FFF5E3";
const BADGE_BG = "#F8F6F2";
const BASE = -30;
const INDENT = 37;
const ROW_MID = 34;

// ─── NodeRadio ────────────────────────────────────────────────────────────────
function NodeRadio({ checked, onChange, theme }) {
	return (
		<label className="relative h-4 w-4 shrink-0 cursor-pointer">
			<input {...elementProps("Filter_Radio_Input")} type="radio" checked={checked} onChange={onChange} className="sr-only" />
			<span
				className="absolute inset-0 rounded-full border-2 flex items-center justify-center transition-all duration-150"
				style={{
					borderColor: checked ? theme.colors.primaryBrand : "#d6d3d1",
					backgroundColor: checked ? theme.colors.primaryBrand : "transparent",
				}}
			>
				{checked && <span className="w-1.5 h-1.5 rounded-full bg-white block" />}
			</span>
		</label>
	);
}

// ─── GroupHeading ─────────────────────────────────────────────────────────────
function GroupHeading({ heading, count, connectorLeft, theme }) {
	return (
		<div
          {...elementProps("filter_Container")} className="flex items-center gap-2" style={{ paddingLeft: `${connectorLeft}px` }}>
			<div className="h-px w-[50%] shrink-0" style={{ backgroundColor: theme.colors.divider1 }} />
			<div
				className="px-3 py-1 mb-2 rounded-full text-[10px] font-semibold uppercase tracking-wide whitespace-nowrap"
				style={{ color: theme.colors.primaryBrand, backgroundColor: PRIMARY_LIGHT }}
			>
				{safeStr(heading)}
				{typeof count === "number" ? ` · ${count}` : ""}
			</div>
			<div className="h-px w-[50%] shrink-0" style={{ backgroundColor: theme.colors.divider1 }} />
		</div>
	);
}

// ─── SwitchRow ────────────────────────────────────────────────────────────────
function SwitchRow({ sw, deviceNode, level, isSelected, onSelect, theme }) {
	const rowOffset = level * INDENT + BASE;
	return (
		<motion.div
			layout
			className="relative flex items-center justify-between pr-3 py-2 rounded-2xl transition-colors"
			style={{ marginLeft: `${rowOffset}px` }}
		>
			{isSelected && (
				<div
					className="absolute inset-y-0 right-0 w-[95%] rounded-full pointer-events-none"
					style={{ backgroundColor: PRIMARY_LIGHT }}
				/>
			)}
			<div className="flex items-center z-20 gap-2 min-w-0">
				<span className="w-5 h-px shrink-0" style={{ backgroundColor: theme.colors.divider1 }} />
				<span className="w-[18px] shrink-0" />
				<NodeRadio checked={isSelected} onChange={() => onSelect(sw, deviceNode)} theme={theme} />
				<div
					className="w-7 h-7 shrink-0 rounded-full text-xs font-semibold flex items-center justify-center z-20"
					style={{ backgroundColor: theme.colors.primaryBrand, color: theme.colors.textPrimary }}
				>
					<ToggleLeft size={14} color={theme.colors.textPrimary} />
				</div>
				<div className="min-w-0 z-20">
					<p
						className="text-sm font-medium truncate"
						style={{ color: isSelected ? theme.colors.primaryBrand : theme.colors.textPrimary }}
					>
						{safeStr(sw.switch_name)}
					</p>
					<p className="text-xs truncate" style={{ color: theme.colors.textSecondary }}>
						Switch
					</p>
				</div>
			</div>
			<span
				className="shrink-0 z-20 ml-2 text-xs px-2 py-1 rounded-full whitespace-nowrap"
				style={{
					color: isSelected ? "#fff" : theme.colors.textSecondary,
					backgroundColor: isSelected ? theme.colors.primaryBrand : BADGE_BG,
				}}
			>
				{safeStr(sw.switch_type) || "Switch"}
			</span>
		</motion.div>
	);
}

// ─── TreeNodeRow ──────────────────────────────────────────────────────────────
function TreeNodeRow({
	node,
	level,
	childrenNodes,
	childGroups,
	switchRows,
	isSelected,
	onToggleExpand,
	onSelect,
	isLoading,
	childHeading,
	childCount,
	theme,
}) {
	const hasSwitches = Array.isArray(switchRows) && switchRows.length > 0;
	const hasHierarchyChildren = Array.isArray(childGroups) && childGroups.length > 0;
	const hasChildren = node?.leaf === false || hasSwitches || hasHierarchyChildren;
	const rowOffset = level * INDENT + BASE;
	const connectorLeft = (level + 1) * INDENT + BASE;
	const isHighlighted = Boolean(node?.isDevice && isSelected);

	return (
		<motion.div layout className="rounded-xl relative">
			{node.expanded && hasChildren && (
				<div
					className="absolute w-px pointer-events-none z-10"
					style={{
						backgroundColor: theme.colors.divider1,
						left: connectorLeft,
						top: ROW_MID,
						bottom: 0,
					}}
				/>
			)}
			<div
				className="relative flex items-center justify-between pr-3 py-2.5 rounded-2xl transition-colors"
				style={{ marginLeft: `${rowOffset}px` }}
			>
				{isHighlighted && (
					<div
						className="absolute inset-y-0 right-0 w-[95%] rounded-full pointer-events-none"
						style={{ backgroundColor: BADGE_BG }}
					/>
				)}
				<div className="flex items-center z-20 gap-2 min-w-0">
					<span className="w-5 h-px shrink-0" style={{ backgroundColor: theme.colors.divider1 }} />
					{hasChildren ? (
						<button
							{...elementProps("Filter_ToggleExpand_Button")}
							type="button"
							onClick={onToggleExpand}
							className="shrink-0 rounded-full p-0.5 transition-colors hover:bg-stone-100"
							style={{ color: theme.colors.textSecondary }}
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
						<span className="w-[18px] shrink-0" />
					)}
					<NodeRadio checked={isSelected} onChange={() => onSelect(node)} theme={theme} />
					<div
						className="w-7 h-7 z-20 shrink-0 rounded-full text-xs font-semibold flex items-center justify-center"
						style={{ color: "#FFFFFF", backgroundColor: theme.colors.primaryBrand }}
					>
						{toBadgeText(node)}
					</div>
					<div className="min-w-0 z-20">
						<p
							className="text-sm font-medium truncate"
							style={{ color: isSelected ? theme.colors.primaryBrand : theme.colors.textPrimary }}
						>
							{safeStr(node.name)}
						</p>
						<p className="text-xs truncate" style={{ color: theme.colors.textSecondary }}>
							{safeStr(node.type) || (node.isDevice ? "Device" : "")}
						</p>
					</div>
				</div>
				<span
					className="shrink-0 z-20 ml-2 text-xs px-2 py-1 rounded-full whitespace-nowrap"
					style={{
						color: isHighlighted ? "#fff" : theme.colors.textSecondary,
						backgroundColor: isHighlighted ? theme.colors.primaryBrand : theme.colors.card2,
					}}
				>
					{safeGetCountLabel(node)}
				</span>
			</div>

			<AnimatePresence>
				{node.expanded && (
					<motion.div
						initial={{ opacity: 0, height: 0 }}
						animate={{ opacity: 1, height: "auto" }}
						exit={{ opacity: 0, height: 0 }}
						transition={{ duration: 0.22, ease: "easeInOut" }}
						className="overflow-hidden"
					>
						{hasSwitches && (
							<div className="relative pt-1 pb-1">
								<GroupHeading
									heading="Switches"
									count={switchRows.length}
									connectorLeft={connectorLeft}
									theme={theme}
								/>
								<div className="pb-1">{switchRows}</div>
							</div>
						)}
						{hasHierarchyChildren
							? childGroups.map((group) => (
									<div key={group.key} className="relative pt-1 pb-1">
										<GroupHeading
											heading={group.heading}
											count={group.count}
											connectorLeft={connectorLeft}
											theme={theme}
										/>
										<div className="pb-1">
											{(group.children || []).map((child, i) => (
												<div key={child?.id || i}>{child.render()}</div>
											))}
										</div>
									</div>
								))
							: !node.isDevice &&
								childrenNodes.length > 0 && (
									<>
										<GroupHeading
											heading={childHeading || "Hierarchy"}
											count={childCount}
											connectorLeft={connectorLeft}
											theme={theme}
										/>
										<div className="pb-1">
											{childrenNodes.map((child, i) => (
												<div key={child?.id || i}>{child.render()}</div>
											))}
										</div>
									</>
								)}
						{isLoading && (
							<p
								className="py-2 text-xs"
								style={{ paddingLeft: `${connectorLeft + 8}px`, color: theme.colors.textSecondary }}
							>
								Loading…
							</p>
						)}
						{!isLoading && !hasSwitches && childrenNodes.length === 0 && !node.isDevice && (
							<p
								className="py-2 text-xs"
								style={{ paddingLeft: `${connectorLeft + 8}px`, color: theme.colors.textSecondary }}
							>
								No items found.
							</p>
						)}
					</motion.div>
				)}
			</AnimatePresence>
		</motion.div>
	);
}

// ─── FilterComponent (web) ────────────────────────────────────────────────────
export default function FilterComponent({
	theme,
	statisticsType,
	onClose = () => {},
	onFilterSubmit = () => {},
	initialFilter = null,
	selectedStatisticsType,
}) {
	const {
		roots,
		nodesById,
		childrenById,
		loadingTop,
		subLoadingId,
		restoring,
		selectedNode,
		selectedSwitch,
		selectedType,
		breadcrumbParts,
		canApply,
		scopeLabel,
		topHeading,
		toggleExpand,
		handleSelectNode,
		handleSelectSwitch,
		setSelectedType,
		buildResult,
	} = useFilterTree({ initialFilter, initialSelectedType: selectedStatisticsType ?? ENERGY });

	const renderNode = useCallback(
		(nodeId) => {
			const node = nodesById[nodeId];
			if (!node) return null;
			const childIds = childrenById[nodeId] || [];
			const childRenderers = childIds
				.map((childId) => {
					const childNode = nodesById[childId];
					if (!childNode) return null;
					return {
						id: childId,
						type: childNode.type,
						isDevice: Boolean(childNode.isDevice),
						render: () => renderNode(childId),
					};
				})
				.filter(Boolean);

			const hierarchyChildren = childRenderers.filter((c) => !c.isDevice);
			const deviceChildren = childRenderers.filter((c) => c.isDevice);
			const childGroups = [
				hierarchyChildren.length > 0 && {
					key: "sub-levels",
					heading: safeStr(hierarchyChildren[0]?.type) || "Levels",
					count: hierarchyChildren.length,
					children: hierarchyChildren,
				},
				deviceChildren.length > 0 && {
					key: "devices",
					heading: "Linked Devices",
					count: deviceChildren.length,
					children: deviceChildren,
				},
			].filter(Boolean);

			const switchRows =
				node.isDevice && Array.isArray(node.switches)
					? node.switches.map((sw) => {
							const key = `${nodeId}__${sw.switch_id}`;
							return (
								<SwitchRow
									key={key}
									sw={sw}
									deviceNode={node}
									level={(node.level || 0) + 1}
									isSelected={selectedSwitch?.key === key}
									onSelect={handleSelectSwitch}
									theme={theme}
								/>
							);
						})
					: [];

			return (
				<div key={nodeId} className="mt-2">
					<TreeNodeRow
						node={node}
						level={node.level || 0}
						childrenNodes={childRenderers}
						childGroups={childGroups}
						switchRows={switchRows}
						isSelected={selectedNode?._id === nodeId}
						onToggleExpand={() => toggleExpand(nodeId)}
						onSelect={handleSelectNode}
						isLoading={subLoadingId === nodeId}
						childHeading={safeStr(hierarchyChildren[0]?.type) || "Hierarchy"}
						childCount={childIds.length}
						theme={theme}
					/>
				</div>
			);
		},
		[
			childrenById,
			handleSelectNode,
			handleSelectSwitch,
			nodesById,
			selectedNode,
			selectedSwitch,
			subLoadingId,
			theme,
			toggleExpand,
		],
	);

	const handleApply = () => {
		const result = buildResult();
		if (result) onFilterSubmit(result);
	};

	return (
		<div className="pb-6 h-[calc(100vh-84px)] overflow-y-auto">
			<motion.div
				initial={{ opacity: 0, y: 16 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.32 }}
				className="grid grid-cols-1 xl:grid-cols-[1fr_380px] gap-4 min-h-full"
			>
				{/* Left: Hierarchy Tree */}
				<div
					className="rounded-3xl border p-4 min-h-[68vh]"
					style={{ backgroundColor: theme.colors.card1, borderColor: theme.colors.divider1 }}
				>
					<div
						className="flex items-center justify-between gap-3 flex-wrap border-b pb-3 mb-4"
						style={{ borderColor: theme.colors.divider1 }}
					>
						<h2 className="text-xl font-semibold" style={{ color: theme.colors.textPrimary }}>
							Hierarchy Tree
						</h2>
						<div
							className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs"
							style={{ backgroundColor: PRIMARY_LIGHT, color: theme.colors.primaryBrand }}
						>
							<span
								className="w-1.5 h-1.5 rounded-full inline-block"
								style={{ backgroundColor: theme.colors.primaryBrand }}
							/>
							Filter statistics by selecting a device or switch.
						</div>
					</div>

					<div className="rounded-2xl h-[calc(100vh-280px)] overflow-y-auto pr-1">
						<div className="pb-2">
							<div className="flex items-center gap-2">
								<div className="h-px flex-1" style={{ backgroundColor: theme.colors.divider1 }} />
								<div
									className="px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wide"
									style={{ color: theme.colors.primaryBrand, backgroundColor: PRIMARY_LIGHT }}
								>
									{safeStr(topHeading.label)} · {topHeading.count}
								</div>
								<div className="h-px flex-1" style={{ backgroundColor: theme.colors.divider1 }} />
							</div>
						</div>

						{loadingTop || restoring ? (
							<div className="flex items-center gap-2 py-4 px-2">
								<div
									className="w-4 h-4 rounded-full border-2 animate-spin"
									style={{ borderColor: theme.colors.primaryBrand, borderTopColor: "transparent" }}
								/>
								<span className="text-sm" style={{ color: theme.colors.textSecondary }}>
									{restoring ? "Restoring selection…" : "Loading hierarchy…"}
								</span>
							</div>
						) : (
							roots.map((rootId) => renderNode(rootId))
						)}
					</div>
				</div>

				{/* Right: Filter Settings */}
				<div
					className="rounded-3xl border p-5 flex flex-col"
					style={{ backgroundColor: theme.colors.card1, borderColor: theme.colors.divider1 }}
				>
					<h2 className="text-xl font-semibold mb-4" style={{ color: theme.colors.textPrimary }}>
						Filter Settings
					</h2>
					<div className="h-px mb-5" style={{ backgroundColor: theme.colors.divider1 }} />

					<div style={{ marginBottom: 15 }}>
						<StatisticsTab
							tab={statisticsType}
							theme={theme}
							onClick={(type) => setSelectedType(type)}
							selectedType={selectedStatisticsType}
						/>
					</div>

					<div className="rounded-2xl p-4" style={{ backgroundColor: theme.colors.card2 }}>
						<p
							className="text-xs font-semibold uppercase tracking-wide mb-3"
							style={{ color: theme.colors.textPrimary }}
						>
							Summary
						</p>
						{canApply ? (
							<motion.div
								key={breadcrumbParts.join(">")}
								initial={{ opacity: 0, y: 6 }}
								animate={{ opacity: 1, y: 0 }}
								transition={{ duration: 0.2 }}
								className="space-y-3"
							>
								<div className="flex gap-2">
									<span
										className="text-xs shrink-0 pt-0.5"
										style={{ color: theme.colors.textSecondary }}
									>
										Premise:
									</span>
									<div className="flex flex-wrap gap-1 items-center">
										{breadcrumbParts.map((part, i) => (
											<React.Fragment key={i}>
												{i > 0 && (
													<span className="text-xs" style={{ color: theme.colors.textSecondary }}>
														&gt;
													</span>
												)}
												<span
													className="text-xs"
													style={{
														color: theme.colors.primaryBrand,
														fontWeight: i === breadcrumbParts.length - 1 ? 700 : 500,
													}}
												>
													{safeStr(part)}
												</span>
											</React.Fragment>
										))}
									</div>
								</div>
								<div className="flex gap-2 items-center">
									<span className="text-xs shrink-0" style={{ color: theme.colors.textSecondary }}>
										Type:
									</span>
									<span className="text-xs font-semibold" style={{ color: theme.colors.primaryBrand }}>
										{safeStr(selectedType)}
									</span>
								</div>
								<div className="flex gap-2 items-center">
									<span className="text-xs shrink-0" style={{ color: theme.colors.textSecondary }}>
										Scope:
									</span>
									<span
										className="text-[10px] px-2 py-0.5 rounded-full font-semibold uppercase"
										style={{ backgroundColor: PRIMARY_LIGHT, color: theme.colors.primaryBrand }}
									>
										{safeStr(scopeLabel)}
									</span>
								</div>
							</motion.div>
						) : (
							<p className="text-xs" style={{ color: theme.colors.textSecondary }}>
								No selection yet. Pick a hierarchy node, device, or switch from the tree.
							</p>
						)}
					</div>

					<div className="flex-1" />
					<div className="flex gap-3 mt-6 mb-15">
						<button
							{...elementProps("Filter_Apply_Button")}
							onClick={handleApply}
							disabled={!canApply || restoring}
							className="flex-1 py-3 rounded-3xl text-sm font-semibold text-white transition-opacity"
							style={{
								backgroundColor: theme.colors.primaryBrand,
								opacity: canApply && !restoring ? 1 : 0.4,
								cursor: canApply && !restoring ? "pointer" : "not-allowed",
							}}
						>
							Apply Filter
						</button>
					</div>
				</div>
			</motion.div>
		</div>
	);
}