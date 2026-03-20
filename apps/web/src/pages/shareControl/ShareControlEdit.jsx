import React, { useEffect, useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "@innomate/theme";
import { useLocation, useNavigate } from "react-router-dom";
import { ROUTE_PATHS } from "../../routes/routePaths";
import {
	ApartmentIconSVG,
	BASEURL,
	getSharedHierarchySpecific,
	removeSpecificAccess,
	UpdateSpecificAccess,
	toastError,
	toastSuccess,
} from "@packages/shared";
import ScreenHeader from "../../components/common/ScreenHeader";
import { HomeIconSVG } from "@packages/shared";
import ConformationModal from "../../components/common/ConformationModel";

// ─────────────────────────────────────────────────────────────────────────────
// DUMMY DATA  20 locations across 4 groups
//
// RoomCard location shape:
// {
//   location_id  : string          unique ID
//   name         : string          card title
//   room_image   : string | null   image URL; null -> icon placeholder
//   dev_role     : "1"|"2"|"3"     "1"=Full  "2"=Partial  "3"=View
//   original_role: "1"|"2"|"3"     role at last save  (added by normalizeGroups)
//   pending_role : "1"|"2"|"3"     live editable role (added by normalizeGroups)
//   device_count : number          device count on card
//   devices      : string[]        inline device name list
// }
//
// Group shape:
// { bread_crumb: string[], type: string, locations: Location[] }
// ─────────────────────────────────────────────────────────────────────────────
const dummyHierarchyGroups = [
	{
		type: "room",
		bread_crumb: ["Apartment 2", "Floor 2", "Home 2"],
		locations: [
			{
				location_id: "loc001",
				name: "Bed Room",
				room_image: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=400&q=75",
				dev_role: "1",
				device_count: 6,
				devices: ["Entry Light", "Table Lamp", "Ceiling Fan", "AC", "TV", "Door Lock"],
			},
			{
				location_id: "loc002",
				name: "Vicky Home",
				room_image: null,
				dev_role: "1",
				device_count: 8,
				devices: [
					"Entry Light",
					"Table Lamp",
					"Ceiling Fan",
					"Router",
					"Camera",
					"Curtain",
					"Plug",
					"Fan",
				],
			},
			{
				location_id: "loc003",
				name: "Guest Room",
				room_image: "https://images.unsplash.com/photo-1560185007-cde436f6a4d0?w=400&q=75",
				dev_role: "2",
				device_count: 9,
				devices: [
					"Entry Light",
					"Table Lamp",
					"Ceiling Fan",
					"AC",
					"Door Sensor",
					"Motion",
					"Plug",
					"Speaker",
					"Camera",
				],
			},
			{
				location_id: "loc004",
				name: "Master Bed",
				room_image: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=400&q=75",
				dev_role: "3",
				device_count: 4,
				devices: ["Entry Light", "Table Lamp", "Ceiling Fan", "AC"],
			},
			{
				location_id: "loc005",
				name: "Study Room",
				room_image: null,
				dev_role: "2",
				device_count: 5,
				devices: ["Entry Light", "Table Lamp", "Ceiling Fan", "TV", "Router"],
			},
		],
	},
	{
		type: "room",
		bread_crumb: ["Apartment 3", "Floor 2"],
		locations: [
			{
				location_id: "loc006",
				name: "Bed Room",
				room_image: "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=400&q=75",
				dev_role: "1",
				device_count: 5,
				devices: ["Entry Light", "Table Lamp", "Ceiling Fan", "AC", "Door Lock"],
			},
			{
				location_id: "loc007",
				name: "Bed Room B",
				room_image: "https://images.unsplash.com/photo-1540518614846-7eded433c457?w=400&q=75",
				dev_role: "1",
				device_count: 5,
				devices: ["Entry Light", "Table Lamp", "Ceiling Fan", "AC", "Door Lock"],
			},
			{
				location_id: "loc008",
				name: "Apartment 1",
				room_image: null,
				dev_role: "3",
				device_count: 9,
				devices: [
					"Entry Light",
					"Table Lamp",
					"Ceiling Fan",
					"AC",
					"TV",
					"Camera",
					"Lock",
					"Motion",
					"Plug",
				],
			},
		],
	},
	{
		type: "home",
		bread_crumb: ["Apartment 1", "Floor 1"],
		locations: [
			{
				location_id: "loc009",
				name: "Living Room",
				room_image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400&q=75",
				dev_role: "2",
				device_count: 7,
				devices: [
					"Smart TV",
					"Speaker",
					"Entry Light",
					"Ceiling Fan",
					"AC",
					"Camera",
					"Door Sensor",
				],
			},
			{
				location_id: "loc010",
				name: "Kitchen",
				room_image: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400&q=75",
				dev_role: "3",
				device_count: 4,
				devices: ["Smart Plug", "Exhaust Fan", "Entry Light", "Sensor"],
			},
			{
				location_id: "loc011",
				name: "Guest Room",
				room_image: null,
				dev_role: "1",
				device_count: 6,
				devices: ["Entry Light", "Table Lamp", "Ceiling Fan", "AC", "Door Lock", "TV"],
			},
			{
				location_id: "loc012",
				name: "Study Room",
				room_image: "https://images.unsplash.com/photo-1497366216548-37526070297c?w=400&q=75",
				dev_role: "2",
				device_count: 5,
				devices: ["Entry Light", "Table Lamp", "Router", "Speaker", "AC"],
			},
		],
	},
	{
		type: "floor",
		bread_crumb: ["Tower B", "Floor 5"],
		locations: [
			{
				location_id: "loc013",
				name: "Master Suite",
				room_image: "https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=400&q=75",
				dev_role: "1",
				device_count: 8,
				devices: [
					"Entry Light",
					"Ambient Light",
					"Table Lamp",
					"Ceiling Fan",
					"AC",
					"Door Lock",
					"Camera",
					"Curtain",
				],
			},
			{
				location_id: "loc014",
				name: "Balcony",
				room_image: "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=400&q=75",
				dev_role: "3",
				device_count: 3,
				devices: ["Entry Light", "Motion Sensor", "Camera"],
			},
			{
				location_id: "loc015",
				name: "Dining Room",
				room_image: null,
				dev_role: "2",
				device_count: 5,
				devices: ["Entry Light", "Ceiling Fan", "Smart Plug", "Speaker", "Camera"],
			},
			{
				location_id: "loc016",
				name: "Home Office",
				room_image: "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=400&q=75",
				dev_role: "1",
				device_count: 6,
				devices: ["Entry Light", "Table Lamp", "Router", "AC", "Camera", "Smart Plug"],
			},
			{
				location_id: "loc017",
				name: "Kids Room",
				room_image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400&q=75",
				dev_role: "3",
				device_count: 4,
				devices: ["Entry Light", "Ceiling Fan", "Camera", "Motion Sensor"],
			},
			{
				location_id: "loc018",
				name: "Utility Room",
				room_image: null,
				dev_role: "2",
				device_count: 3,
				devices: ["Smart Plug", "Entry Light", "Sensor"],
			},
			{
				location_id: "loc019",
				name: "Gym Room",
				room_image: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=400&q=75",
				dev_role: "1",
				device_count: 5,
				devices: ["Entry Light", "Ceiling Fan", "AC", "Speaker", "Camera"],
			},
			{
				location_id: "loc020",
				name: "Store Room",
				room_image: null,
				dev_role: "3",
				device_count: 2,
				devices: ["Entry Light", "Motion Sensor"],
			},
		],
	},
];

// ── Icons ─────────────────────────────────────────────────────────────────────
const TrashIcon = () => (
	<svg
		width="14"
		height="14"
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
const ROLE_COLOR = {
	Full: { bg: "rgba(34,197,94,0.13)", text: "#15803d" },
	Partial: { bg: "rgba(245,158,11,0.13)", text: "#b45309" },
	View: { bg: "rgba(99,102,241,0.13)", text: "#4f46e5" },
};
const toLabel = (val) => ROLE_LABEL[val] ?? "Full";

const getDeviceCount = (location) => {
	const c =
		location?.device_count ??
		location?.devices_count ??
		location?.dev_count ??
		location?.no_of_devices ??
		location?.device_total;
	if (typeof c === "number") return c;
	if (Array.isArray(location?.device_ids)) return location.device_ids.length;
	if (Array.isArray(location?.devices)) return location.devices.length;
	return 0;
};

const getVisualType = (item, breadCrumb) => {
	if (item?.room_image) return "image";
	if (!Array.isArray(breadCrumb) || breadCrumb.length === 0) return "apartment";
	if (breadCrumb.length === 1) return "home";
	if (breadCrumb.length === 2) return "floor";
	return "room";
};

const normalizeGroups = (rawGroups) =>
	(rawGroups ?? []).map((group) => ({
		...group,
		locations: (group.locations ?? []).map((loc) => {
			const r = String(loc.dev_role ?? "1");
			return { ...loc, dev_role: r, original_role: r, pending_role: r };
		}),
	}));

const getAllChanges = (groups) =>
	groups.flatMap((group) =>
		(group.locations ?? [])
			.filter((loc) => String(loc.pending_role) !== String(loc.original_role))
			.map((loc) => ({
				location_id: loc.location_id,
				pending_role: String(loc.pending_role),
				type: group.type,
			})),
	);

// ── Access Pill ───────────────────────────────────────────────────────────────
function AccessPill({ item, onChangeRole, brand }) {
	return (
		<motion.div
			layout
			className="rounded-full p-0.5 flex"
			style={{ backgroundColor: "#f0ede8" }}
		>
			{ACCESS_OPTIONS.map((opt) => {
				const active = String(item.pending_role) === opt.value;
				return (
					<button
						key={opt.value}
						onClick={() => onChangeRole(item.location_id, opt.value)}
						className="relative text-[11px] font-semibold px-3 py-1.5 rounded-full flex-1 transition-colors"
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
						<span className="relative z-10">{opt.label}</span>
					</button>
				);
			})}
		</motion.div>
	);
}

// ── Room Card ──────────────────────────────────────────────────────────────────
function RoomCard({ item, onDelete, onChangeRole, userId, bread_crumb, theme, type }) {
	const brand = theme?.colors?.primaryBrand ?? "#C8A882";
	const originalRole = toLabel(item.original_role);
	const pendingRole = toLabel(item.pending_role);
	const changed = String(item.pending_role) !== String(item.original_role);
	const visualType = getVisualType(item, bread_crumb);
	const deviceCount = getDeviceCount(item);
	const iconTint = changed ? brand : "#c7aa76";

	console.log(item);

	const Placeholder = () => {
		if (visualType === "apartment") return <ApartmentIconSVG color={iconTint} />;
		if (visualType === "home") return <HomeIconSVG color={iconTint} />;
		if (visualType === "floor") return <HomeIconSVG color={iconTint} />;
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
			className="relative flex flex-col rounded-3xl overflow-hidden"
			style={{
				backgroundColor: theme.colors.card1 || "#fff",
				boxShadow: changed
					? `0 0 0 2px ${brand}, 0 10px 32px rgba(32,20,8,0.12)`
					: "0 2px 16px rgba(32,20,8,0.07)",
			}}
		>
			{/* Image / Placeholder */}
			<div className="relative flex h-30 shrink-0 overflow-hidden p-3 gap-2">
				{/* Left — Image / Placeholder (50%) */}
				<div
					style={{ width: "30%" }}
					className="h-full w-full rounded-2xl  overflow-hidden relative"
				>
					{item.room_image ? (
						<img
							src={
								userId
									? `${BASEURL}users/v2/download-room-images?user_id=${userId}&file_name=${encodeURIComponent(item.room_image)}`
									: item.room_image
							}
							className="absolute inset-0 w-full h-full object-cover"
						/>
					) : (
						<div
							className="absolute inset-0 flex items-start justify-center p-3 w-full h-full"
							style={{
								background: `radial-gradient(circle at 12% 12%, ${brand}25, transparent 55%), linear-gradient(145deg, #fdfaf7 0%, #f4efe9 100%)`,
							}}
						>
							<Placeholder />
						</div>
					)}
				</div>

				{/* Right — Info (50%) */}
				<div style={{ width: "70%" }} className="flex  flex-col justify-between h-full relative">
					<div className="flex items-start justify-between ">
						{changed ? (
							<motion.div
								initial={{ opacity: 0, scale: 0.8 }}
								animate={{ opacity: 1, scale: 1 }}
								className="self-start rounded-full px-2 py-0.5 text-[10px] font-semibold"
								style={{ backgroundColor: `${brand}18`, color: brand }}
							>
								✦ Changed
							</motion.div>
						) : (
							<div className="self-start rounded-full px-2 py-0.5 text-[10px] font-semibold"></div>
						)}

						{/* Trash — bottom right */}
						<button
							onClick={() => onDelete(item, type)}
							className=" w-7 h-7 rounded-full flex items-center justify-center text-white transition-colors hover:bg-red-500/70"
							style={{ backgroundColor: "rgba(0,0,0,0.32)" }}
						>
							<TrashIcon />
						</button>
					</div>
					<div className="">
						<div className="flex flex-col items-start  gap-2">
							<div className="min-w-0">
								<p
									className="text-sm font-semibold truncate text-stone-800"
									style={{ fontFamily: "'Georgia', serif" }}
								>
									{item.name}
								</p>
							</div>
							{item.bread_crumb && (
								<p className="text-[10px] text-stone-400 mt-0.5 truncate">
									{Array.isArray(item.bread_crumb) ? item.bread_crumb.join(" › ") : ""}
								</p>
							)}
							<span className="shrink-0 flex items-center gap-1 text-[11px] text-stone-500">
								{deviceCount} Devices
							</span>
						</div>
					</div>
					{/* Name + device count */}
				</div>
			</div>

			{/* Card body */}
			<div className="px-3.5 pt-3 pb-3.5 flex flex-col gap-2.5 flex-1">
				{/* Old -> New role */}
				<div className="flex items-center gap-1.5 flex-wrap">
					<span
						className="rounded-full px-2.5 py-0.5 text-[10px] font-semibold"
						style={{ backgroundColor: "#f0ede8", color: "#78716c" }}
					>
						{originalRole}
					</span>
					{changed ? (
						<>
							<span className="text-stone-400">
								<ArrowIcon />
							</span>
							<motion.span
								initial={{ scale: 0.8, opacity: 0 }}
								animate={{ scale: 1, opacity: 1 }}
								className="rounded-full px-2.5 py-0.5 text-[10px] font-semibold"
								style={{ backgroundColor: `${brand}1e`, color: brand }}
							>
								{pendingRole}
							</motion.span>
						</>
					) : (
						<span className="text-[10px] text-stone-400">No changes</span>
					)}
				</div>
				{/* Access Control */}
				<div>
					<p className="text-[10px] font-semibold text-stone-400 uppercase tracking-wide mb-1.5">
						Access Control
					</p>
					<AccessPill item={item} onChangeRole={onChangeRole} brand={brand} />
				</div>
				{/* Device list */}
				{visible.length > 0 && (
					<div className="grid grid-cols-2 gap-x-2 gap-y-0.5">
						{visible.map((d, i) => (
							<p key={i} className="text-[10px] text-stone-500 truncate">
								{i + 1}. {d}
							</p>
						))}
						{extra > 0 && (
							<p className="text-[10px] font-semibold col-span-2 mt-0.5" style={{ color: brand }}>
								+{extra} more switches
							</p>
						)}
					</div>
				)}
				{/* View All */}
				<button
					className="flex items-center gap-1 text-[11px] font-semibold mt-auto pt-1"
					style={{ color: brand }}
					onClick={(e) => e.stopPropagation()}
				>
					View All Devices <ChevronRightIcon />
				</button>
			</div>
		</motion.div>
	);
}

// ── Main Component ─────────────────────────────────────────────────────────────
function ShareControlEdit() {
	const { user_id: userId, username, profile_img, shared_types } = useLocation().state || {};
	const navigate = useNavigate();
	const { theme } = useTheme();
	const brand = theme?.colors?.primaryBrand ?? "#C8A882";

	const [groups, setGroups] = useState([]);
	const [loading, setLoading] = useState(true);
	const [saving, setSaving] = useState(false);
	const [saved, setSaved] = useState(false);
	const [conformation, setConformation] = useState(false);
	const [selectedData, setSelectedData] = useState(null);
	const [exitConfirmVisible, setExitConfirmVisible] = useState(false);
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
				// const result = await getSharedHierarchySpecific(userId);
				// const raw    = result?.data ?? result;
				// setGroups(normalizeGroups(Array.isArray(raw) ? raw : raw ? [raw] : []));
				await new Promise((r) => setTimeout(r, 650));
				setGroups(normalizeGroups(dummyHierarchyGroups));
			} catch (e) {
				console.error(e);
			} finally {
				setLoading(false);
			}
		})();
	}, [userId]);

	const handleDeleted = (item, type) => {
		setSelectedData({ ...item, type });
		setConformation(true);
	};

	const conformationResponse = async () => {
		setConformation(false);
		try {
			const result = await removeSpecificAccess(
				selectedData?.location_id,
				userId,
				selectedData.type,
			);
			if (result === "success" || result?.status === "success") {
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

	const handleSave = async () => {
		if (saving) return;
		if (!hasUnsaved) {
			toastSuccess("No changes to save");
			return;
		}
		setSaving(true);
		try {
			await Promise.all(
				unsavedChanges.map((c) =>
					UpdateSpecificAccess(userId, c.location_id, c.type, c.pending_role),
				),
			);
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
			style={{
				background: `radial-gradient(circle at 8% 8%, ${brand}20, transparent 36%),
                    radial-gradient(circle at 94% 6%, rgba(230,218,200,0.65), transparent 35%), #f8f5f1`,
			}}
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
						backgroundColor: "rgba(255,255,255,0.76)",
						backdropFilter: "blur(8px)",
						boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
					}}
				>
					<div
						className="w-12 h-12 rounded-2xl shrink-0 overflow-hidden flex items-center justify-center text-white font-semibold text-base"
						style={{ backgroundColor: brand }}
					>
						{profile_img ? (
							<img src={profile_img} className="w-full h-full object-cover" alt="" />
						) : (
							(username?.charAt(0)?.toUpperCase() ?? "L")
						)}
					</div>

					<div className="flex-1 min-w-0">
						<p
							className="text-sm font-semibold text-stone-800 truncate"
							style={{ fontFamily: "'Georgia', serif" }}
						>
							{username ?? "Liam Walker"}
						</p>
						<p className="text-xs text-stone-400 mt-0.5">
							{shared_types?.map((t) => `${t.count} ${t.type}s`).join(", ") ??
								"3 Locations · 25 Devices"}
						</p>
					</div>

					<AnimatePresence>
						{hasUnsaved && (
							<motion.span
								initial={{ scale: 0, opacity: 0 }}
								animate={{ scale: 1, opacity: 1 }}
								exit={{ scale: 0, opacity: 0 }}
								className="text-[11px] font-semibold rounded-full px-2.5 py-1 shrink-0"
								style={{ backgroundColor: `${brand}18`, color: brand }}
							>
								{unsavedChanges.length} unsaved
							</motion.span>
						)}
					</AnimatePresence>

					<motion.button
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
								className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4  gap-3"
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
