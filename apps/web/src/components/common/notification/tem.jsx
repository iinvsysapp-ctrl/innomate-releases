import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { mergeGroupedNotifications, flattenSections, getTimeDisplay, markAsReadAPI, getNotificationsAPI, removeNotificationAPI, elementProps } from "@packages/shared";
import { X, MoreVertical, CheckSquare, MousePointer2, Trash2 } from "lucide-react";
import { useTheme } from "@innomate/theme";
import { FONT } from "../../../config/fontConfig";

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
const NotificationType = [
	{ type: 5, icon: <HighCurrentSVG /> },
	{ type: 8, icon: <HighVoltageSVG /> },
	{ type: 9, icon: <LowVoltageSVG /> },
	{ type: 10, icon: <UpdateSVG /> },
	{ type: 11, icon: <SuccessSVG /> },
	{ type: 32, icon: <FactoryResetSVG /> },
	{ type: 60, icon: <AccessGrantedSVG /> },
	{ type: 61, icon: <AccessRevokedSVG /> },
];
const getIcon = (type) =>
	NotificationType.find((t) => t.type === Number(type))?.icon ?? <DefaultNotifSVG />;

// ─── Group helper ─────────────────────────────────────────────────────────────
const groupNotifications = (data = []) => {
	const sections = { Today: [], Yesterday: [], "Last 7 Days": [], "Last 30 Days": [] };
	const now = new Date();
	const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
	data.forEach((item) => {
		const d = new Date(item.created_at);
		const startOfItem = new Date(d.getFullYear(), d.getMonth(), d.getDate());
		const daysAgo = Math.round((startOfToday - startOfItem) / 86400000);
		if (daysAgo === 0) sections.Today.push(item);
		else if (daysAgo === 1) sections.Yesterday.push(item);
		else if (daysAgo >= 2 && daysAgo <= 7) sections["Last 7 Days"].push(item);
		else if (daysAgo >= 8 && daysAgo <= 30) sections["Last 30 Days"].push(item);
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

// ─── Tick Circle (animated spring pop — mirrors Android TickSelectedIcon) ─────
const TickCircle = ({ visible }) => (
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
					backgroundColor: "#49C240",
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
	onLeftScreen,
	theme,
	isMultiSelectMode,
	isSelected,
	onToggle,
}) => {
	const ref = useRef(null);
	const hasBeenSeen = useRef(false);

	useEffect(() => {
		const el = ref.current;
		if (!el || item.is_read || isMultiSelectMode) return;
		const obs = new IntersectionObserver(
			([entry]) => {
				if (entry.isIntersecting) {
					hasBeenSeen.current = true;
					onBecameVisible(item.id);
				} else if (hasBeenSeen.current) {
					onLeftScreen(item.id);
				}
			},
			{ root: scrollRoot?.current ?? null, threshold: 0.5 },
		);
		obs.observe(el);
		return () => obs.disconnect();
	}, [item.id, item.is_read, scrollRoot, onBecameVisible, onLeftScreen, isMultiSelectMode]);

	const time = getTimeDisplay(item.created_at);
	const isDimmed = isMultiSelectMode && !isSelected;

	const cardStyle = {
		padding: "12px 14px",
		backgroundColor: isSelected
			? "#49C24018"
			: !item.is_read
				? theme.colors.primaryBrand + "10"
				: "transparent",
		boxShadow: !item.is_read && !isSelected ? "0 1px 10px rgba(0,0,0,0.08)" : "none",
		borderLeft: isSelected
			? "3px solid #49C240"
			: !item.is_read
				? "3px solid #49C240"
				: "3px solid transparent",
		transition:
			"background-color 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease, opacity 0.2s ease",
		opacity: isDimmed ? 0.4 : 1,
		cursor: isMultiSelectMode ? "pointer" : "default",
	};

	const handleClick = () => {
		if (isMultiSelectMode) onToggle(item.id);
	};

	return (
		<motion.div
			ref={ref}
			data-id={item.id}
			initial={{ opacity: 0, y: 8 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ delay: 0.03 * (idx % 10) }}
			className="flex gap-3 rounded-xl mb-2.5"
			style={cardStyle}
			onClick={handleClick}
		>
			{/* Icon: tick when selected in multi-select, normal otherwise */}
			<div
          {...elementProps("tem_Container")} style={{ flexShrink: 0, marginTop: 2, width: 32, height: 32, position: "relative" }}>
				{/* Normal icon fades out when selected */}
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
				{/* Tick pops in when selected */}
				<div style={{ position: "absolute", top: 0, left: 0 }}>
					<TickCircle visible={isMultiSelectMode && isSelected} />
				</div>
			</div>

			{/* Body */}
			<div className="flex-1 min-w-0">
				<p
					className="text-sm leading-snug"
					style={{
						color: !item.is_read ? theme.colors.textPrimary : theme.colors.textSecondary,
						fontWeight: !item.is_read ? 600 : 400,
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

			{/* Unread dot — animates away when read or in multi-select */}
			<AnimatePresence>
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
			</AnimatePresence>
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
		{ label: "Select All", icon: <CheckSquare size={14} />, action: onSelectAll },
		{ label: "Multi Select", icon: <MousePointer2 size={14} />, action: onMultiSelect },
	];

	return (
		<div ref={ref} style={{ position: "relative" }}>
			<button
				{...elementProps("Tem_Button1")}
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
							border: `1px solid ${theme.colors.divider1}`,
							borderRadius: 10,
							overflow: "hidden",
							zIndex: 100,
							minWidth: 150,
							boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
						}}
					>
						{menuItems.map((item, i) => (
							<button
								{...elementProps("Tem_Button2")}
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
									gap: 10,
									fontSize: 13,
									color: theme.colors.textPrimary,
									textAlign: "left",
									transition: "background 0.12s",
									borderBottom:
										i < menuItems.length - 1 ? `0.5px solid ${theme.colors.divider1}` : "none",
								}}
								onMouseEnter={(e) =>
									(e.currentTarget.style.background = theme.colors.primaryBrand + "10")
								}
								onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
							>
								<span style={{ color: theme.colors.textSecondary }}>{item.icon}</span>
								{item.label}
							</button>
						))}
					</motion.div>
				)}
			</AnimatePresence>
		</div>
	);
};

