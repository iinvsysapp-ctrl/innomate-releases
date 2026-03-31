import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
	mergeGroupedNotifications,
	flattenSections,
	getTimeDisplay,
	getRegionDateTime,
	markAsReadAPI,
	getNotificationsAPI,
} from "@packages/shared";
import { X } from "lucide-react";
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

// ─── Notification Card ────────────────────────────────────────────────────────
/**
 * Props
 *   item            – notification object
 *   idx             – list index (for stagger animation)
 *   scrollRoot      – ref to the scrollable container (used as IntersectionObserver root)
 *   onBecameVisible – (id) => void  called when ≥50% of card enters the scroll root
 *   onLeftScreen    – (id) => void  called when card leaves after having been seen
 *   theme           – theme object from useTheme()
 */
const NotificationCard = ({ item, idx, scrollRoot, onBecameVisible, onLeftScreen, theme }) => {
	const ref = useRef(null);
	const hasBeenSeen = useRef(false);

	useEffect(() => {
		const el = ref.current;
		// Already read — no need to observe
		if (!el || item.is_read) return;

		const obs = new IntersectionObserver(
			([entry]) => {
				if (entry.isIntersecting) {
					hasBeenSeen.current = true;
					onBecameVisible(item.id);
				} else if (hasBeenSeen.current) {
					// Card has left the scroll area after being seen
					onLeftScreen(item.id);
				}
			},
			{
				// ← KEY FIX: observe relative to the sidebar scroll container,
				//   not the browser viewport
				root: scrollRoot?.current ?? null,
				threshold: 0.5,
			},
		);

		obs.observe(el);
		return () => obs.disconnect();
	}, [item.id, item.is_read, scrollRoot, onBecameVisible, onLeftScreen]);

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
				backgroundColor: !item.is_read ? theme.colors.primaryBrand + "10" : "transparent",
				boxShadow: !item.is_read ? "0 1px 10px rgba(0,0,0,0.08)" : "none",
				borderLeft: !item.is_read ? "3px solid #49C240" : "3px solid transparent",
				transition: "background-color 0.4s ease, box-shadow 0.4s ease, border-color 0.4s ease",
			}}
		>
			{/* Type icon */}
			<div className="shrink-0 mt-0.5">{getIcon(item.type)}</div>

			{/* Body */}
			<div className="flex-1 min-w-0">
				<p
					className="text-sm leading-snug"
					style={{
						color: !item.is_read ? theme.colors.textPrimary : theme.colors.textSecondary,
						fontWeight: !item.is_read ? 600 : 400,
						marginBottom: item.path ? 2 : 4,
						transition: "color 0.4s ease",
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

			{/* Unread green dot — animates away when marked read */}
			<AnimatePresence>
				{!item.is_read && (
					<motion.div
						key="dot"
						initial={{ scale: 0, opacity: 0 }}
						animate={{ scale: 1, opacity: 1 }}
						exit={{ scale: 0, opacity: 0 }}
						className="flex-shrink-0 mt-1.5"
						style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: "#49C240" }}
					/>
				)}
			</AnimatePresence>
		</motion.div>
	);
};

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

	const scrollContainerRef = useRef(null);
	const scrollObsRef = useRef(null);
	const markReadTimeout = useRef(null);
	const visibleIds = useRef(new Set());
	const pendingIds = useRef(new Set());
	const { theme } = useTheme();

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
				{
					root: scrollContainerRef.current ?? null,
					threshold: 0.1,
				},
			);
			scrollObsRef.current.observe(node);
		},
		[loadMore],
	);

	const handleBecameVisible = useCallback((id) => {
		visibleIds.current.add(id);
	}, []);

	const handleLeftScreen = useCallback(
		(id) => {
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

					if (flag === 0) {
						setUserAllRead(unreadNotifs.length === 0);
					} else {
						setDeviceAllRead(unreadNotifs.length === 0);
					}
					return prev;
				});
			}, 500);
		},

		[],
	);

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
						onClick={() => onClose()}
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
						<div className="flex justify-end">
							<button
								onClick={() => onClose()}
								className="p-1.5 rounded-lg mr-3 transition-all hover:bg-black/10 focus:outline-none"
								style={{ color: theme.colors.textPrimary }}
							>
								<X />
							</button>
						</div>
						<div
							className="flex items-center"
							style={{ borderBottomWidth: 1, borderBottomColor: theme.colors.divider1 }}
						>
							<h2
								className="flex-1 pb-4 text-center font-semibold"
								style={{
									color: theme.colors.textPrimary,
									letterSpacing: "0.3px",
									fontSize: FONT.LARGE,
								}}
							>
								Notification
							</h2>
						</div>

						{/* Tabs */}
						<div className="flex flex-shrink-0">
							{["Users", "Devices"].map((tab) => {
								const isActive = selectedTab === tab;
								const hasUnread =
									(tab === "Users" && !userAllRead) || (tab === "Devices" && !deviceAllRead);
								return (
									<button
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

						{/* ── Scroll area — ref passed to cards + sentinel ── */}
						<div
							ref={scrollContainerRef}
							className="flex-1 overflow-y-auto"
							style={{ padding: "16px 16px 0" }}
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
										{/* Empty state */}
										{notifications.length === 0 && !loading ? (
											<div className="flex flex-col items-center justify-center" style={{ height: 300 }}>
												<div style={{ opacity: 0.2, marginBottom: 10 }}>
													<BellIcon size={36} />
												</div>
												<p style={{ color: theme.colors.textSecondary, fontSize: 13 }}>No notifications</p>
											</div>
										) : (
											notifications.map((item, idx) => {
												// Section header row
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

												// Notification card
												return (
													<NotificationCard
														key={item.id}
														item={item}
														idx={idx}
														scrollRoot={scrollContainerRef}
														onBecameVisible={handleBecameVisible}
														onLeftScreen={handleLeftScreen}
														theme={theme}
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
					</motion.div>
				</>
			)}
		</AnimatePresence>
	);
};

export default NotificationSidebar;
