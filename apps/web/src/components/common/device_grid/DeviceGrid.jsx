// DeviceGrid.jsx
import {
	PanelIcon,
	ArrowIcon,
	PaginationArrowIcon,
	setAllDevicesList,
	setLocation_Id,
	useTheme,
	apiService,
	toastShow,
	hasEmoji,
	hasSpecialChar,
	elementProps,
} from "@packages/shared";
import { useNavigate } from "react-router-dom";
import CryptoJS from "crypto-js";
import { DEVICEID_SECRET_KEY } from "../../../constant";
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

// ── Edit Name Modal ─────────────────────────────────────────────────────────
function EditDeviceNameModal({ device, onClose, onSuccess, theme }) {
	const [name, setName] = useState(device?.name || "");
	const [saving, setSaving] = useState(false);
	const inputRef = useRef(null);
	const trimmedName = name.trim();
	const originalName = (device?.name || "").trim();
	const isNameLengthValid = trimmedName.length >= 2 && trimmedName.length <= 25;
	const unchanged = trimmedName === originalName;
	const canSave = !unchanged && isNameLengthValid;

	useEffect(() => {
		// auto-focus and select all
		const t = setTimeout(() => {
			inputRef.current?.focus();
			inputRef.current?.select();
		}, 120);
		return () => clearTimeout(t);
	}, []);

	const handleSave = async () => {
		if (hasEmoji(trimmedName)) {
			toastShow("Panel name cannot accept emoji");
			return;
		} else if (hasSpecialChar(trimmedName)) {
			toastShow("Panel name cannot contain special characters");
			return;
		}
		if (!canSave || saving) return;
		setSaving(true);
		try {
			const payload = {
				method: "post",
				url: "v3/devices/update-device-name",
				data: { name: name.trim(), device_id: device._id },
			};
			const response = await apiService(payload);
			if (response?.status >= 200 && response?.status <= 299) {
				toastShow("Device name updated successfully!", "success");
				onSuccess?.(device._id, name.trim());
				onClose();
			} else {
				toastShow("Failed to update device name.", "error");
			}
		} catch (err) {
			console.error("Edit device name error:", err);
			toastShow("Something went wrong.", "error");
		} finally {
			setSaving(false);
		}
	};

	return (
		<AnimatePresence>
			<motion.div
				key="edit-name-backdrop"
				initial={{ opacity: 0 }}
				animate={{ opacity: 1 }}
				exit={{ opacity: 0 }}
				transition={{ duration: 0.22 }}
				className="fixed inset-0 z-[100] flex items-center justify-center"
				style={{ background: "rgba(0,0,0,0.75)" }}
				onClick={onClose}
			>
				<motion.div
					key="edit-name-card"
					initial={{ opacity: 0, scale: 0.92, y: 24 }}
					animate={{ opacity: 1, scale: 1, y: 0 }}
					exit={{ opacity: 0, scale: 0.92, y: 20 }}
					transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
					style={{ backgroundColor: theme.colors.card1 }}
					className=" rounded-[24px] w-[420px] max-w-[92vw] p-8 flex flex-col gap-6 shadow-[0_24px_64px_rgba(0,0,0,0.16)]"
					onClick={(e) => e.stopPropagation()}
				>
					{/* Header */}
					<div className="flex items-center gap-3">
						<div
							style={{ backgroundColor: theme.colors.card2 }}
							className="w-11 h-11 rounded-[14px] flex items-center justify-center flex-shrink-0"
						>
							<svg
								width="20"
								height="20"
								viewBox="0 0 24 24"
								fill="none"
								stroke="rgba(201,163,95,1)"
								strokeWidth="2"
								strokeLinecap="round"
								strokeLinejoin="round"
							>
								<path d="M12 20h9" />
								<path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
							</svg>
						</div>
						<div>
							<h2
								style={{ color: theme.colors.textPrimary }}
								className="text-[18px] font-bold leading-tight"
							>
								Edit Device Name
							</h2>
							<p className="text-[12px] mt-0.5" style={{ color: theme.colors.textSecondary }}>
								Update the display name for this device
							</p>
						</div>
					</div>

					{/* Input */}
					<div className="flex flex-col gap-2">
						<label
							style={{ color: theme.colors.textPrimary }}
							className="text-[12px] font-semibold tracking-wide uppercase"
						>
							Device Name
						</label>
						<motion.div whileFocus={{ scale: 1.01 }} className="relative">
							<input
								{...elementProps("DeviceGrid_EnterDeviceName_Input")}
								ref={inputRef}
								type="text"
								value={name}
								onChange={(e) => setName(e.target.value)}
								onKeyDown={(e) => {
									if (e.key === "Enter" && canSave) handleSave();
									if (e.key === "Escape") onClose();
								}}
								className="w-full h-12 px-4 rounded-[14px] border-2 border-transparent text-[15px] font-medium transition-all"
								style={{
									outline: "none",
									boxShadow: "none",
									backgroundColor: theme.colors.card2,
									borderColor: theme.colors.divider1,
									color: theme.colors.textPrimary,
								}}
								// onFocus={(e) => {
								// 	e.target.style.borderColor = "rgba(201,163,95,0.7)";
								// 	e.target.style.backgroundColor = "#fff";
								// }}
								// onBlur={(e) => {
								// 	e.target.style.borderColor = "transparent";
								// 	e.target.style.backgroundColor = "rgba(244,244,244,1)";
								// }}
								placeholder="Enter device name..."
								maxLength={25}
							/>
						</motion.div>
						<AnimatePresence>
							{canSave && (
								<motion.p
									initial={{ opacity: 0, y: -4 }}
									animate={{ opacity: 1, y: 0 }}
									exit={{ opacity: 0, y: -4 }}
									transition={{ duration: 0.18 }}
									className="text-[11px]  font-medium"
									style={{ color: theme.colors.primaryBrand }}
								>
									Name changed — ready to save
								</motion.p>
							)}
						</AnimatePresence>
					</div>

					{/* Buttons */}
					<div className="flex gap-3">
						<motion.button
							whileHover={{ scale: 1.02 }}
							whileTap={{ scale: 0.97 }}
							onClick={onClose}
							className="flex-1 h-12 flex items-center justify-center rounded-full border bg-white text-[14px] font-medium cursor-pointer hover:bg-gray-50 transition-colors"
							style={{
								border: `1px solid ${theme.colors.divider1}`,
								backgroundColor: theme.colors.card2,
								color: theme.colors.textSecondary,
							}}
						>
							Cancel
						</motion.button>
						<motion.button
							whileHover={canSave && !saving ? { scale: 1.02 } : {}}
							whileTap={canSave && !saving ? { scale: 0.97 } : {}}
							onClick={handleSave}
							disabled={!canSave || saving}
							className={`flex-1 h-12 flex items-center justify-center rounded-full text-[14px] font-semibold border-none transition-all text-white ${
								!canSave || saving
									? "cursor-not-allowed opacity-45"
									: "cursor-pointer hover:opacity-90"
							}`}
							style={{ backgroundColor: theme.colors.primaryBrand }}
						>
							{saving ? (
								<svg
									width="18"
									height="18"
									viewBox="0 0 24 24"
									fill="none"
									stroke="white"
									strokeWidth="2.5"
									strokeLinecap="round"
									className="animate-spin"
								>
									<path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
								</svg>
							) : (
								"Save"
							)}
						</motion.button>
					</div>
				</motion.div>
			</motion.div>
		</AnimatePresence>
	);
}

