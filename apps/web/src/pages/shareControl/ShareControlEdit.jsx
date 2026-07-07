import React, { useEffect, useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "@innomate/theme";
import { useLocation, useNavigate } from "react-router-dom";
import { ROUTE_PATHS } from "../../routes/routePaths";
import { ApartmentIconSVG, removeSpecificAccess, toastError, toastSuccess, getDeviceCount, getVisualType, normalizeGroups, getAllChanges, getSharedUsers, DeviceIcon, shareLocation, APP_CONFIG, elementProps, HomeIconSVG } from "@packages/shared";
import ScreenHeader from "../../components/common/ScreenHeader";
import ConformationModal from "../../components/common/ConformationModel";
import { FONT } from "../../config/fontConfig";

// ── Icons ─────────────────────────────────────────────────────────────────────
const TrashIcon = () => (
	<svg
		width="16"
		height="16"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2"
		strokeLinecap="round"
		strokeLinejoin="round"
	>
		<polyline points="3 6 5 6 21 6" />
		<path d="M19 6l-1 14H6L5 6" />
		<path d="M10 11v6M14 11v6" />
		<path d="M9 6V4h6v2" />
	</svg>
);
const ChevronRightIcon = () => (
	<svg
		width="11"
		height="11"
		viewBox="0 0 24 24"
		fill="none"
		stroke="#b0a090"
		strokeWidth="2.5"
		strokeLinecap="round"
	>
		<polyline points="9 18 15 12 9 6" />
	</svg>
);
const PlusIcon = () => (
	<svg
		width="13"
		height="13"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2.5"
		strokeLinecap="round"
	>
		<line x1="12" y1="5" x2="12" y2="19" />
		<line x1="5" y1="12" x2="19" y2="12" />
	</svg>
);
const ArrowIcon = () => (
	<svg
		width="10"
		height="10"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2.5"
		strokeLinecap="round"
	>
		<line x1="5" y1="12" x2="19" y2="12" />
		<polyline points="12 5 19 12 12 19" />
	</svg>
);

// ── Role helpers ───────────────────────────────────────────────────────────────
const ACCESS_OPTIONS = [
	{ label: "Full", value: "1" },
	{ label: "Partial", value: "2" },
	{ label: "View", value: "3" },
];
const ROLE_LABEL = { 1: "Full", 2: "Partial", 3: "View", 1: "Full", 2: "Partial", 3: "View" };

const toLabel = (val) => ROLE_LABEL[val] ?? "Full";

const normalizePath = (path) => (Array.isArray(path) ? path.filter(Boolean) : []);

const groupKeyFrom = (type, path) =>
	`${String(type ?? "location").toLowerCase()}::${path.join("|")}`;

const buildGroupType = (rawType, path = []) => {
	if (rawType) return String(rawType).toLowerCase();
	if (path.length <= 1) return "home";
	if (path.length === 2) return "floor";
	return "room";
};

const buildGroupsFromSharedByMe = (raw = {}) => {
	const locations = Array.isArray(raw?.locations) ? raw.locations : [];
	const devices = Array.isArray(raw?.devices) ? raw.devices : [];

	const deviceBuckets = devices.reduce((acc, device) => {
		const locationId = device?.location_id;
		if (!locationId) return acc;

		if (!acc[locationId]) {
			acc[locationId] = {
				path: normalizePath(device?.location_path),
				dev_role: String(device?.dev_role ?? "2"),
				names: [],
				ids: [],
			};
		}

		if (device?.device_name) {
			acc[locationId].names.push(device.device_name);
		}
		if (device?.device_id) {
			acc[locationId].ids.push(device.device_id);
		}

		return acc;
	}, {});

	const groupsMap = new Map();
	const consumedLocationIds = new Set();

	const upsertGroup = (type, path) => {
		const key = groupKeyFrom(type, path);
		if (!groupsMap.has(key)) {
			groupsMap.set(key, { type, bread_crumb: path, locations: [] });
		}
		return groupsMap.get(key);
	};

	locations.forEach((location) => {
		const locationId = location?.location_id;
		if (!locationId) return;

		const bucket = deviceBuckets[locationId];
		const path = normalizePath(location?.path).length
			? normalizePath(location?.path)
			: normalizePath(bucket?.path);
		const type = buildGroupType(location?.type, path);
		const group = upsertGroup(type, path);

		group.locations.push({
			...location,
			name: location?.name || path[path.length - 1] || "Location",
			dev_role: String(location?.dev_role ?? bucket?.dev_role ?? "1"),
			devices: bucket?.names ?? [],
			device_ids: bucket?.ids ?? [],
			device_count: bucket?.names?.length ?? 0,
			bread_crumb: path,
		});

		consumedLocationIds.add(locationId);
	});

	Object.entries(deviceBuckets).forEach(([locationId, bucket]) => {
		if (consumedLocationIds.has(locationId)) return;

		const path = normalizePath(bucket?.path);
		const type = buildGroupType(null, path);
		const group = upsertGroup(type, path);

		group.locations.push({
			location_id: locationId,
			name: path[path.length - 1] || "Location",
			dev_role: String(bucket?.dev_role ?? "2"),
			devices: Array.isArray(bucket?.names) ? bucket.names : [],
			device_ids: Array.isArray(bucket?.ids) ? bucket.ids : [],
			device_count: Array.isArray(bucket?.names) ? bucket.names.length : 0,
			bread_crumb: path,
			is_device_only_share: true,
		});
	});

	return Array.from(groupsMap.values());
};

function AccessPill({ item, onChangeRole, brand, theme }) {
	return (
		<motion.div
			layout
			className="rounded-full p-0.5 flex"
			style={{ backgroundColor: theme.colors.card2 }}
		>
			{ACCESS_OPTIONS.map((opt) => {
				const active = String(item.pending_role) === opt.value;
				return (
					<button
						{...elementProps("ShareControlEdit_Button1")}
						key={opt.value}
						onClick={() => onChangeRole(item.location_id, opt.value)}
						className="relative text-[11px] font-semibold px-3 py-2.5 rounded-full flex-1 transition-colors"
						style={{ color: active ? "#fff" : "#9d9085" }}
					>
						{active && (
							<motion.span
								layoutId={`pill-${item.location_id}`}
								className="absolute inset-0 rounded-full"
								style={{ backgroundColor: brand }}
								transition={{ type: "spring", stiffness: 500, damping: 34 }}
							/>
						)}
						<span className="relative z-2">{opt.label}</span>
					</button>
				);
			})}
		</motion.div>
	);
}

function RoomCard({ item, onDelete, onChangeRole, userId, bread_crumb, theme, type }) {
	const brand = theme?.colors?.primaryBrand ?? "#C8A882";
	const originalRole = toLabel(item.original_role);
	const pendingRole = toLabel(item.pending_role);
	const changed = String(item.pending_role) !== String(item.original_role);
	const visualType = getVisualType(item, bread_crumb);
	const deviceCount = getDeviceCount(item);
	const iconTint = changed ? brand : "#c7aa76";

	const Placeholder = () => {
		if (visualType === "apartment") return <ApartmentIconSVG size={60} color={iconTint} />;
		if (visualType === "home") return <HomeIconSVG size={60} color={iconTint} />;
		if (visualType === "floor") return <HomeIconSVG size={60} color={iconTint} />;
		if (visualType === "device") return <DeviceIcon size={60} color={iconTint} />;
	};

	const devices = Array.isArray(item.devices) ? item.devices : [];
	const MAX = 6;
	const visible = devices.slice(0, MAX);
	const extra = devices.length - MAX;

	return (
		<motion.div
			layout
			initial={{ opacity: 0, y: 20, scale: 0.97 }}
			animate={{ opacity: 1, y: 0, scale: 1 }}
			exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
			transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
			whileHover={{ y: -4, transition: { duration: 0.18 } }}
			className="relative flex flex-col rounded-3xl overflow-hidden px-3"
			style={{
				backgroundColor: theme.colors.card1 || "#fff",
				boxShadow: changed
					? `0 0 0 2px ${brand}, 0 10px 32px rgba(32,20,8,0.12)`
					: "0 2px 16px rgba(32,20,8,0.07)",
			}}
		>
			<div
          {...elementProps("ShareControlEdit_Container")} className="relative flex w-full overflow-hidden py-3 ">
				<div
					style={{ width: "30%" }}
					className="h-full w-full rounded-full md:rounded-2xl   overflow-hidden relative"
				>
					{item.catagory_image ? (
						<img
							src={
								userId
									? `${APP_CONFIG.BASEURL}users/v2/download-room-images?user_id=${userId}&file_name=${encodeURIComponent(item.catagory_image)}`
									: item.catagory_image
							}
							className="absolute inset-0 w-full h-full object-cover"
						/>
					) : (
						<div
							className="absolute inset-0 flex items-center justify-center  w-full h-full"
							style={{
								backgroundColor: theme.colors.card2 || "#fff",
							}}
						>
							<Placeholder />
						</div>
					)}
				</div>

				<div style={{ width: "70%" }} className="flex  flex-col h-full relative">
					<div className="flex  items-start justify-between ">
						<div className=""></div>
						<button
							{...elementProps("ShareControlEdit_Button2")}
							onClick={() => onDelete(item, type)}
							className=" w-7 h-7 rounded-full flex items-center justify-center  hover:bg-red-500/70"
							style={{ color: "red" }}
						>
							<TrashIcon />
						</button>
					</div>
					<div className=" flex items-start justify-start  pl-3">
						<div className="flex flex-col items-start  ">
							<div className="min-w-0">
								<p
									className="text-sm font-semibold truncate text-stone-800"
									style={{
										fontFamily: "'Georgia', serif",
										fontSize: FONT.SMALL,
										color: theme.colors.textPrimary,
									}}
								>
									{item.name}
								</p>
							</div>
							{/* {item.bread_crumb && (
								<p className="text-[10px] text-stone-400 mt-0.5 truncate">
									{Array.isArray(item.bread_crumb) ? item.bread_crumb.join(" › ") : ""}
								</p>
							)} */}
							<span
								style={{ color: theme.colors.primaryBrand, fontSize: FONT.SMALL }}
								className="shrink-0 flex items-center gap-1 font-bold text-[11px]"
							>
								{deviceCount} Devices
							</span>
						</div>
					</div>
					<div className="pl-3 h-7 flex items-center">
						<div
							style={{
								fontSize: FONT.SMALL,
								backgroundColor: theme.colors.primaryBrand + "1e",
								color: theme.colors.primaryBrand,
							}}
							className={`flex p-1 px-2 items-center font-semibold rounded-full w-fit flex-wrap transition-opacity ${
								changed ? "opacity-100 visible" : "opacity-0 invisible"
							}`}
						>
							{originalRole}

							<ArrowIcon />

							{pendingRole}
						</div>
					</div>

					{/* Name + device count */}
				</div>
			</div>

			{/* Card body */}
			<div className="  pb-3.5 flex flex-col gap-2.5 flex-1 border-t border-stone-200 ">
				<div>
					<p className="text-[10px] font-semibold text-stone-400 uppercase tracking-wide mb-1.5">
						Access Control
					</p>
					<AccessPill item={item} onChangeRole={onChangeRole} brand={brand} theme={theme} />
				</div>

				{visible.length > 0 && (
					<div className="text-[10px] font-semibold text-stone-400 uppercase tracking-wide ">
						Devices
					</div>
				)}

				{/* Device list */}
				{visible.length > 0 ? (
					<div className="grid grid-cols-2 gap-x-2 gap-y-0.5">
						{visible.map((d, i) => (
							<p key={i} className="text-[10px] text-stone-500 truncate">
								{i + 1}. {d}
							</p>
						))}
						{extra > 0 && (
							<p className="text-[10px] font-semibold col-span-2 mt-0.5" style={{ color: brand }}>
								+{extra} more devices
							</p>
						)}
					</div>
				) : (
					<p className="text-[10px] text-stone-500">No devices to display</p>
				)}
				{/* View All */}

				{devices.length > 10 && (
					<button
						{...elementProps("ShareControlEdit_Button3")}
						className="flex items-center gap-1 text-[11px] font-semibold mt-auto pt-1"
						style={{ color: brand }}
						onClick={(e) => e.stopPropagation()}
					>
						View All Devices <ChevronRightIcon />
					</button>
				)}
			</div>
		</motion.div>
	);
}

// ── Main Component ─────────────────────────────────────────────────────────────
function ShareControlEdit() {
	// const res = useLocation().state || {};

	const {
		username,
		profile_img,
		devices_count,
		location_count,
		user_id: userId,
	} = useLocation().state || {};
	const navigate = useNavigate();
	const { theme } = useTheme();
	const brand = theme?.colors?.primaryBrand ?? "#C8A882";
	const ImgUrl = profile_img
		? APP_CONFIG.BASEURL + `users/download-image?file_name=` + profile_img
		: null;

	const [groups, setGroups] = useState([]);
	const [loading, setLoading] = useState(true);
	const [saving, setSaving] = useState(false);
	const [saved, setSaved] = useState(false);
	const [conformation, setConformation] = useState(false);
	const [selectedData, setSelectedData] = useState(null);
	const [exitConfirmVisible, setExitConfirmVisible] = useState(false);
	const [forceWarning, setForceWarning] = useState(false);
	const [leaveAfterConfirm, setLeaveAfterConfirm] = useState(false);
	const scrollRef = useRef(null);

	const unsavedChanges = getAllChanges(groups);
	const hasUnsaved = unsavedChanges.length > 0;

	useEffect(() => {
		const el = scrollRef.current;
		if (!el) return;
		el.style.overflow = conformation || exitConfirmVisible ? "hidden" : "";
		return () => {
			if (el) el.style.overflow = "";
		};
	}, [conformation, exitConfirmVisible]);

	useEffect(() => {
		const handler = (e) => {
			if (!hasUnsaved) return;
			e.preventDefault();
			e.returnValue = "";
		};
		window.addEventListener("beforeunload", handler);
		return () => window.removeEventListener("beforeunload", handler);
	}, [hasUnsaved]);

	useEffect(() => {
		(async () => {
			setLoading(true);
			try {
				const result = await getSharedUsers(userId);
				const raw = result?.data ?? result;
				setGroups(normalizeGroups(buildGroupsFromSharedByMe(raw)));
			} catch (e) {
				//console.error(e);
			} finally {
				setLoading(false);
			}
		})();
	}, [userId]);
	console.log(groups);

	const handleDeleted = (item, type) => {
		setSelectedData({ ...item, type });
		setConformation(true);
	};

	const conformationResponse = async () => {
		setConformation(false);
		try {
			const result = await removeSpecificAccess(selectedData?.location_id, userId);
			if (result === "success" || result?.status === "success" || result?.success === true) {
				toastSuccess("Access removed successfully");
				const locId = selectedData.location_id;
				setGroups((prev) =>
					prev
						.map((g) => ({
							...g,
							locations: (g.locations ?? []).filter((l) => l.location_id !== locId),
						}))
						.filter((g) => (g.locations ?? []).length > 0),
				);
			}
		} catch (e) {
			toastError(e?.message || "Failed to remove access");
		}
	};

	const handleRoleChange = useCallback((locationId, nextRole) => {
		setGroups((prev) =>
			prev.map((g) => ({
				...g,
				locations: (g.locations ?? []).map((l) =>
					l.location_id === locationId
						? { ...l, pending_role: String(nextRole), dev_role: String(nextRole) }
						: l,
				),
			})),
		);
	}, []);

	const handleExit = useCallback(() => {
		if (hasUnsaved) {
			setLeaveAfterConfirm(true);
			setExitConfirmVisible(true);
			return;
		}
		navigate(ROUTE_PATHS.SHARE_CONTROL);
	}, [hasUnsaved, navigate]);

	const handleDiscardAndExit = useCallback(() => {
		setExitConfirmVisible(false);
		if (leaveAfterConfirm) navigate(ROUTE_PATHS.SHARE_CONTROL);
		setLeaveAfterConfirm(false);
	}, [leaveAfterConfirm, navigate]);

	const buildSavePayload = useCallback(() => {
		const locationIdsPayload = unsavedChanges
			.filter((change) => !change.is_device_only_share)
			.map((change) => ({
				location_id: change.location_id,
				role: change.pending_role,
			}));

		const deviceIdsPayload = unsavedChanges
			.filter((change) => change.is_device_only_share && (change.device_ids?.length ?? 0) > 0)
			.map((change) => ({
				location_id: change.location_id,
				devices: (change.device_ids || []).filter(Boolean).map((deviceId) => ({
					device_id: deviceId,
					role: change.pending_role,
				})),
			}))
			.filter((entry) => entry.devices.length > 0);

		return {
			locationIdsPayload,
			deviceIdsPayload,
			isRecursivePayload: locationIdsPayload.length > 0,
		};
	}, [unsavedChanges]);

	const markChangesAsSaved = useCallback(() => {
		setGroups((prev) =>
			prev.map((g) => ({
				...g,
				locations: (g.locations ?? []).map((l) => ({
					...l,
					original_role: String(l.pending_role),
					dev_role: String(l.pending_role),
				})),
			})),
		);
		setSaved(true);
		setTimeout(() => setSaved(false), 1800);
		toastSuccess("Access updated successfully");
	}, []);

	const submitRoleChanges = useCallback(
		async (forceFlag = false) => {
			const { locationIdsPayload, deviceIdsPayload, isRecursivePayload } = buildSavePayload();
			await shareLocation(
				username,
				locationIdsPayload,
				deviceIdsPayload,
				forceFlag,
				isRecursivePayload,
				"smart_panel",
			);
			markChangesAsSaved();
		},
		[buildSavePayload, markChangesAsSaved, username],
	);

	const handleSave = async () => {
		if (saving) return;
		if (!hasUnsaved) {
			toastSuccess("No changes to save");
			return;
		}
		setSaving(true);
		try {
			await submitRoleChanges(false);
		} catch (e) {
			if (Number(e?.status) === 409) {
				setForceWarning(true);
				return;
			}
			toastError(e?.message || "Failed to save changes");
		} finally {
			setSaving(false);
		}
	};

	const handleForceConfirm = async () => {
		if (saving) return;
		setSaving(true);
		setForceWarning(false);
		try {
			await submitRoleChanges(true);
		} catch (e) {
			toastError(e?.message || "Failed to save changes");
		} finally {
			setSaving(false);
		}
	};

	const containerVariants = { hidden: {}, visible: { transition: { staggerChildren: 0.06 } } };

	return (
		<div
			className="relative w-full h-full flex flex-col overflow-hidden"
			style={{ backgroundColor: theme.colors.background }}
		>
			<ScreenHeader
				title="User Control"
				subtitle="Manage user access across your smart spaces"
				onBack={handleExit}
				rightSlot={
					<motion.button
						onClick={handleSave}
						whileHover={{ scale: 1.04 }}
						whileTap={{ scale: 0.96 }}
						disabled={saving}
						className="h-10 px-6 rounded-full text-sm font-semibold text-white flex items-center gap-2"
						style={{
							backgroundColor: saved ? "#22c55e" : hasUnsaved ? brand : `${brand}70`,
							boxShadow: hasUnsaved && !saved ? `0 8px 24px ${brand}50` : "none",
							transition: "background-color .3s",
						}}
					>
						<AnimatePresence mode="wait">
							{saving ? (
								<motion.span
									key="spin"
									initial={{ opacity: 0 }}
									animate={{ opacity: 1 }}
									exit={{ opacity: 0 }}
									className="w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin block"
								/>
							) : saved ? (
								<motion.span
									key="saved"
									initial={{ opacity: 0, y: 4 }}
									animate={{ opacity: 1, y: 0 }}
									exit={{ opacity: 0, y: -4 }}
								>
									✓ Saved
								</motion.span>
							) : (
								<motion.span
									key="save"
									initial={{ opacity: 0, y: 4 }}
									animate={{ opacity: 1, y: 0 }}
									exit={{ opacity: 0, y: -4 }}
									className="flex items-center gap-2"
								>
									Save
									{hasUnsaved && (
										<span className="w-5 h-5 rounded-full bg-white/25 text-[11px] font-bold flex items-center justify-center">
											{unsavedChanges.length}
										</span>
									)}
								</motion.span>
							)}
						</AnimatePresence>
					</motion.button>
				}
			/>
			<ConformationModal
				visible={forceWarning}
				onCancel={() => setForceWarning(false)}
				title="Access Conflicts Detected"
				message="Some changes were saved, but a few failed due to permission issues. Please review your changes and try again."
				button1="Force Save"
				button2="Cancel"
				theme={theme}
				onConfirm={handleForceConfirm}
				icon={<TrashIcon />}
			/>

			<ConformationModal
				visible={conformation}
				onCancel={() => setConformation(false)}
				title="Remove Access"
				message="Are you sure you want to remove access for this location?"
				button1="Remove"
				button2="Cancel"
				theme={theme}
				icon={<TrashIcon />}
				onConfirm={conformationResponse}
			/>

			<ConformationModal
				visible={exitConfirmVisible}
				onCancel={() => {
					setExitConfirmVisible(false);
					setLeaveAfterConfirm(false);
				}}
				title="Unsaved Changes"
				message="You changed access roles. Exit without saving?"
				button1="Discard"
				button2="Stay"
				theme={theme}
				icon={<TrashIcon />}
				onConfirm={handleDiscardAndExit}
			/>

			{/* User row */}

			<div className="px-4 pt-2 pb-3 shrink-0">
				<motion.div
					initial={{ opacity: 0, y: 12 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.44, ease: [0.22, 1, 0.36, 1] }}
					className="flex items-center gap-3 rounded-3xl px-4 py-3"
					style={{
						backgroundColor: theme.colors.card1 || "#fff",
						backdropFilter: "blur(8px)",
						boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
					}}
				>
					<div
						className="w-12 h-12 rounded-2xl shrink-0 overflow-hidden flex items-center justify-center text-white font-semibold text-base"
						style={{ backgroundColor: brand }}
					>
						{profile_img ? (
							<img src={ImgUrl} className="w-full h-full object-cover" alt="" />
						) : (
							(username?.charAt(0)?.toUpperCase() ?? "L")
						)}
					</div>

					<div style={{ fontSize: FONT.SMALL }} className="flex-1 min-w-0">
						<p
							className="text-sm font-semibold text-stone-800 truncate"
							style={{ color: theme.colors.textPrimary }}
						>
							{username ?? "Liam Walker"}
						</p>
						<p className=" text-stone-400 mt-0.5">
							{location_count && `${location_count} locations  `}
							{devices_count > 0 && `${devices_count} devices`}
						</p>
						<AnimatePresence>
							<motion.span
								initial={{ scale: 0, opacity: 0 }}
								animate={{ scale: 1, opacity: 1 }}
								exit={{ scale: 0, opacity: 0 }}
								className=" font-semibold rounded-full px-2.5 py-1 "
								style={{
									backgroundColor: `${brand}18`,
									color: brand,
									visibility: hasUnsaved ? "visible" : "hidden",
									fontSize: FONT.SMALL,
									marginTop: 4,
									display: "inline-block",
								}}
							>
								{unsavedChanges.length} unsaved
							</motion.span>
						</AnimatePresence>
					</div>

					<motion.button
						onClick={() => navigate(ROUTE_PATHS.SHARE_CONTROL_PAGE, { state: { userId, username } })}
						whileHover={{ scale: 1.04 }}
						whileTap={{ scale: 0.96 }}
						className="flex items-center gap-1.5 px-4 py-2.5 rounded-full text-sm font-semibold text-white shrink-0"
						style={{ backgroundColor: brand, boxShadow: `0 4px 14px ${brand}44` }}
					>
						<PlusIcon />
						Add Access
					</motion.button>
				</motion.div>
			</div>

			{/* Scrollable content */}
			<div ref={scrollRef} className="flex-1 min-h-0 overflow-y-auto px-4 pb-8 space-y-6">
				{loading ? (
					<div className="flex items-center justify-center py-20">
						<div
							className="w-8 h-8 rounded-full border-2 animate-spin"
							style={{ borderColor: brand, borderTopColor: "transparent" }}
						/>
					</div>
				) : groups.length === 0 ? (
					<p className="text-center text-stone-400 py-16 text-sm">No shared locations found.</p>
				) : (
					groups.map((group, gi) => (
						<div key={gi} className="space-y-3">
							{Array.isArray(group.bread_crumb) && group.bread_crumb.length > 0 && (
								<motion.div
									initial={{ opacity: 0, x: -6 }}
									animate={{ opacity: 1, x: 0 }}
									transition={{ delay: 0.05 * gi, duration: 0.3 }}
									className="flex items-center gap-1.5 flex-wrap px-1"
								>
									{group.bread_crumb.map((crumb, ci) => (
										<React.Fragment key={ci}>
											<span
												className="text-xs font-semibold"
												style={{ color: ci === group.bread_crumb.length - 1 ? brand : "#a8a29e" }}
											>
												{crumb}
											</span>
											{ci < group.bread_crumb.length - 1 && <ChevronRightIcon />}
										</React.Fragment>
									))}
								</motion.div>
							)}
							<motion.div
								variants={containerVariants}
								initial="hidden"
								animate="visible"
								className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-5 mt-4  gap-3"
							>
								<AnimatePresence mode="popLayout">
									{(group.locations ?? []).map((item) => (
										<RoomCard
											key={item.location_id}
											item={item}
											onDelete={handleDeleted}
											onChangeRole={handleRoleChange}
											userId={userId}
											bread_crumb={group.bread_crumb}
											theme={theme}
											type={group.type}
										/>
									))}
								</AnimatePresence>
							</motion.div>
						</div>
					))
				)}
			</div>
		</div>
	);
}

export default ShareControlEdit;