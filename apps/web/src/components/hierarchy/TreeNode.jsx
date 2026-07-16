import { ArrowIcon, SpinnerIcon } from "@packages/shared/src/commonAssets";
import ChildSkeleton from "../skeleton/hierarchyModule/ChildSkeleton";
import SectionLabel from "./SectionLabel";
import TreeCheckbox from "./TreeCheckBox";
import { getAllDescendantIds } from "@packages/shared/src/hierarchy/src/domain/hierarchyDomain";
import OpenIcon from "@packages/shared/src/commonAssets/icons/OpenIcon";
import { useTheme } from "@innomate/theme";
import { FONT } from "../../config/fontConfig";
import { useEffect, useState } from "react";
import DeviceNode from "./DeviceNodeComponent";
import { apiService, elementProps } from "@packages/shared";

function getAllDescendantsByParentId(nodeMap, nodeId) {
	const result = [];
	nodeMap.forEach((node, id) => {
		if (node.parent_id === nodeId) {
			result.push(id);
			result.push(...getAllDescendantsByParentId(nodeMap, id));
		}
	});
	return result;
}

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
	selectedDevice,
	checkedIds,
	onCheck,
	deviceCheckedIds,
	onDeviceCheck,
	onDeviceSelect,
	onStoreDevices,
	deviceListeners,
	hideDevices = false, // ← only new prop needed
	selectableType = null, // ← when set, only nodes of this type can be selected; others are navigate-only
}) => {
	const [isHover, setIsHover] = useState(false);
	const [deviceList, setDeviceList] = useState(null);
	const [deviceLoading, setDeviceLoading] = useState(false);

	const node = nodeMap.get(nodeId);
	const { theme } = useTheme();

	// ← register this node's setter so ManageHierarchy can call it directly
	useEffect(() => {
		if (!deviceListeners) return;
		deviceListeners.current[nodeId] = (devices) => {
			setDeviceList([...devices]);
			onStoreDevices?.(nodeId, devices);
		};
		return () => {
			if (deviceListeners.current) {
				delete deviceListeners.current[nodeId];
			}
		};
	}, [nodeId, deviceListeners]);

	if (!node) return null;

	const hasChildrenCount = (node.children_count ?? 0) > 0;
	const hasTotalDevices = (node.total_device_count ?? 0) > 0;
	const isExpandable = hasChildrenCount || hasTotalDevices;
	const isSelected = nodeId === selectedId;
	const isAncestor = ancestorIds.has(nodeId);
	const childIds = childMap[nodeId] ?? [];
	const firstChildType = childIds.length > 0 ? nodeMap.get(childIds[0])?.type : null;

	const isSelectable = !selectableType || node.type === selectableType;
	const isChecked = checkedIds ? checkedIds.has(nodeId) : false;
	const allDescendants = checkedIds
		? [
				...new Set([
					...getAllDescendantIds(nodeId, nodeMap, childMap),
					...getAllDescendantsByParentId(nodeMap, nodeId),
				]),
			]
		: [];
	const checkedDescendants = allDescendants.filter((id) => checkedIds?.has(id));
	const isIndeterminate = !isChecked && checkedDescendants.length > 0;
	useEffect(() => {
		if (
			node?.fetchedDevices &&
			Array.isArray(node.fetchedDevices) &&
			node.fetchedDevices.length > 0
		) {
			setDeviceList([...node.fetchedDevices]);
		}
	}, [node?.fetchedDevices]);
	const fetchDevices = async () => {
		if (deviceLoading) return;

		// ← Block early if node has no devices — no point hitting the API
		if (!hasTotalDevices || (node?.total_device_count ?? 0) === 0) return;

		// Restore from nodeMap cache
		const cached = node?.fetchedDevices;
		if (cached && Array.isArray(cached) && cached.length > 0) {
			setDeviceList(cached);
			return;
		}

		if (deviceList !== null) return; // already in local state

		setDeviceLoading(true);
		try {
			const response = await apiService({
				method: "post",
				url: `devices/listOfDevice?location_id=${nodeId}`,
				data: "",
			});
			if (response?.status >= 200 && response?.status <= 299) {
				const data = response?.data?.associative_devices;
				const devices = Array.isArray(data)
					? data
					: Array.isArray(data?.devices)
						? data.devices
						: Array.isArray(data?.data)
							? data.data
							: [];
				setDeviceList(devices);
				onStoreDevices?.(nodeId, devices);
			}
		} catch {
			setDeviceList([]);
		} finally {
			setDeviceLoading(false);
		}
	};

	const handleToggle = () => {
		if (!isExpandable) return;
		onToggle(nodeId);
		if (hideDevices) return;
		// ← Block if no devices at all
		if (!hasTotalDevices || (node?.total_device_count ?? 0) === 0) return;

		const cached = node?.fetchedDevices;
		if (cached && Array.isArray(cached) && cached.length > 0) {
			setDeviceList(cached);
		} else if (deviceList === null) {
			fetchDevices();
		}
	};

	return (
		<div {...elementProps("TreeNode_Container")} className={depth > 0 ? "ml-2 sm:ml-5" : " "}>
			<div className="relative">
				{depth > 0 && (
					<div className="absolute -left-1.5 sm:-left-3.5 top-4.75 w-1.5 sm:w-3.5 h-px" />
				)}
				<div
					onClick={() => {
						if (isSelectable) onSelect(node);
						handleToggle();
					}}
					onMouseEnter={() => setIsHover(true)}
					onMouseLeave={() => setIsHover(false)}
					className="group flex items-center gap-1.5 sm:gap-2 px-1.5 sm:px-2.5 py-2 rounded-[36px] cursor-pointer mb-0.5 transition-all duration-150"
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
					<button
						{...elementProps("TreeNode_Button1")}
						onClick={(e) => {
							e.stopPropagation();
							handleToggle();
						}}
						className={`w-4 h-4 sm:w-5 sm:h-5 flex items-center justify-center shrink-0 transition-all
                            ${!isExpandable ? "opacity-0 pointer-events-none" : ""}`}
					>
						{node.loading ? (
							<span style={{ color: theme.colors.primaryBrand }}>
								<SpinnerIcon />
							</span>
						) : (
							<ArrowIcon
								cls="transition-transform duration-200"
								direction={node.expanded ? "up" : "right"}
								height={10}
								width={10}
								color={theme.colors.textSecondary}
							/>
						)}
					</button>

					{checkedIds && onCheck && (
						<TreeCheckbox
							checked={isChecked}
							indeterminate={isIndeterminate}
							onChange={() => onCheck(nodeId, allDescendants)}
						/>
					)}

					<div
						className="rounded-full flex items-center justify-center font-bold shrink-0 transition-all duration-200 w-7 h-7 text-[10px] sm:w-9 sm:h-9 sm:text-[11px]"
						style={{
							backgroundColor:
								isSelected || node.expanded
									? theme.colors.primaryBrand
									: isHover
										? theme.colors.primaryActive
										: theme.colors.primaryHover,
							color:
								isSelected || node.expanded ? theme.colors.textButton : theme.colors.textSecondary,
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
							className="font-semibold truncate transition-colors"
							style={{
								color: isSelected ? theme.colors.primaryBrand : theme.colors.text,
								fontSize: FONT.BASE,
								opacity: isSelectable ? 1 : 0.55,
							}}
						>
							{node.name}
						</p>
						<p style={{ fontSize: FONT.SECONDARY, color: theme.colors.textSecondary }}>
							{node.type}
							{!hideDevices && (
								<span className="lg:hidden">
									<span className="mx-1">·</span>
									{node?.total_device_count}
									<span> Devices</span>
								</span>
							)}
						</p>
					</div>

					<div className="flex items-center justify-center gap-1 sm:gap-1.5 shrink-0">
						{!hideDevices && (
							<span
								className="hidden lg:inline-flex rounded-full font-semibold whitespace-nowrap transition-all duration-200 px-1.5 py-0.5 sm:px-2.5 sm:py-1"
								style={{
									fontSize: FONT.SECONDARY,
									backgroundColor: isSelected ? theme.colors.primaryBrand : theme.colors.card2,
									color: isSelected ? theme.colors.textButton : theme.colors.textSecondary,
								}}
							>
								{node.total_device_count}
								<span className="hidden sm:inline ml-1">
									{" "}
									{node.total_device_count > 1 ? "Devices" : "Device"}
								</span>
							</span>
						)}
						<button
							{...elementProps("TreeNode_Button2")}
							onClick={(e) => {
								e.stopPropagation();
								onInfoClick(nodeId);
							}}
							title="View details"
							className="lg:hidden w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center transition-all active:scale-90"
						>
							<OpenIcon color={isSelected ? theme.colors.primaryBrand : theme.colors.textSecondary} />
						</button>
					</div>
				</div>
			</div>

			{/* Children */}
			{hasChildrenCount && node.expanded ? (
				<div className="relative ml-2 sm:ml-5 hz-children">
					<div
						className="absolute left-0.5 top-0 bottom-5 w-px"
						style={{ backgroundColor: theme.colors.divider1 }}
					/>
					{node.loading ? (
						<ChildSkeleton />
					) : (
						<>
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
										deviceCheckedIds={deviceCheckedIds}
										onDeviceCheck={onDeviceCheck}
										onDeviceSelect={onDeviceSelect}
										onStoreDevices={onStoreDevices}
										deviceListeners={deviceListeners}
										selectedDevice={selectedDevice}
										hideDevices={hideDevices}
										selectableType={selectableType}
									/>
								</div>
							))}
						</>
					)}
				</div>
			) : null}

			{/* Devices */}
			{!hideDevices && hasTotalDevices && node.expanded && deviceList?.length ? (
				<div className="relative ml-2 sm:ml-5 hz-children">
					<div
						className="absolute left-0.5 top-0 bottom-5 w-px"
						style={{ backgroundColor: theme.colors.divider1 }}
					/>
					<SectionLabel type="Devices" count={node.total_device_count} />
					{deviceLoading || deviceList === null ? (
						<ChildSkeleton />
					) : (
						deviceList.map((device, i) => {
							const deviceId = device._id ?? device.device_Id;
							const isDeviceSelected =
								selectedDevice != null &&
								(selectedDevice._id === deviceId || selectedDevice.device_Id === deviceId);

							return (
								<DeviceNode
									key={deviceId ?? i}
									device={device}
									parentName={node.name}
									theme={theme}
									onSelect={() => {
										onSelect(node);
										onDeviceSelect?.(device, node);
									}}
									onInfoClick={() => {
										onSelect(node);
										onDeviceSelect?.(device, node);
									}}
									isRelocateMode={!!checkedIds}
									isChecked={deviceCheckedIds?.has(deviceId)}
									onCheck={() => onDeviceCheck?.(deviceId, nodeId)}
									isSelected={isDeviceSelected} // ← correct comparison
								/>
							);
						})
					)}
				</div>
			) : null}
		</div>
	);
};

export default TreeNode;