// ── Device Card Three-Dot Menu ────────────────────────────────────────────────
function DeviceThreeDotMenu({ deviceItem, onEditName }) {
	const { theme } = useTheme();
	const [open, setOpen] = useState(false);
	const menuRef = useRef(null);

	useEffect(() => {
		if (!open) return;
		const close = (e) => {
			if (!menuRef.current?.contains(e.target)) setOpen(false);
		};
		document.addEventListener("mousedown", close);
		return () => document.removeEventListener("mousedown", close);
	}, [open]);

	return (
		<div ref={menuRef} className="relative" onClick={(e) => e.stopPropagation()}>
			<motion.button
				whileHover={{ scale: 1.1 }}
				whileTap={{ scale: 0.92 }}
				onClick={() => setOpen((v) => !v)}
				className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-[rgba(201,163,95,0.12)] transition-colors"
			>
				<svg width="15" height="15" viewBox="0 0 24 24" fill="none">
					<circle cx="12" cy="5" r="1.8" fill="#9CA3AF" />
					<circle cx="12" cy="12" r="1.8" fill="#9CA3AF" />
					<circle cx="12" cy="19" r="1.8" fill="#9CA3AF" />
				</svg>
			</motion.button>

			<AnimatePresence>
				{open && (
					<motion.div
						initial={{ opacity: 0, scale: 0.88, y: -6 }}
						animate={{ opacity: 1, scale: 1, y: 0 }}
						exit={{ opacity: 0, scale: 0.88, y: -6 }}
						transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
						className="absolute right-0 top-9 z-50 bg-white rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.13)]  overflow-hidden w-40"
						style={{
							backgroundColor: theme.colors.card2,
							border: `1px solid ${theme.colors.divider1}`,
						}}
						onClick={(e) => e.stopPropagation()}
					>
						<button
							{...elementProps("DeviceGrid_Button")}
							onClick={() => {
								setOpen(false);
								onEditName(deviceItem);
							}}
							className="w-full text-left px-4 py-3 text-[13px] font-medium  hover:bg-[rgba(201,163,95,0.07)] transition-colors flex items-center gap-2.5"
							style={{ color: theme.colors.textPrimary }}
						>
							<svg
								width="13"
								height="13"
								viewBox="0 0 24 24"
								fill="none"
								stroke={theme.colors.primaryBrand}
								strokeWidth="2"
								strokeLinecap="round"
								strokeLinejoin="round"
							>
								<path d="M12 20h9" />
								<path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
							</svg>
							Edit Name
						</button>
					</motion.div>
				)}
			</AnimatePresence>
		</div>
	);
}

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
	onDeviceNameUpdate,
}) => {
	const { theme } = useTheme();
	const navigate = useNavigate();
	const [editTarget, setEditTarget] = useState(null); // deviceItem being edited
	const normalizeDeviceRole = (roleValue) => {
		if (roleValue === null || roleValue === undefined || roleValue === "") return null;
		const numericRole = Number(roleValue);
		return Number.isNaN(numericRole) ? "unknown" : numericRole;
	};
	const canEditDeviceName = (deviceItem) => {
		const roleValue = normalizeDeviceRole(deviceItem?.role);
		return roleValue == null || roleValue === 1;
	};
	const handleEditName = (deviceItem) => {
		if (!canEditDeviceName(deviceItem)) {
			toastShow("You don't have access to change the device name.", "error");
			return;
		}
		setEditTarget(deviceItem);
	};
	const isDeviceSelected = (deviceItem) =>
		selectedDevices.some(
			(d) =>
				d.deviceItem.device_id
					? d.deviceItem.device_id === deviceItem.device_id // flat API
					: d.deviceItem._id === deviceItem._id, // nested API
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
				})),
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
			DEVICEID_SECRET_KEY,
		).toString();

		navigate(`/switches?id=${encodeURIComponent(encrypted)}`);
		// navigate("/switches", {
		// 	state: { deviceItem, hierarchyPath },
		// });
	};

	const handleDeviceNameUpdate = (deviceId, newName) => {
		onDeviceNameUpdate?.(deviceId, newName);
	};

	const renderCard = ({ deviceItem, hierarchyPath }, idx) => {
		const selected = manageMode && isDeviceSelected(deviceItem);
		const canEditName = canEditDeviceName(deviceItem);
		return (
			<div
				key={idx}
				className={`relative flex flex-col rounded-[1.25rem] cursor-pointer transition-all duration-200 h-[260px] ${
					manageMode
						? selected
							? "shadow-[0_0_0_2px_rgba(201,163,95,0.5)]"
							: ""
						: "hover:shadow-[0_8px_28px_rgba(0,0,0,0.09)] hover:-translate-y-0.5"
				}`}
				style={{ backgroundColor: theme.colors.card1 }}
				onClick={() => manageMode && onToggleSelect?.(deviceItem, hierarchyPath)}
			>
				{!manageMode && canEditName && (
					<div className="absolute top-3 right-3 z-10">
						<DeviceThreeDotMenu deviceItem={deviceItem} onEditName={handleEditName} />
					</div>
				)}

				{/* Card body */}
				<div className="flex flex-col flex-1 p-[18px] pb-[14px] min-h-0 overflow-hidden">
					{/* Header */}
					<div
						className="flex items-start gap-2.5 pb-3 mb-3 flex-shrink-0"
						style={{ borderBottom: `1px solid ${theme.colors.divider1}` }}
					>
						<div
							className="w-[34px] h-[34px] rounded-[10px] flex items-center justify-center flex-shrink-0"
							style={{ backgroundColor: theme.colors.primaryActive }}
						>
							<PanelIcon />
						</div>
						<div className="min-w-0 flex-1 pr-6">
							<h2
								className="text-[14px] font-bold leading-tight truncate"
								style={{ color: theme.colors.textPrimary }}
							>
								{flat ? deviceItem?.nick_name : deviceItem?.name}
							</h2>
							{hierarchyPath?.length > 0 && (
								<div className="relative group max-w-[140px]">
									<p
										className="text-[11px] mt-0.5 truncate"
										style={{ color: theme.colors.textSecondary }}
									>
										{hierarchyPath.join(" > ")}
									</p>

									<div className="absolute left-0 top-full mt-1 hidden group-hover:block z-50 bg-black text-white text-[11px] px-2 py-1 rounded whitespace-nowrap shadow-lg">
										{hierarchyPath.join(" > ")}
									</div>
								</div>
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
								className="w-5 h-5 rounded-[5px] border-2 flex items-center justify-center flex-shrink-0 cursor-pointer transition-colors"
								style={{
									backgroundColor: selected ? theme.colors.primaryBrand : "transparent",
									borderColor: selected ? theme.colors.primaryBrand : theme.colors.textSecondary,
								}}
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
						className="flex justify-center items-center gap-1.5 py-3 rounded-b-[1.25rem] flex-shrink-0"
						style={{ backgroundColor: theme.colors.card2 }}
						onClick={() => viewSwitch(deviceItem, hierarchyPath)}
					>
						<p className="text-[13.5px] font-semibold" style={{ color: theme.colors.primaryBrand }}>
							View Switches
						</p>
						<ArrowIcon direction="right" color={theme.colors.primaryBrand} />
					</div>
				)}
			</div>
		);
	};

	return (
		<>
			{/* Edit Device Name Modal */}
			<AnimatePresence>
				{editTarget && (
					<EditDeviceNameModal
						device={editTarget}
						onClose={() => setEditTarget(null)}
						onSuccess={handleDeviceNameUpdate}
						theme={theme}
					/>
				)}
			</AnimatePresence>

			{/* Device Cards Grid */}
			<div className="flex-1 grid gap-3 grid-cols-2 sm:grid-cols-[repeat(auto-fill,minmax(210px,1fr))] overflow-y-auto overflow-x-hidden mt-2 p-2">
				{normalizedDevices.map((item, idx) => renderCard(item, idx))}
			</div>

			{/* Pagination */}
			{showPagination && (
				<div
					className="flex items-center justify-center pt-3 mt-1 flex-wrap gap-2"
					style={{ borderTop: `1px solid ${theme.colors.divider1}` }}
				>
					<div className="flex items-center gap-1.5">
						<div
							className={`w-[34px] h-[34px] flex items-center justify-center rounded-[9px] bg-white border border-[rgba(216,210,202,0.6)] cursor-pointer hover:bg-[rgba(201,163,95,0.08)] transition-colors ${
								page === 1 ? "opacity-40 pointer-events-none" : ""
							}`}
							style={{
								backgroundColor: theme.colors.primaryActive,
								border: `1px solid ${theme.colors.divider1}`,
							}}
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
							<PaginationArrowIcon direction="right" color={theme.colors.primaryBrand} />
						</div>
					</div>
				</div>
			)}
		</>
	);
};

export default DeviceGrid;
