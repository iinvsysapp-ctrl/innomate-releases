import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
	mergeGroupedNotifications,
	flattenSections,
	getTimeDisplay,
	markAsReadAPI,
	getNotificationsAPI,
	removeNotificationAPI,
	elementProps,
} from "@packages/shared";
import { X, MoreVertical, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "@innomate/theme";
import { FONT } from "../../../config/fontConfig";
import { ROUTE_PATHS } from "../../../routes/routePaths";

// Firmware-update notification — never auto-marked read; clicking it opens the
// firmware page instead.
const FIRMWARE_NOTIFICATION_TYPE = 10;

// ─── Icons ────────────────────────────────────────────────────────────────────
const HighVoltageSVG = () => (
	<svg width="32" height="32" viewBox="0 0 32 32" fill="none">
		<circle cx="16" cy="16" r="16" fill="#FFF3CD" />
		<path d="M18 6l-7 11h6l-1 9 8-12h-6l0-8z" fill="#F59E0B" />
	</svg>
);
const LowVoltageSVG = () => (
	<svg width="32" height="32" viewBox="0 0 32 32" fill="none">
		<circle cx="16" cy="16" r="16" fill="#D1FAE5" />
		<path d="M16 8v8M16 20v4" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" />
		<circle cx="16" cy="16" r="5" stroke="#10B981" strokeWidth="2" fill="none" />
	</svg>
);
const HighCurrentSVG = () => (
	<svg width="32" height="32" viewBox="0 0 32 32" fill="none">
		<circle cx="16" cy="16" r="16" fill="#FFE4E6" />
		<path
			d="M10 16c0-3.3 2.7-6 6-6s6 2.7 6 6-2.7 6-6 6"
			stroke="#EF4444"
			strokeWidth="2"
			strokeLinecap="round"
			fill="none"
		/>
		<circle cx="16" cy="16" r="2.5" fill="#EF4444" />
		<path
			d="M20 12l2-2M20 20l2 2M12 12l-2-2M12 20l-2 2"
			stroke="#EF4444"
			strokeWidth="1.5"
			strokeLinecap="round"
		/>
	</svg>
);
const UpdateSVG = () => (
	<svg width="32" height="32" viewBox="0 0 32 32" fill="none">
		<circle cx="16" cy="16" r="16" fill="#EDE9FE" />
		<path
			d="M22 16a6 6 0 1 1-6-6"
			stroke="#7C3AED"
			strokeWidth="2"
			strokeLinecap="round"
			fill="none"
		/>
		<path
			d="M16 8l2 2-2 2"
			stroke="#7C3AED"
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</svg>
);
const SuccessSVG = () => (
	<svg width="32" height="32" viewBox="0 0 32 32" fill="none">
		<circle cx="16" cy="16" r="16" fill="#D1FAE5" />
		<path
			d="M10 16l4 4 8-8"
			stroke="#10B981"
			strokeWidth="2.5"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</svg>
);
const AccessGrantedSVG = () => (
	<svg width="32" height="32" viewBox="0 0 32 32" fill="none">
		<circle cx="16" cy="16" r="16" fill="#DCFCE7" />
		<rect
			x="10"
			y="15"
			width="12"
			height="9"
			rx="2"
			stroke="#16A34A"
			strokeWidth="1.8"
			fill="none"
		/>
		<path
			d="M12 15v-3a4 4 0 0 1 8 0"
			stroke="#16A34A"
			strokeWidth="1.8"
			strokeLinecap="round"
			fill="none"
		/>
		<path
			d="M14 19.5l1.5 1.5 2.5-2.5"
			stroke="#16A34A"
			strokeWidth="1.8"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</svg>
);
const AccessRevokedSVG = () => (
	<svg width="32" height="32" viewBox="0 0 32 32" fill="none">
		<circle cx="16" cy="16" r="16" fill="#FEE2E2" />
		<rect
			x="10"
			y="15"
			width="12"
			height="9"
			rx="2"
			stroke="#DC2626"
			strokeWidth="1.8"
			fill="none"
		/>
		<path
			d="M12 15v-3a4 4 0 0 1 8 0"
			stroke="#DC2626"
			strokeWidth="1.8"
			strokeLinecap="round"
			fill="none"
		/>
		<path d="M14 18l4 4M18 18l-4 4" stroke="#DC2626" strokeWidth="1.8" strokeLinecap="round" />
	</svg>
);
const FactoryResetSVG = () => (
	<svg width="32" height="32" viewBox="0 0 32 32" fill="none">
		<circle cx="16" cy="16" r="16" fill="#FFF7ED" />
		<path
			d="M16 10v6l3 3"
			stroke="#EA580C"
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
		<path
			d="M22 14a6 6 0 1 1-1.5-4"
			stroke="#EA580C"
			strokeWidth="2"
			strokeLinecap="round"
			fill="none"
		/>
		<path
			d="M20.5 10H23v2.5"
			stroke="#EA580C"
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</svg>
);
const DefaultNotifSVG = () => (
	<svg width="32" height="32" viewBox="0 0 32 32" fill="none">
		<circle cx="16" cy="16" r="16" fill="#F3F4F6" />
		<path
			d="M16 9a5 5 0 0 1 5 5v3l1.5 2.5h-13L11 17v-3a5 5 0 0 1 5-5z"
			stroke="#6B7280"
			strokeWidth="1.8"
			fill="none"
		/>
		<path
			d="M14 22a2 2 0 0 0 4 0"
			stroke="#6B7280"
			strokeWidth="1.8"
			strokeLinecap="round"
			fill="none"
		/>
	</svg>
);
const BellIcon = ({ size = 18 }) => (
	<svg
		width={size}
		height={size}
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2"
		strokeLinecap="round"
		strokeLinejoin="round"
	>
		<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
		<path d="M13.73 21a2 2 0 0 1-3.46 0" />
	</svg>
);

// ─── Type → Icon map ──────────────────────────────────────────────────────────
const NOTIFICATION_ICONS = {
	5: <HighCurrentSVG />,
	8: <HighVoltageSVG />,
	9: <LowVoltageSVG />,
	10: <UpdateSVG />,
	11: <SuccessSVG />,
	32: <FactoryResetSVG />,
	60: <AccessGrantedSVG />,
	61: <AccessRevokedSVG />,
};
const getIcon = (type) => NOTIFICATION_ICONS[Number(type)] ?? <DefaultNotifSVG />;

// ─── Group helper ─────────────────────────────────────────────────────────────
const groupNotifications = (data = []) => {
	const sections = { Today: [], Yesterday: [], "Last 7 Days": [], "Last 30 Days": [] };
	const startOfToday = new Date();
	startOfToday.setHours(0, 0, 0, 0);

	data.forEach((item) => {
		const startOfItem = new Date(item.created_at);
		startOfItem.setHours(0, 0, 0, 0);
		const daysAgo = Math.round((startOfToday - startOfItem) / 86400000);

		if (daysAgo === 0) sections.Today.push(item);
		else if (daysAgo === 1) sections.Yesterday.push(item);
		else if (daysAgo <= 7) sections["Last 7 Days"].push(item);
		else if (daysAgo <= 30) sections["Last 30 Days"].push(item);
	});
	return sections;
};

// ─── Skeleton ─────────────────────────────────────────────────────────────────
const SkeletonCard = ({ i }) => (
	<motion.div
		className="flex gap-3 p-4 rounded-xl mb-3"
		style={{ backgroundColor: "#fff" }}
		initial={{ opacity: 0, y: 10 }}
		animate={{ opacity: 1, y: 0 }}
		transition={{ delay: i * 0.07 }}
	>
		<div
			className="w-8 h-8 rounded-full flex-shrink-0 animate-pulse"
			style={{ backgroundColor: "#E5E7EB" }}
		/>
		<div className="flex-1 space-y-2">
			<div className="h-3 rounded animate-pulse w-full" style={{ backgroundColor: "#E5E7EB" }} />
			<div className="h-3 rounded animate-pulse w-4/5" style={{ backgroundColor: "#E5E7EB" }} />
			<div className="h-2 rounded animate-pulse w-1/3" style={{ backgroundColor: "#F3F4F6" }} />
		</div>
	</motion.div>
);

// ─── Tick Circle ──────────────────────────────────────────────────────────────
const TickCircle = ({ visible, theme }) => (
	<AnimatePresence>
		{visible && (
			<motion.div
				key="tick"
				initial={{ scale: 0 }}
				animate={{ scale: 1 }}
				exit={{ scale: 0 }}
				transition={{ type: "spring", stiffness: 400, damping: 18 }}
				style={{
					width: 32,
					height: 32,
					borderRadius: "50%",
					backgroundColor: theme.colors.primaryBrand,
					display: "flex",
					alignItems: "center",
					justifyContent: "center",
					flexShrink: 0,
				}}
			>
				<svg width="16" height="16" viewBox="0 0 16 16" fill="none">
					<path
						d="M3 8l3.5 3.5L13 5"
						stroke="#fff"
						strokeWidth="2.2"
						strokeLinecap="round"
						strokeLinejoin="round"
					/>
				</svg>
			</motion.div>
		)}
	</AnimatePresence>
);

// ─── Notification Card ────────────────────────────────────────────────────────
const NotificationCard = ({
	item,
	idx,
	scrollRoot,
	onBecameVisible,
	theme,
	isMultiSelectMode,
	isSelected,
	onToggle,
	onOpen,
	containerHeight,
}) => {
	const ref = useRef(null);
	const isClickable = Number(item.type) === FIRMWARE_NOTIFICATION_TYPE;

	useEffect(() => {
		const el = ref.current;
		// Firmware-update (type 10) notifications are never auto-marked read on
		// scroll — they are only marked read when the user clicks them.
		if (
			!el ||
			item.is_read ||
			isMultiSelectMode ||
			Number(item.type) === FIRMWARE_NOTIFICATION_TYPE
		)
			return;

		const cardEstimatedHeight = 72;
		const threshold =
			containerHeight > 0
				? Math.min(0.85, Math.max(0.3, cardEstimatedHeight / containerHeight))
				: 0.5;

		let readTimer = null;

		const obs = new IntersectionObserver(
			([entry]) => {
				if (entry.isIntersecting) {
					readTimer = setTimeout(() => onBecameVisible(item.id), 1000);
				} else {
					if (readTimer) {
						clearTimeout(readTimer);
						readTimer = null;
					}
				}
			},
			{ root: scrollRoot?.current ?? null, threshold },
		);

		obs.observe(el);
		return () => {
			obs.disconnect();
			if (readTimer) clearTimeout(readTimer);
		};
	}, [
		item.id,
		item.is_read,
		item.type,
		scrollRoot,
		onBecameVisible,
		isMultiSelectMode,
		containerHeight,
	]);

	const time = getTimeDisplay(item.created_at);

	return (
		<motion.div
			ref={ref}
			data-id={item.id}
			initial={{ opacity: 0, y: 8 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ delay: 0.03 * (idx % 10) }}
			className="flex gap-3 rounded-xl mb-2.5"
			style={{
				padding: "12px 14px",
				backgroundColor: isSelected
					? theme.colors.primaryBrand + "20"
					: !item.is_read
						? theme.colors.card2
						: "transparent",
				// boxShadow: !item.is_read && !isSelected ? "0 1px 10px rgba(0,0,0,0.08)" : "none",
				transition: "background-color 0.25s ease, box-shadow 0.25s ease, opacity 0.2s ease",
				opacity: isMultiSelectMode && !isSelected ? 0.4 : 1,
				cursor: isMultiSelectMode || isClickable ? "pointer" : "default",
			}}
			onClick={() => {
				if (isMultiSelectMode) onToggle(item.id);
				else if (isClickable) onOpen?.(item);
			}}
		>
			{/* Icon / Tick */}
			<div
				{...elementProps("NotificationSidebar_Container")}
				style={{ flexShrink: 0, marginTop: 2, width: 32, height: 32, position: "relative" }}
			>
				<motion.div
					animate={{
						opacity: isMultiSelectMode && isSelected ? 0 : 1,
						scale: isMultiSelectMode && isSelected ? 0.7 : 1,
					}}
					transition={{ duration: 0.18 }}
					style={{ position: "absolute", top: 0, left: 0 }}
				>
					{getIcon(item.type)}
				</motion.div>
				<div style={{ position: "absolute", top: 0, left: 0 }}>
					<TickCircle visible={isMultiSelectMode && isSelected} theme={theme} />
				</div>
			</div>

			{/* Body */}
			<div className="flex-1 min-w-0">
				<p
					className="text-sm leading-snug"
					style={{
						// FIX: fontWeight is constant (600) — no layout shift on read/unread toggle.
						// Differentiation is purely via color transition.
						fontWeight: 600,
						color: !item.is_read ? theme.colors.textPrimary : theme.colors.textSecondary,
						marginBottom: item.path ? 2 : 4,
						transition: "color 0.3s ease",
					}}
				>
					{item.content}
				</p>
				{item.path && (
					<p
						style={{
							fontSize: 11,
							color: theme.colors.textSecondary,
							marginBottom: 4,
							fontFamily: "monospace",
						}}
					>
						{item.path.replace(/\\/g, "/")}
					</p>
				)}
				<p style={{ fontSize: 11, color: theme.colors.textSecondary }}>{time}</p>
			</div>

			{/* Unread dot */}
			{/* <AnimatePresence>
				{!item.is_read && !isMultiSelectMode && (
					<motion.div
						key="dot"
						initial={{ scale: 0, opacity: 0 }}
						animate={{ scale: 1, opacity: 1 }}
						exit={{ scale: 0, opacity: 0 }}
						style={{
							width: 8,
							height: 8,
							borderRadius: "50%",
							backgroundColor: "#49C240",
							flexShrink: 0,
							marginTop: 6,
						}}
					/>
				)}
			</AnimatePresence> */}
		</motion.div>
	);
};

// ─── Kebab Menu ───────────────────────────────────────────────────────────────
const KebabMenu = ({ onSelectAll, onMultiSelect, theme }) => {
	const [open, setOpen] = useState(false);
	const ref = useRef(null);

	useEffect(() => {
		const handler = (e) => {
			if (ref.current && !ref.current.contains(e.target)) setOpen(false);
		};
		document.addEventListener("mousedown", handler);
		return () => document.removeEventListener("mousedown", handler);
	}, []);

	const menuItems = [
		{ label: "Select All", action: onSelectAll },
		{ label: "Multi Select", action: onMultiSelect },
	];

	return (
		<div ref={ref} style={{ position: "relative" }}>
			<button
				{...elementProps("NotificationSidebar_Button1")}
				onClick={() => setOpen((v) => !v)}
				style={{
					width: 32,
					height: 32,
					border: "none",
					background: "transparent",
					borderRadius: 8,
					cursor: "pointer",
					display: "flex",
					alignItems: "center",
					justifyContent: "center",
					color: theme.colors.textSecondary,
					transition: "background 0.15s",
				}}
				onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(0,0,0,0.06)")}
				onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
			>
				<MoreVertical size={18} />
			</button>

			<AnimatePresence>
				{open && (
					<motion.div
						initial={{ opacity: 0, scale: 0.9, y: -6 }}
						animate={{ opacity: 1, scale: 1, y: 0 }}
						exit={{ opacity: 0, scale: 0.9, y: -6 }}
						transition={{ type: "spring", stiffness: 380, damping: 22 }}
						style={{
							position: "absolute",
							top: "calc(100% + 6px)",
							right: 0,
							background: theme.colors.card1,
							borderRadius: 10,
							overflow: "hidden",
							zIndex: 100,
							minWidth: 150,
							boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
						}}
					>
						{menuItems.map((item, i) => (
							<button
								{...elementProps("NotificationSidebar_Button2")}
								key={i}
								onClick={() => {
									item.action();
									setOpen(false);
								}}
								style={{
									width: "100%",
									padding: "10px 14px",
									border: "none",
									background: "transparent",
									cursor: "pointer",
									display: "flex",
									alignItems: "center",
									justifyContent: "center",
									fontSize: 13,
									color: theme.colors.textPrimary,
									transition: "background 0.12s",
									borderBottom:
										i < menuItems.length - 1 ? `0.5px solid ${theme.colors.divider1}` : "none",
								}}
								onMouseEnter={(e) =>
									(e.currentTarget.style.background = theme.colors.primaryBrand + "10")
								}
								onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
							>
								{item.label}
							</button>
						))}
					</motion.div>
				)}
			</AnimatePresence>
		</div>
	);
};

// ─── Bottom Action Bar ────────────────────────────────────────────────────────
const BottomActionBar = ({
	visible,
	selectedCount,
	selectedTab,
	theme,
	onCancel,
	onDelete,
	isDeleting,
}) => (
	<AnimatePresence>
		{visible && (
			<motion.div
				key="bottom-bar"
				initial={{ y: "100%", opacity: 0 }}
				animate={{ y: 0, opacity: 1 }}
				exit={{ y: "100%", opacity: 0 }}
				transition={{ type: "spring", stiffness: 320, damping: 30 }}
				style={{
					position: "absolute",
					bottom: 0,
					left: 0,
					right: 0,
					backgroundColor: theme.colors.card1,
					borderTop: `1px solid ${theme.colors.divider1}`,
					padding: "12px 16px",
					display: "flex",
					alignItems: "center",
					gap: 10,
					boxShadow: "0 -4px 20px rgba(0,0,0,0.08)",
					zIndex: 10,
				}}
			>
				<div style={{ flex: 1 }}>
					<p
						style={{
							fontSize: 13,
							fontWeight: 600,
							color: theme.colors.textPrimary,
							lineHeight: 1.3,
						}}
					>
						{selectedCount} selected
					</p>
					<p style={{ fontSize: 11, color: theme.colors.textSecondary, marginTop: 1 }}>
						From {selectedTab}
					</p>
				</div>

				<button
					{...elementProps("NotificationSidebar_Cancel_Button")}
					onClick={onCancel}
					style={{
						padding: "7px 16px",
						borderRadius: 20,
						border: `1px solid ${theme.colors.divider1}`,
						background: "transparent",
						cursor: "pointer",
						fontSize: 13,
						color: theme.colors.textPrimary,
						fontWeight: 500,
						transition: "background 0.15s",
					}}
					onMouseEnter={(e) =>
						(e.currentTarget.style.background = theme.colors.primaryBrand + "10")
					}
					onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
				>
					Cancel
				</button>

				<button
					{...elementProps("NotificationSidebar_Delete_Button")}
					onClick={onDelete}
					disabled={isDeleting}
					style={{
						padding: "7px 16px",
						borderRadius: 20,
						border: "none",
						background: "rgba(220,60,60,1)",
						cursor: isDeleting ? "default" : "pointer",
						fontSize: 13,
						color: "#fff",
						fontWeight: 600,
						opacity: isDeleting ? 0.65 : 1,
						display: "flex",
						alignItems: "center",
						gap: 6,
						transition: "opacity 0.15s",
					}}
				>
					{isDeleting ? (
						<motion.div
							animate={{ rotate: 360 }}
							transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }}
							style={{
								width: 14,
								height: 14,
								border: "2px solid rgba(255,255,255,0.4)",
								borderTopColor: "#fff",
								borderRadius: "50%",
							}}
						/>
					) : (
						<Trash2 size={14} />
					)}
					Delete
				</button>
			</motion.div>
		)}
	</AnimatePresence>
);

