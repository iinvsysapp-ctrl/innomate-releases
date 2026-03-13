import { ArrowIcon, SpinnerIcon } from "@packages/shared/src/commonAssets";
import ChildSkeleton from "../skeleton/hierarchyModule/ChildSkeleton";
import SectionLabel from "./SectionLabel";
import TreeCheckbox from "./TreeCheckBox";
import { getAllDescendantIds } from "@packages/shared/src/hierarchy/src/domain/hierarchyDomain";
import OpenIcon from "@packages/shared/src/commonAssets/icons/OpenIcon";
import { useTheme } from "@innomate/theme";
import { FONT } from "../../config/fontConfig";
import { useState } from "react";

const TreeNode = ({
	nodeId,
	depth = 0,
	nodeMap,
	childMap,
	selectedId,
	ancestorIds,
	onSelect,
	onToggle,
	onInfoClick,
	checkedIds,
	onCheck,
}) => {
	const [isHover, setIsHover] = useState(false);
	const node = nodeMap.get(nodeId);
	console.warn("nodeId", node);

	if (!node) return null;
	const { theme } = useTheme();

	const isSelected = nodeId === selectedId;
	const isAncestor = ancestorIds.has(nodeId);
	const childIds = childMap[nodeId] ?? [];

	const firstChildType = childIds.length > 0 ? nodeMap.get(childIds[0])?.type : null;

	const isChecked = checkedIds ? checkedIds.has(nodeId) : false;
	const allDescendants = checkedIds ? getAllDescendantIds(nodeId, nodeMap, childMap) : [];
	const checkedDescendants = allDescendants.filter((id) => checkedIds?.has(id));
	const isIndeterminate = !isChecked && checkedDescendants.length > 0;

	return (
		<div className={depth > 0 ? "ml-2 sm:ml-5" : " "}>
			<div className="relative">
				{depth > 0 && (
					<div className="absolute -left-1.5 sm:-left-3.5 top-4.75 w-1.5 sm:w-3.5 h-px" />
				)}

				<div
					onClick={() => {
						onSelect(nodeId);
						if (node.has_children) onToggle(nodeId);
					}}
					onMouseEnter={() => setIsHover(true)}
					onMouseLeave={() => setIsHover(false)}
					className={
						"group flex items-center gap-1.5 sm:gap-2 px-1.5 sm:px-2.5 py-2 rounded-[36px] cursor-pointer mb-0.5  transition-all duration-150"
					}
					style={{
						backgroundColor: isSelected
							? theme.colors.primaryActive
							: isHover
								? theme.colors.primaryHover
								: isAncestor
									? theme.colors.primaryHover
									: "transparent",
					}}
				>
					{/* expand toggle */}
					<button
						onClick={(e) => {
							e.stopPropagation();
							if (node.has_children) onToggle(nodeId);
						}}
						className={`w-4 h-4 sm:w-5 sm:h-5 flex items-center justify-center shrink-0 transition-all
              ${!node.has_children ? "opacity-0 pointer-events-none" : "text-amber-400 hover:text-amber-600"}`}
					>
						{node.loading ? (
							<span style={{ color: theme.colors.primary }}>
								<SpinnerIcon />
							</span>
						) : (
							<ArrowIcon
								cls={"transition-transform duration-200 w-2 h-2 sm:w-2.5 sm:h-2.5"}
								direction={node.expanded ? "up" : "right"}
								color={theme.colors.textSecondary}
							/>
						)}
					</button>

					{/* Checkbox */}
					{checkedIds && onCheck && (
						<TreeCheckbox
							checked={isChecked}
							indeterminate={isIndeterminate}
							onChange={() => onCheck(nodeId, allDescendants)}
						/>
					)}

					{/* Avatar — smaller on mobile */}
					<div
						className="rounded-full flex items-center justify-center font-bold shrink-0 transition-all duration-200 w-7 h-7 text-[10px] sm:w-9 sm:h-9 sm:text-[11px]"
						style={{
							backgroundColor: isSelected
								? theme.colors.primary
								: isHover
									? theme.colors.primaryActive
									: theme.colors.primaryHover,
							color: isSelected ? theme.colors.textOnPrimary : theme.colors.textSecondary,
						}}
					>
						{node.name
							?.split(" ")
							.map((w) => w[0])
							.join("")
							.slice(0, 2)
							.toUpperCase()}
					</div>
					<div className="flex-1 min-w-0">
						<p
							className={"font-semibold truncate transition-colors"}
							style={{
								color: isSelected ? theme.colors.primary : theme.colors.text,
								fontSize: FONT.BASE,
							}}
						>
							{node.name}
						</p>
						<p style={{ fontSize: FONT.SECONDARY, color: theme.colors.textSecondary }}>
							{node.type}

							<span className="lg:hidden">
								<span className="mx-1">·</span>
								{node?.total_device_count}
								<span> Devices</span>
							</span>
						</p>
					</div>

					<div className="flex items-center justify-center gap-1 sm:gap-1.5 shrink-0">
						{/* Device badge — count only on mobile, full label on sm+ */}
						<span
							className={
								"hidden lg:inline-flex rounded-full font-semibold whitespace-nowrap transition-all duration-200 px-1.5 py-0.5 sm:px-2.5 sm:py-1"
							}
							style={{
								fontSize: FONT.SECONDARY,
								backgroundColor: isSelected ? theme.colors.primary : theme.colors.cardSecondary,
								color: isSelected ? theme.colors.textOnPrimary : theme.colors.textSecondary,
							}}
						>
							{node.total_device_count}
							<span className="hidden sm:inline ml-1"> Devices</span>
						</span>

						{/* info icon — mobile/tablet only */}
						<button
							onClick={(e) => {
								e.stopPropagation();
								onInfoClick(nodeId);
							}}
							title="View details"
							className={
								"lg:hidden w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center transition-all active:scale-90"
							}
						>
							<OpenIcon color={isSelected ? theme.colors.primary : theme.colors.textSecondary} />
						</button>
					</div>
				</div>
			</div>

			{/* children */}
			{(node.has_children || node.total_device_count) && node.expanded ? (
				<div className="relative ml-2 sm:ml-5 hz-children">
					<div
						className="absolute left-0.5 top-0 bottom-5 w-px"
						style={{ backgroundColor: theme.colors.divider }}
					/>

					{node.loading ? (
						<ChildSkeleton />
					) : (
						<>
							{/* Section label above children — shown once we know their type */}
							{firstChildType && <SectionLabel type={firstChildType} count={childIds.length} />}
							{childIds.map((cid, i) => (
								<div key={cid} className="hz-node" style={{ animationDelay: `${i * 0.035}s` }}>
									<TreeNode
										nodeId={cid}
										depth={depth + 1}
										nodeMap={nodeMap}
										childMap={childMap}
										ancestorIds={ancestorIds}
										selectedId={selectedId}
										onSelect={onSelect}
										onToggle={onToggle}
										onInfoClick={onInfoClick}
										checkedIds={checkedIds}
										onCheck={onCheck}
									/>
								</div>
							))}
						</>
					)}
				</div>
			) : (
				<></>
			)}
		</div>
	);
};
export default TreeNode;
