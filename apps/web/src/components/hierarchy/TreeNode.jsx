import {
	ArrowIcon,
	CheckIcon,
	InfoIcon,
	SpinnerIcon,
} from "@packages/shared/src/commonAssets";
import Avatar from "../common/Avatar";
import DeviceBadge from "./DeviceBadge";
import ChildSkeleton from "../skeleton/hierarchyModule/ChildSkeleton";
import SectionLabel from "./SectionLabel";
import TreeCheckbox from "./TreeCheckBox";
import { getAllDescendantIds } from "@packages/shared/src/hierarchy/src/domain/hierarchyDomain";

const TreeNode = ({
	nodeId,
	depth = 0,
	nodeMap,
	childMap,
	selectedId,
	onSelect,
	onToggle,
	onInfoClick,
	checkedIds,
	onCheck,
}) => {
	const node = nodeMap.get(nodeId);
	if (!node) return null;

	const isSelected = nodeId === selectedId;
	const childIds = childMap[nodeId] ?? [];

	// Determine section label from the type of loaded children
	const firstChildType = childIds.length > 0 ? nodeMap.get(childIds[0])?.type : null;

	// Checkbox state derived from checkedIds
	const isChecked = checkedIds ? checkedIds.has(nodeId) : false;
	const allDescendants = checkedIds ? getAllDescendantIds(nodeId, nodeMap, childMap) : [];
	const checkedDescendants = allDescendants.filter((id) => checkedIds?.has(id));
	const isIndeterminate = !isChecked && checkedDescendants.length > 0;

	return (
		<div className={depth > 0 ? "ml-2 sm:ml-5" : ""}>
			<div className="relative">
				{depth > 0 && (
					<div className="absolute -left-1.5 sm:-left-3.5 top-4.75 w-1.5 sm:w-3.5 h-px bg-amber-200" />
				)}

				<div
					onClick={() => onSelect(nodeId)}
					className={`group flex items-center gap-1.5 sm:gap-2 px-1.5 sm:px-2.5 py-2 rounded-xl cursor-pointer mb-0.5 border transition-all duration-150
            ${isSelected ? "bg-amber-50 border-amber-300 shadow-sm" : "border-transparent hover:bg-stone-50 hover:border-stone-200"}`}
				>
					{/* expand toggle */}
					<button
						onClick={(e) => {
							e.stopPropagation();
							if (node.hasChildren) onToggle(nodeId);
						}}
						className={`w-4 h-4 sm:w-5 sm:h-5 flex items-center justify-center flex-shrink-0 transition-all
              ${!node.hasChildren ? "opacity-0 pointer-events-none" : "text-amber-400 hover:text-amber-600"}`}
					>
						{node.loading ? (
							<span className="text-amber-500">
								<SpinnerIcon />
							</span>
						) : (
							<ArrowIcon
								cls={"transition-transform duration-200 w-2 h-2 sm:w-2.5 sm:h-2.5"}
								direction={node.expanded ? "up" : "right"}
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
						className={`rounded-full flex items-center justify-center font-bold flex-shrink-0 transition-all duration-200
						w-7 h-7 text-[10px] sm:w-9 sm:h-9 sm:text-[11px]
						${isSelected ? "bg-amber-600 text-white shadow-md" : "bg-amber-100 text-amber-700"}`}
					>
						{node.label}
					</div>

					<div className="flex-1 min-w-0">
						<p
							className={`text-xs sm:text-sm font-semibold truncate transition-colors ${isSelected ? "text-amber-700" : "text-stone-700 group-hover:text-stone-900"}`}
						>
							{node.name}
						</p>
						<p className="text-[10px] sm:text-[11px] text-stone-400">{node.type}</p>
					</div>

					<div className="flex items-center gap-1 sm:gap-1.5 flex-shrink-0">
						{/* Device badge — count only on mobile, full label on sm+ */}
						<span
							className={`rounded-full text-[10px] sm:text-[11px] font-semibold whitespace-nowrap transition-all duration-200
							px-1.5 py-0.5 sm:px-2.5 sm:py-1
							${isSelected ? "bg-amber-600 text-white" : "bg-amber-50 text-amber-700 border border-amber-200"}`}
						>
							{node.devices}
							<span className="hidden sm:inline"> Devices</span>
						</span>

						{/* info icon — mobile/tablet only */}
						<button
							onClick={(e) => {
								e.stopPropagation();
								onInfoClick(nodeId);
							}}
							title="View details"
							className={`lg:hidden w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center transition-all active:scale-90
                ${isSelected ? "bg-amber-600 text-white shadow-sm" : "bg-amber-100 text-amber-600 hover:bg-amber-200"}`}
						>
							<InfoIcon height={12} width={12} />
						</button>
					</div>
				</div>
			</div>

			{/* children */}
			{node.hasChildren && node.expanded && (
				<div className="relative ml-2 sm:ml-5 hz-children">
					<div className="absolute left-0.5 top-0 bottom-5 w-px bg-amber-200" />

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
			)}
		</div>
	);
};
export default TreeNode;