// ─── Bottom Action Bar (mirrors Android BottomActionBar) ──────────────────────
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
				{/* Count info */}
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

				{/* Cancel */}
				<button
					{...elementProps("Tem_Cancel_Button")}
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

				{/* Delete */}
				<button
					{...elementProps("Tem_Delete_Button")}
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

// ─── Main Sidebar ─────────────────────────────────────────────────────────────
const NotificationSidebar = ({ isOpen, onClose }) => {
	const [selectedTab, setSelectedTab] = useState("Users");
	const selectedTabRef = useRef("Users");
	const [notifications, setNotifications] = useState([]);
	const [sectionData, setSectionData] = useState({});
	const [userAllRead, setUserAllRead] = useState(true);
	const [deviceAllRead, setDeviceAllRead] = useState(true);
	const [page, setPage] = useState(1);
	const [totalPages, setTotalPages] = useState(1);
	const [loading, setLoading] = useState(false);
	const [loader, setLoader] = useState(false);

	// ── Multi-select state ───────────────────────────────────────────────────
	const [isMultiSelectMode, setIsMultiSelectMode] = useState(false);
	const [isSelectAll, setIsSelectAll] = useState(false);
	const [selectedIds, setSelectedIds] = useState(new Set());
	const [isDeleting, setIsDeleting] = useState(false);

	// Refs — stale-closure-safe reads in async callbacks
	const isSelectAllRef = useRef(false);
	const isMultiSelectModeRef = useRef(false);

	useEffect(() => {
		isSelectAllRef.current = isSelectAll;
	}, [isSelectAll]);
	useEffect(() => {
		isMultiSelectModeRef.current = isMultiSelectMode;
	}, [isMultiSelectMode]);

	const scrollContainerRef = useRef(null);
	const scrollObsRef = useRef(null);
	const markReadTimeout = useRef(null);
	const visibleIds = useRef(new Set());
	const pendingIds = useRef(new Set());
	const { theme } = useTheme();

	// ── Helpers ──────────────────────────────────────────────────────────────
	const getOnlyNotificationItems = useCallback(
		(list) => list.filter((n) => n.itemType === "notification"),
		[],
	);

	// ── Fetch ─────────────────────────────────────────────────────────────────
	const fetchNotifications = useCallback(async (tab, pageNo) => {
		try {
			setLoading(true);
			const sourceFlag = tab === "Users" ? 0 : 1;
			const result = await getNotificationsAPI(sourceFlag, pageNo);
			if (result) {
				setTotalPages(result.totalPages);
				setUserAllRead(result.user_all_read);
				setDeviceAllRead(result.device_all_read);
				const newGrouped = groupNotifications(result.notifications);
				setSectionData((prev) => {
					const merged = pageNo === 1 ? newGrouped : mergeGroupedNotifications(prev, newGrouped);
					setNotifications(flattenSections(merged));

					// Auto-select newly paged items when Select All is active
					if (isSelectAllRef.current) {
						const newIds = result.notifications.map((n) => n.id);
						setSelectedIds((prev) => {
							const next = new Set(prev);
							newIds.forEach((id) => next.add(id));
							return next;
						});
					}
					return merged;
				});
			}
		} finally {
			setLoading(false);
			setLoader(false);
		}
	}, []);

	// ── Open / close lifecycle ────────────────────────────────────────────────
	useEffect(() => {
		if (isOpen) {
			setLoader(true);
			setPage(1);
			setNotifications([]);
			setSectionData({});
			visibleIds.current.clear();
			pendingIds.current.clear();
			selectedTabRef.current = "Users";
			setSelectedTab("Users");
			// Reset multi-select on open
			setIsMultiSelectMode(false);
			setIsSelectAll(false);
			setSelectedIds(new Set());
			isSelectAllRef.current = false;
			isMultiSelectModeRef.current = false;
			fetchNotifications("Users", 1);
		}
		return () => {
			if (markReadTimeout.current) clearTimeout(markReadTimeout.current);
		};
	}, [isOpen, fetchNotifications]);

	// ── Tab switch ────────────────────────────────────────────────────────────
	const handleTabSwitch = (tab) => {
		selectedTabRef.current = tab;
		setSelectedTab(tab);
		// Reset multi-select on tab switch (same as Android)
		setIsMultiSelectMode(false);
		setIsSelectAll(false);
		setSelectedIds(new Set());
		isSelectAllRef.current = false;
		isMultiSelectModeRef.current = false;
		setLoader(true);
		setPage(1);
		setNotifications([]);
		setSectionData({});
		visibleIds.current.clear();
		pendingIds.current.clear();
		fetchNotifications(tab, 1);
	};

	const loadMore = useCallback(() => {
		if (page < totalPages && !loading) {
			const next = page + 1;
			setPage(next);
			fetchNotifications(selectedTabRef.current, next);
		}
	}, [page, totalPages, loading, fetchNotifications]);

	const sentinelRef = useCallback(
		(node) => {
			if (scrollObsRef.current) scrollObsRef.current.disconnect();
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

	// ── Mark-read on scroll (paused during multi-select) ─────────────────────
	const handleBecameVisible = useCallback((id) => {
		if (isMultiSelectModeRef.current) return;
		visibleIds.current.add(id);
	}, []);

	const handleLeftScreen = useCallback((id) => {
		if (isMultiSelectModeRef.current) return;
		if (!visibleIds.current.has(id)) return;
		visibleIds.current.delete(id);
		pendingIds.current.add(id);
		if (markReadTimeout.current) clearTimeout(markReadTimeout.current);
		markReadTimeout.current = setTimeout(async () => {
			const ids = [...pendingIds.current];
			if (!ids.length) return;
			pendingIds.current.clear();
			const flag = selectedTabRef.current === "Users" ? 0 : 1;
			await Promise.allSettled(ids.map((notifId) => markAsReadAPI([notifId], flag)));
			setNotifications((prev) =>
				prev.map((n) => (ids.includes(n.id) ? { ...n, is_read: true } : n)),
			);
			setSectionData((prev) => {
				const updated = {};
				Object.keys(prev).forEach((sec) => {
					updated[sec] = prev[sec].map((item) =>
						ids.includes(item.id) ? { ...item, is_read: true } : item,
					);
				});
				return updated;
			});
			setNotifications((prev) => {
				const unreadNotifs = prev.filter((n) => n.itemType === "notification" && !n.is_read);
				if (flag === 0) setUserAllRead(unreadNotifs.length === 0);
				else setDeviceAllRead(unreadNotifs.length === 0);
				return prev;
			});
		}, 500);
	}, []);

	// ── Multi-select handlers ─────────────────────────────────────────────────
	const handleSelectAll = useCallback(() => {
		setIsMultiSelectMode(true);
		setIsSelectAll(true);
		isSelectAllRef.current = true;
		isMultiSelectModeRef.current = true;
		setSelectedIds(new Set(getOnlyNotificationItems(notifications).map((n) => n.id)));
	}, [notifications, getOnlyNotificationItems]);

	const handleMultiSelect = useCallback(() => {
		setIsMultiSelectMode(true);
		setIsSelectAll(false);
		isMultiSelectModeRef.current = true;
		isSelectAllRef.current = false;
		setSelectedIds(new Set());
	}, []);

	const handleCancel = useCallback(() => {
		setIsMultiSelectMode(false);
		setIsSelectAll(false);
		setSelectedIds(new Set());
		isSelectAllRef.current = false;
		isMultiSelectModeRef.current = false;
	}, []);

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
				setPage(1);
				setNotifications([]);
				fetchNotifications(selectedTabRef.current, 1);
			}
		} catch (err) {
			console.error("Delete notifications error:", err);
		} finally {
			setIsDeleting(false);
		}
	}, [selectedIds, handleCancel, fetchNotifications]);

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
							position: "relative", // for BottomActionBar absolute positioning
						}}
						initial={{ x: "100%" }}
						animate={{ x: 0, transition: { type: "spring", stiffness: 280, damping: 32 } }}
						exit={{ x: "100%", transition: { type: "spring", stiffness: 300, damping: 35 } }}
					>
						{/* Header */}
						<div className="flex justify-between items-center px-2 mb-1">
							<button
								{...elementProps("Tem_Button5")}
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
								{isMultiSelectMode
									? selectedIds.size > 0
										? `${selectedIds.size} selected`
										: "Select notifications"
									: "Notification"}
							</h2>

							{/* Kebab menu — hidden in multi-select (Cancel is in bottom bar) */}
							<AnimatePresence mode="wait">
								{!isMultiSelectMode ? (
									<motion.div
										key="kebab"
										initial={{ opacity: 0, scale: 0.8 }}
										animate={{ opacity: 1, scale: 1 }}
										exit={{ opacity: 0, scale: 0.8 }}
										transition={{ duration: 0.15 }}
									>
										<KebabMenu
											onSelectAll={handleSelectAll}
											onMultiSelect={handleMultiSelect}
											theme={theme}
										/>
									</motion.div>
								) : (
									<motion.button
										key="cancel-header"
										initial={{ opacity: 0, scale: 0.8 }}
										animate={{ opacity: 1, scale: 1 }}
										exit={{ opacity: 0, scale: 0.8 }}
										transition={{ duration: 0.15 }}
										onClick={handleCancel}
										style={{
											padding: "4px 10px",
											borderRadius: 8,
											border: `1px solid ${theme.colors.divider1}`,
											background: "transparent",
											cursor: "pointer",
											fontSize: 12,
											color: theme.colors.textSecondary,
											fontWeight: 500,
										}}
									>
										Cancel
									</motion.button>
								)}
							</AnimatePresence>
						</div>

						{/* Divider */}
						<div style={{ height: 1, backgroundColor: theme.colors.divider1, margin: "0 4px 0" }} />

						{/* Tabs */}
						<div className="flex flex-shrink-0">
							{["Users", "Devices"].map((tab) => {
								const isActive = selectedTab === tab;
								const hasUnread =
									(tab === "Users" && !userAllRead) || (tab === "Devices" && !deviceAllRead);
								return (
									<button
										{...elementProps("Tem_Button6")}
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
								// Extra bottom padding when bottom bar is visible so last card isn't hidden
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
														onLeftScreen={handleLeftScreen}
														theme={theme}
														isMultiSelectMode={isMultiSelectMode}
														isSelected={selectedIds.has(item.id)}
														onToggle={toggleSelectItem}
													/>
												);
											})
										)}

										{/* Infinite-scroll sentinel */}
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
											) : notifications.filter((n) => n.itemType === "notification").length > 0 ? (
												<p style={{ fontSize: 12, color: "#D1D5DB" }}>No more notifications</p>
											) : null}
										</div>
									</motion.div>
								)}
							</AnimatePresence>
						</div>

						{/* ── Bottom Action Bar (spring slide-up, same as Android) ── */}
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