// ─── Helpers ──────────────────────────────────────────────────────────────────
const INITIAL_SECTION_DATA = {};
const EMPTY_NOTIFICATIONS = [];

const resetMultiSelect = () => ({
	isMultiSelectMode: false,
	isSelectAll: false,
	selectedIds: new Set(),
});

// ─── Main Sidebar ─────────────────────────────────────────────────────────────
const NotificationSidebar = ({ isOpen, onClose }) => {
	const [selectedTab, setSelectedTab] = useState("Users");
	const [notifications, setNotifications] = useState(EMPTY_NOTIFICATIONS);
	const [sectionData, setSectionData] = useState(INITIAL_SECTION_DATA);
	const [userAllRead, setUserAllRead] = useState(true);
	const [deviceAllRead, setDeviceAllRead] = useState(true);
	const [page, setPage] = useState(1);
	const [totalPages, setTotalPages] = useState(1);
	const [loading, setLoading] = useState(false);
	const [loader, setLoader] = useState(false);

	const [isMultiSelectMode, setIsMultiSelectMode] = useState(false);
	const [isSelectAll, setIsSelectAll] = useState(false);
	const [selectedIds, setSelectedIds] = useState(new Set());
	const [isDeleting, setIsDeleting] = useState(false);

	// Refs for values needed in async/observer callbacks
	const selectedTabRef = useRef("Users");
	const isSelectAllRef = useRef(false);
	const isMultiSelectModeRef = useRef(false);
	const scrollContainerRef = useRef(null);
	const containerHeightRef = useRef(0);
	const scrollObsRef = useRef(null);

	const { theme } = useTheme();
	const navigate = useNavigate();

	// Keep refs in sync
	useEffect(() => {
		isSelectAllRef.current = isSelectAll;
	}, [isSelectAll]);
	useEffect(() => {
		isMultiSelectModeRef.current = isMultiSelectMode;
	}, [isMultiSelectMode]);

	// Track scroll container height for dynamic IntersectionObserver threshold
	useEffect(() => {
		const el = scrollContainerRef.current;
		if (!el) return;
		containerHeightRef.current = el.clientHeight;
		const ro = new ResizeObserver(([entry]) => {
			containerHeightRef.current = entry.contentRect.height;
		});
		ro.observe(el);
		return () => ro.disconnect();
	}, []);

	// ── Derived helpers ───────────────────────────────────────────────────────
	const applyReadState = useCallback((id, flag) => {
		setNotifications((prev) => {
			const updated = prev.map((n) => (n.id === id ? { ...n, is_read: true } : n));
			const unreadCount = updated.filter(
				(n) => n.itemType === "notification" && !n.is_read,
			).length;
			if (flag === 0) setUserAllRead(unreadCount === 0);
			else setDeviceAllRead(unreadCount === 0);
			return updated;
		});
		setSectionData((prev) => {
			const next = {};
			for (const sec of Object.keys(prev)) {
				next[sec] = prev[sec].map((item) => (item.id === id ? { ...item, is_read: true } : item));
			}
			return next;
		});
	}, []);

	const resetListState = useCallback(() => {
		setPage(1);
		setNotifications(EMPTY_NOTIFICATIONS);
		setSectionData(INITIAL_SECTION_DATA);
	}, []);

	const resetSelectionState = useCallback(() => {
		setIsMultiSelectMode(false);
		setIsSelectAll(false);
		setSelectedIds(new Set());
		isSelectAllRef.current = false;
		isMultiSelectModeRef.current = false;
	}, []);

	// ── Fetch ─────────────────────────────────────────────────────────────────
	const fetchNotifications = useCallback(async (tab, pageNo) => {
		try {
			setLoading(true);
			const sourceFlag = tab === "Users" ? 0 : 1;
			const result = await getNotificationsAPI(sourceFlag, pageNo);
			if (!result) return;

			setTotalPages(result.totalPages);
			setUserAllRead(result.user_all_read);
			setDeviceAllRead(result.device_all_read);

			const newGrouped = groupNotifications(result.notifications);
			setSectionData((prev) => {
				const merged = pageNo === 1 ? newGrouped : mergeGroupedNotifications(prev, newGrouped);
				setNotifications(flattenSections(merged));
				// Auto-extend selection when "select all" is active and more pages load
				if (isSelectAllRef.current) {
					setSelectedIds((prevIds) => {
						const next = new Set(prevIds);
						result.notifications.forEach((n) => next.add(n.id));
						return next;
					});
				}
				return merged;
			});
		} finally {
			setLoading(false);
			setLoader(false);
		}
	}, []);

	// ── Open / close lifecycle ────────────────────────────────────────────────
	useEffect(() => {
		if (!isOpen) return;

		setLoader(true);
		resetListState();
		resetSelectionState();
		selectedTabRef.current = "Users";
		setSelectedTab("Users");
		fetchNotifications("Users", 1);
	}, [isOpen, fetchNotifications, resetListState, resetSelectionState]);

	// ── Tab switch ────────────────────────────────────────────────────────────
	const handleTabSwitch = useCallback(
		(tab) => {
			if (tab === selectedTabRef.current) return;
			selectedTabRef.current = tab;
			setSelectedTab(tab);
			resetSelectionState();
			setLoader(true);
			resetListState();
			fetchNotifications(tab, 1);
		},
		[fetchNotifications, resetListState, resetSelectionState],
	);

	// ── Infinite scroll ───────────────────────────────────────────────────────
	const loadMore = useCallback(() => {
		setPage((prev) => {
			if (prev >= totalPages || loading) return prev;
			const next = prev + 1;
			fetchNotifications(selectedTabRef.current, next);
			return next;
		});
	}, [totalPages, loading, fetchNotifications]);

	const sentinelRef = useCallback(
		(node) => {
			scrollObsRef.current?.disconnect();
			if (!node) return;
			scrollObsRef.current = new IntersectionObserver(
				([entry]) => {
					if (entry.isIntersecting) loadMore();
				},
				{ root: scrollContainerRef.current ?? null, threshold: 0.1 },
			);
			scrollObsRef.current.observe(node);
		},
		[loadMore],
	);

	// ── Scroll visibility tracking ────────────────────────────────────────────
	const handleBecameVisible = useCallback(
		async (id) => {
			if (isMultiSelectModeRef.current) return;
			const flag = selectedTabRef.current === "Users" ? 0 : 1;
			await markAsReadAPI([id], flag);
			applyReadState(id, flag);
		},
		[applyReadState],
	);

	// ── Firmware-update notification click ─────────────────────────────────────
	// Type 10 is never auto-read; clicking it marks it read and opens firmware.
	const handleCardOpen = useCallback(
		(item) => {
			if (Number(item.type) !== FIRMWARE_NOTIFICATION_TYPE) return;
			const flag = selectedTabRef.current === "Users" ? 0 : 1;
			markAsReadAPI([item.id], flag);
			applyReadState(item.id, flag);
			onClose();
			navigate(ROUTE_PATHS.FIRMWARE);
		},
		[applyReadState, navigate, onClose],
	);

	// ── Multi-select handlers ─────────────────────────────────────────────────
	const handleSelectAll = useCallback(() => {
		setIsMultiSelectMode(true);
		setIsSelectAll(true);
		isSelectAllRef.current = true;
		isMultiSelectModeRef.current = true;
		setSelectedIds(
			new Set(notifications.filter((n) => n.itemType === "notification").map((n) => n.id)),
		);
	}, [notifications]);

	const handleMultiSelect = useCallback(() => {
		setIsMultiSelectMode(true);
		setIsSelectAll(false);
		isMultiSelectModeRef.current = true;
		isSelectAllRef.current = false;
		setSelectedIds(new Set());
	}, []);

	const handleCancel = useCallback(() => {
		resetSelectionState();
	}, [resetSelectionState]);

	const toggleSelectItem = useCallback((id) => {
		setSelectedIds((prev) => {
			const next = new Set(prev);
			if (next.has(id)) {
				next.delete(id);
				setIsSelectAll(false);
				isSelectAllRef.current = false;
			} else {
				next.add(id);
			}
			return next;
		});
	}, []);

	const handleDelete = useCallback(async () => {
		try {
			setIsDeleting(true);
			const tabFlag = selectedTabRef.current === "Users" ? "users" : "device";
			const result = await removeNotificationAPI(
				isSelectAllRef.current,
				[...selectedIds],
				tabFlag,
			);
			if (result) {
				handleCancel();
				setLoader(true);
				resetListState();
				fetchNotifications(selectedTabRef.current, 1);
			}
		} catch (err) {
			console.error("Delete notifications error:", err);
		} finally {
			setIsDeleting(false);
		}
	}, [selectedIds, handleCancel, fetchNotifications, resetListState]);

	const showBottomBar = isMultiSelectMode && selectedIds.size > 0;

	return (
		<AnimatePresence>
			{isOpen && (
				<>
					{/* Backdrop */}
					<motion.div
						key="backdrop"
						className="fixed inset-0 z-40"
						style={{ backgroundColor: "rgba(0,0,0,0.4)", backdropFilter: "blur(3px)" }}
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						exit={{ opacity: 0 }}
						onClick={() => {
							handleCancel();
							onClose();
						}}
					/>

					{/* Slide-in panel */}
					<motion.div
						key="panel"
						className="fixed top-0 right-0 h-full z-50 flex flex-col p-3"
						style={{
							width: 420,
							backgroundColor: theme.colors.card1,
							boxShadow: "-12px 0 60px rgba(0,0,0,0.18)",
							fontFamily: "'Lato', 'Segoe UI', sans-serif",
						}}
						initial={{ x: "100%" }}
						animate={{ x: 0, transition: { type: "spring", stiffness: 280, damping: 32 } }}
						exit={{ x: "100%", transition: { type: "spring", stiffness: 300, damping: 35 } }}
					>
						{/* Header */}
						<div className="flex justify-between items-center px-2 mb-1">
							<button
								{...elementProps("NotificationSidebar_Button5")}
								onClick={() => {
									handleCancel();
									onClose();
								}}
								className="p-1.5 rounded-lg transition-all focus:outline-none"
								style={{ color: theme.colors.textPrimary }}
								onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(0,0,0,0.06)")}
								onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
							>
								<X size={20} />
							</button>

							<h2
								style={{
									color: theme.colors.textPrimary,
									letterSpacing: "0.3px",
									fontSize: FONT.LARGE,
									fontWeight: 600,
								}}
							>
								Notification
							</h2>

							<KebabMenu
								onSelectAll={handleSelectAll}
								onMultiSelect={handleMultiSelect}
								theme={theme}
							/>
						</div>

						{/* Tabs */}
						<div
							className="flex flex-shrink-0"
							style={{ borderBottom: `1px solid ${theme.colors.divider1}` }}
						>
							{["Users", "Devices"].map((tab) => {
								const isActive = selectedTab === tab;
								const hasUnread =
									(tab === "Users" && !userAllRead) || (tab === "Devices" && !deviceAllRead);
								return (
									<button
										{...elementProps("NotificationSidebar_Button6")}
										key={tab}
										onClick={() => handleTabSwitch(tab)}
										className="flex-1 py-3 text-sm relative focus:outline-none"
										style={{
											color: isActive ? theme.colors.textPrimary : theme.colors.textSecondary,
											backgroundColor: "transparent",
											border: "none",
											cursor: "pointer",
										}}
									>
										<span
											style={{ fontSize: FONT.LARGE }}
											className="flex items-center justify-center font-semibold gap-1.5"
										>
											{tab}
											<AnimatePresence>
												{hasUnread && (
													<motion.span
														key="unread-dot"
														initial={{ scale: 0 }}
														animate={{ scale: 1 }}
														exit={{ scale: 0 }}
														style={{
															width: 7,
															height: 7,
															borderRadius: "50%",
															backgroundColor: "#49C240",
															display: "inline-block",
														}}
													/>
												)}
											</AnimatePresence>
										</span>
										{isActive && (
											<motion.div
												layoutId="notif-tab-line"
												className="absolute bottom-0 left-4 right-4"
												style={{ height: 2, backgroundColor: theme.colors.textPrimary, borderRadius: 2 }}
												transition={{ type: "spring", stiffness: 400, damping: 20 }}
											/>
										)}
									</button>
								);
							})}
						</div>

						{/* Scroll area */}
						<div
							ref={scrollContainerRef}
							className="flex-1 overflow-y-auto"
							style={{
								padding: "16px 16px 0",
								paddingBottom: showBottomBar ? 80 : 16,
								transition: "padding-bottom 0.3s ease",
							}}
						>
							<AnimatePresence mode="wait">
								{loader ? (
									<motion.div
										key="skeleton"
										initial={{ opacity: 0 }}
										animate={{ opacity: 1 }}
										exit={{ opacity: 0 }}
									>
										{Array.from({ length: 6 }).map((_, i) => (
											<SkeletonCard key={i} i={i} />
										))}
									</motion.div>
								) : (
									<motion.div
										key={selectedTab}
										initial={{ opacity: 0 }}
										animate={{ opacity: 1 }}
										exit={{ opacity: 0 }}
									>
										{notifications.length === 0 && !loading ? (
											<div className="flex flex-col items-center justify-center" style={{ height: 300 }}>
												<div style={{ opacity: 0.2, marginBottom: 10 }}>
													<BellIcon size={36} />
												</div>
												<p style={{ color: theme.colors.textSecondary, fontSize: 13 }}>No notifications</p>
											</div>
										) : (
											notifications.map((item, idx) => {
												if (item.itemType === "header") {
													return (
														<motion.p
															key={item.id}
															initial={{ opacity: 0, y: -4 }}
															animate={{ opacity: 1, y: 0 }}
															style={{
																fontSize: FONT.SECONDARY,
																fontWeight: 500,
																color: theme.colors.textSecondary,
																marginBottom: 8,
																marginTop: idx === 0 ? 0 : 20,
															}}
														>
															{item.label}
														</motion.p>
													);
												}
												return (
													<NotificationCard
														key={item.id}
														item={item}
														idx={idx}
														scrollRoot={scrollContainerRef}
														onBecameVisible={handleBecameVisible}
														theme={theme}
														isMultiSelectMode={isMultiSelectMode}
														isSelected={selectedIds.has(item.id)}
														onToggle={toggleSelectItem}
														onOpen={handleCardOpen}
														containerHeight={containerHeightRef.current}
													/>
												);
											})
										)}

										<div
											ref={sentinelRef}
											style={{
												height: 64,
												display: "flex",
												alignItems: "center",
												justifyContent: "center",
											}}
										>
											{loading ? (
												<motion.div
													animate={{ rotate: 360 }}
													transition={{ repeat: Infinity, duration: 0.9, ease: "linear" }}
													style={{
														width: 20,
														height: 20,
														border: "2.5px solid #E5E7EB",
														borderTopColor: "#6B7280",
														borderRadius: "50%",
													}}
												/>
											) : notifications.some((n) => n.itemType === "notification") ? (
												<p style={{ fontSize: 12, color: "#D1D5DB" }}>No more notifications</p>
											) : null}
										</div>
									</motion.div>
								)}
							</AnimatePresence>
						</div>

						<BottomActionBar
							visible={showBottomBar}
							selectedCount={selectedIds.size}
							selectedTab={selectedTab}
							theme={theme}
							onCancel={handleCancel}
							onDelete={handleDelete}
							isDeleting={isDeleting}
						/>
					</motion.div>
				</>
			)}
		</AnimatePresence>
	);
};

export default NotificationSidebar;
