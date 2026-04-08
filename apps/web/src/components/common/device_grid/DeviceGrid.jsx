// DeviceGrid.jsx
import {
	PanelIcon,
	ArrowIcon,
	PaginationArrowIcon,
	setAllDevicesList,
	setLocation_Id,
	useTheme,
} from "@packages/shared";
import { useNavigate } from "react-router-dom";
import CryptoJS from "crypto-js";
import { DEVICEID_SECRET_KEY } from "../../../constant";

const DeviceGrid = ({
	devices = [],
	manageMode = false,
	selectedDevices = [],
	onToggleSelect,
	page = 1,
	totalPages = 1,
	onPageChange,
	showPagination = true,
	flat = false,
	childHierarchyList = [],
}) => {
	const { theme } = useTheme();
	const navigate = useNavigate();
	const isDeviceSelected = (deviceItem) =>
		selectedDevices.some(
			(d) =>
				d.deviceItem.device_id
					? d.deviceItem.device_id === deviceItem.device_id // flat API
					: d.deviceItem._id === deviceItem._id // nested API
		);

	const getVisiblePages = () => {
		const pages = [];
		const maxVisible = 7;
		let start = Math.max(1, page - 3);
		let end = Math.min(totalPages, start + maxVisible - 1);
		if (end - start < maxVisible - 1) start = Math.max(1, end - maxVisible + 1);
		for (let i = start; i <= end; i++) pages.push(i);
		return pages;
	};

	// Normalize both structures into [{deviceItem, hierarchyPath}]
	const normalizedDevices = flat
		? devices.map((deviceItem) => ({ deviceItem, hierarchyPath: [] }))
		: devices.flatMap((item) =>
				(item?.devices || []).map((deviceItem) => ({
					deviceItem,
					hierarchyPath: item?.hierarchyPath || [],
				}))
		  );

	const viewSwitch = (deviceItem, hierarchyPath) => {
		// console.log(deviceItem, "deviceItem");
		// setAllDevicesList([deviceItem]);
		// const data = { deviceItem, hierarchyPath, childHierarchyList };
		const locationId = deviceItem.location_id;

		setLocation_Id(locationId);
		console.log("getting locationnn", deviceItem);
		console.log(deviceItem.serial_no, "viewSwitch");
		const encrypted = CryptoJS.AES.encrypt(
			JSON.stringify(deviceItem.serial_no),
			DEVICEID_SECRET_KEY
		).toString();

		navigate(`/switches?id=${encodeURIComponent(encrypted)}`);
		// navigate("/switches", {
		// 	state: { deviceItem, hierarchyPath },
		// });
	};

	const renderCard = ({ deviceItem, hierarchyPath }, idx) => {
		const selected = manageMode && isDeviceSelected(deviceItem);
		return (
			<div
				key={idx}
				className={`flex flex-col rounded-[1.25rem] cursor-pointer border transition-all duration-200 h-[260px] ${
					manageMode
						? selected
							? "border-[rgba(201,163,95,1)] shadow-[0_0_0_2px_rgba(201,163,95,0.2)]"
							: "border-[rgba(216,210,202,0.6)] hover:border-[rgba(201,163,95,0.4)]"
						: "border-[rgba(216,210,202,0.6)] hover:shadow-[0_8px_28px_rgba(0,0,0,0.09)] hover:-translate-y-0.5"
				}`}
				style={{ backgroundColor: theme.colors.secondary }}
				onClick={() => manageMode && onToggleSelect?.(deviceItem, hierarchyPath)}
			>
				{/* Card body */}
				<div className="flex flex-col flex-1 p-[18px] pb-[14px] min-h-0 overflow-hidden">
					{/* Header */}
					<div className="flex items-start gap-2.5 pb-3 border-b border-[rgba(216,210,202,0.6)] mb-3 flex-shrink-0">
						<div className="w-[34px] h-[34px] rounded-[10px] bg-[rgba(201,163,95,0.12)] flex items-center justify-center flex-shrink-0">
							<PanelIcon />
						</div>
						<div className="min-w-0 flex-1">
							<h2
								className="text-[14px] font-bold leading-tight truncate"
								style={{ color: theme.colors.textPrimary }}
							>
								{flat ? deviceItem?.nick_name : deviceItem?.name}
							</h2>
							{hierarchyPath?.length > 0 && (
								<p
									className="text-[11px] mt-0.5 truncate max-w-[140px]"
									style={{ color: theme.colors.textSecondary }}
								>
									{hierarchyPath?.join(" > ")}
								</p>
							)}
							<p
								className="text-[11px] font-semibold mt-0.5"
								style={{ color: theme.colors.avatarActive }}
							>
								{deviceItem?.switches?.length}{" "}
								{deviceItem?.switches?.length > 1 ? "switches" : "switch"}
							</p>
						</div>
						{/* Checkbox in manage mode */}
						{manageMode && (
							<div
								onClick={(e) => {
									e.stopPropagation();
									onToggleSelect?.(deviceItem, hierarchyPath);
								}}
								className={`w-5 h-5 rounded-[5px] border-2 flex items-center justify-center flex-shrink-0 cursor-pointer transition-colors ${
									selected
										? "bg-[rgba(201,163,95,1)] border-[rgba(201,163,95,1)]"
										: "bg-white border-[rgba(216,210,202,1)]"
								}`}
							>
								{selected && (
									<svg width="11" height="9" viewBox="0 0 11 9" fill="none">
										<path
											d="M1 4L4 7L10 1"
											stroke="white"
											strokeWidth="2"
											strokeLinecap="round"
											strokeLinejoin="round"
										/>
									</svg>
								)}
							</div>
						)}
					</div>

					{/* Switch list */}
					<div className="flex flex-col gap-1 items-center flex-1 overflow-hidden">
						{deviceItem?.switches?.slice(0, 3).map((switchItem, switchIndex) => (
							<p
								key={switchIndex}
								className="text-[13px] truncate mw-[50%]"
								style={{ color: theme.colors.textSecondary }}
							>
								{switchIndex + 1}. {switchItem.switch_type}
							</p>
						))}
						{deviceItem?.switches?.length > 3 && (
							<p className="text-[12px] mt-0.5" style={{ color: theme.colors.textSecondary }}>
								+{deviceItem.switches.length - 3} more switches
							</p>
						)}
					</div>
				</div>

				{/* Card footer */}
				{!flat && (
					<div
						className="flex justify-center items-center gap-1.5 py-3 rounded-b-[1.25rem] bg-[rgba(209,207,207,0.06)] border-t border-[rgba(216,210,202,0.6)] flex-shrink-0"
						onClick={() => viewSwitch(deviceItem, hierarchyPath)}
					>
						<p className="text-[13.5px] text-[rgba(201,163,95,1)] font-semibold">View Switches</p>
						<ArrowIcon direction="right" color="rgba(201,163,95,1)" />
					</div>
				)}
			</div>
		);
	};

	return (
		<>
			{/* Device Cards Grid */}
			<div className="flex-1 grid gap-3 grid-cols-[repeat(auto-fill,minmax(210px,1fr))] overflow-y-auto overflow-x-hidden pb-2 mt-2">
				{normalizedDevices.map((item, idx) => renderCard(item, idx))}
			</div>

			{/* Pagination */}
			{showPagination && (
				<div className="flex items-center justify-center pt-3 mt-1 border-t border-[rgba(216,210,202,0.5)] flex-wrap gap-2">
					<div className="flex items-center gap-1.5">
						<div
							className={`w-[34px] h-[34px] flex items-center justify-center rounded-[9px] bg-white border border-[rgba(216,210,202,0.6)] cursor-pointer hover:bg-[rgba(201,163,95,0.08)] transition-colors ${
								page === 1 ? "opacity-40 pointer-events-none" : ""
							}`}
							onClick={() => onPageChange?.(page - 1)}
						>
							<PaginationArrowIcon direction="left" />
						</div>
						{getVisiblePages().map((p) => (
							<div
								key={p}
								onClick={() => onPageChange?.(p)}
								className={`w-[34px] h-[34px] flex items-center justify-center rounded-[9px] cursor-pointer text-[13px] font-semibold transition-colors ${
									p === page
										? "bg-[rgba(201,163,95,1)] text-white"
										: "bg-[#f3f4f6] text-[#4b5563] hover:bg-[#e5e7eb]"
								}`}
							>
								{p}
							</div>
						))}
						<div
							className={`w-[34px] h-[34px] flex items-center justify-center rounded-[9px] bg-white border border-[rgba(216,210,202,0.6)] cursor-pointer hover:bg-[rgba(201,163,95,0.08)] transition-colors ${
								page === totalPages ? "opacity-40 pointer-events-none" : ""
							}`}
							onClick={() => onPageChange?.(page + 1)}
						>
							<PaginationArrowIcon direction="right" color={"rgba(201, 163, 95, 1)"} />
						</div>
					</div>
				</div>
			)}
		</>
	);
};

export default DeviceGrid;
