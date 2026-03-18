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
	toastSuccess,
} from "@packages/shared";
import ScreenHeader from "../../components/common/ScreenHeader";
import { HomeIconSVG } from "@packages/shared";
import ConformationModal from "../../components/common/ConformationModel";

// ── Icons ─────────────────────────────────────────────────────────────────────
const TrashIcon = () => (
	<svg
		width="15"
		height="15"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="1.8"
		strokeLinecap="round"
		strokeLinejoin="round"
	>
		<polyline points="3 6 5 6 21 6" />
		<path d="M19 6l-1 14H6L5 6" />
		<path d="M10 11v6M14 11v6" />
		<path d="M9 6V4h6v2" />
	</svg>
);

const DotsIcon = ({ theme, img }) => {
	const color = img ? theme.colors.textButton : theme.colors.textSecondary;
	return (
		<svg width="16" height="16" viewBox="0 0 24 24" fill="none">
			<circle cx="5" cy="12" r="1.5" fill={color} />
			<circle cx="12" cy="12" r="1.5" fill={color} />
			<circle cx="19" cy="12" r="1.5" fill={color} />
		</svg>
	);
};

const ChevronRight = ({ theme }) => (
	<svg
		width="14"
		height="14"
		viewBox="0 0 24 24"
		fill="none"
		stroke="#b0a090"
		strokeWidth="2"
		strokeLinecap="round"
	>
		<polyline points="9 18 15 12 9 6" />
	</svg>
);

const PlusIcon = () => (
	<svg
		width="14"
		height="14"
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

// ── Role helpers ───────────────────────────────────────────────────────────────
const ROLES = ["Full Access", "Partial Access", "View Only Access"];
const ROLE_LABEL = { 1: "Full Access", 2: "Partial Access", 3: "View Only Access" };
const ROLE_VALUE = { "Full Access": "1", "Partial Access": "2", "View Only Access": "3" };
const toLabel = (val) => ROLE_LABEL[val] ?? ROLES.find((r) => r === val) ?? "Full Access";
const toValue = (label) => ROLE_VALUE[label] ?? "1";

// ── Fixed-position Role Popover (renders at root, never clipped) ──────────────
function RolePopover({ current, position, onSelect, onClose }) {
	const ref = useRef(null);

	useEffect(() => {
		const handler = (e) => {
			if (ref.current && !ref.current.contains(e.target)) onClose();
		};
		document.addEventListener("mousedown", handler);
		return () => document.removeEventListener("mousedown", handler);
	}, [onClose]);

	// Popover width
	const WIDTH = 190;

	// Clamp horizontally so it never goes off-screen on the right
	const left = Math.min(position.right - WIDTH, window.innerWidth - WIDTH - 8);
	// Popover height estimate: header ~36px + 3 roles * 46px = ~174px
	const POPOVER_HEIGHT = 174;
	// Clamp vertically so it never goes off the bottom
	const top = Math.min(position.top, window.innerHeight - POPOVER_HEIGHT - 8);

	return (
		<motion.div
			ref={ref}
			initial={{ opacity: 0, scale: 0.93, y: 16 }}
			animate={{ opacity: 1, scale: 1, y: 0 }}
			exit={{ opacity: 0, scale: 0.93, y: 6 }}
			transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
			style={{
				position: "fixed",
				top,
				left,
				width: WIDTH,
				zIndex: 9999,
				boxShadow: "0 12px 40px rgba(0,0,0,0.16)",
			}}
			className="bg-white rounded-2xl border border-stone-100 overflow-hidden"
			onClick={(e) => e.stopPropagation()}
		>
			<p className="text-xs font-semibold text-stone-400 px-4 pt-3 pb-2 tracking-wide uppercase">
				Change role
			</p>
			{ROLES.map((role, i) => (
				<button
					key={role}
					onClick={() => {
						onSelect(role);
						onClose();
					}}
					className={`w-full flex items-center justify-between px-4 py-3 text-sm transition-colors hover:bg-stone-50 ${i !== 0 ? "border-t border-stone-100" : ""}`}
				>
					<span className={`font-medium ${current === role ? "text-stone-800" : "text-stone-500"}`}>
						{role}
					</span>
					<span
						className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-colors ${current === role ? "border-amber-700" : "border-stone-300"}`}
					>
						{current === role && <span className="w-2 h-2 rounded-full bg-amber-700 block" />}
					</span>
				</button>
			))}
		</motion.div>
	);
}

// ── Room Card ──────────────────────────────────────────────────────────────────
function RoomCard({ item, onDelete, onOpenMenu, userId, bread_crumb, theme, type }) {
	const role = toLabel(item.dev_role);
	const dotsRef = useRef(null);

	const handleDotsClick = (e) => {
		e.stopPropagation();
		const rect = dotsRef.current.getBoundingClientRect();
		onOpenMenu(item.location_id, role, {
			top: rect.bottom + 4,
			right: rect.right,
		});
	};

	return (
		<motion.div
			layout
			initial={{ opacity: 0, y: 16 }}
			animate={{ opacity: 1, y: 0 }}
			exit={{ opacity: 0, scale: 0.95 }}
			transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
			className="relative rounded-2xl overflow-hidden"
			style={{ width: "200px", height: "200px", backgroundColor: theme.colors.card1 }}
		>
			{/* Full-card image */}
			{item.room_image ? (
				<img
					src={`${BASEURL}users/v2/download-room-images?user_id=${userId}&file_name=${encodeURIComponent(item?.room_image)}`}
					alt={item.name}
					className="absolute inset-0 w-full h-full object-cover"
				/>
			) : bread_crumb.length == 0 ? (
				<div className="absolute p-3 inset-0 w-full h-full  flex items-start justify-start">
					<ApartmentIconSVG />
				</div>
			) : bread_crumb.length == 1 ? (
				<div className="absolute p-3 inset-0 w-full h-full  flex items-start justify-start">
					<HomeIconSVG />
				</div>
			) : (
				<div className="absolute p-3 inset-0 w-full h-full  flex items-start justify-start">
					<HomeIconSVG />
				</div>
			)}

			{/* Gradient overlay */}
			{item.room_image && (
				<div
					className="absolute inset-0 pointer-events-none"
					style={{
						background:
							"linear-gradient(to top, rgba(0,0,0,0.60) 0%, rgba(0,0,0,0.35) 30%,rgba(0,0,0,0.1) 60%, transparent 90%)",
					}}
				/>
			)}

			{/* Trash — top right */}
			<button
				onClick={() => onDelete(item, type)}
				className="absolute top-2.5 right-2.5 z-1 w-7 h-7 rounded-full flex items-center justify-center text-white transition-colors hover:bg-white/20"
				style={{ backgroundColor: "rgba(0,0,0,0.35)" }}
			>
				<TrashIcon />
			</button>

			{/* Bottom info row */}
			<div
				style={{ color: item.room_image ? theme.colors.textButton : theme.colors.textSecondary }}
				className="absolute bottom-0 left-0 right-0 z-1 px-3 pb-3 pt-6 flex items-end justify-between"
			>
				<div className="flex-1 min-w-0 pr-1">
					<p
						className="text-sm font-semibold  truncate leading-snug"
						style={{ fontFamily: "'Georgia', serif" }}
					>
						{item.name}
					</p>
					<p className="text-xs  font-medium mt-0.5">{role}</p>
				</div>

				{/* 3-dot button — popover managed by parent, no overflow issue */}
				<button
					ref={dotsRef}
					onClick={handleDotsClick}
					className="p-1.5 rounded-full transition-colors hover:bg-white/20 shrink-0"
				>
					<DotsIcon theme={theme} img={item.room_image} />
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

	console.warn(
		"Loaded ShareControlEdit with userId:",
		userId,
		username,
		profile_img,
		shared_types,
	);

	const [groups, setGroups] = useState([]);
	const [loading, setLoading] = useState(true);
	const [saved, setSaved] = useState(false);
	const [conformation, setConformation] = useState(false);
	const [selectedData, setSelectedData] = useState(null);

	const [popover, setPopover] = useState(null);
	const scrollRef = useRef(null);

	// Lock scroll container when popover is open
	useEffect(() => {
		const el = scrollRef.current;
		if (!el) return;
		if (popover) {
			el.style.overflow = "hidden";
		} else {
			el.style.overflow = "";
		}
		return () => {
			el.style.overflow = "";
		};
	}, [popover]);

	useEffect(() => {
		if (!popover) return;
		const handler = () => setPopover(null);
		document.addEventListener("mousedown", handler);
		return () => document.removeEventListener("mousedown", handler);
	}, [popover]);

	useEffect(() => {
		const fetchSharedHierarchy = async () => {
			setLoading(true);
			try {
				const result = await getSharedHierarchySpecific(userId);
				const raw = result?.data ?? result;
				const normalized = Array.isArray(raw) ? raw : raw ? [raw] : [];
				setGroups(normalized);
			} catch (e) {
				console.error(e);
			} finally {
				setLoading(false);
			}
		};
		fetchSharedHierarchy();
	}, [userId]);

	const handleDeleted = (selectedRemoveData, type) => {
		setConformation(true);
		setSelectedData({ ...selectedRemoveData, ["type"]: type });
	};

	const conformationResponse = async () => {
		if (conformation) setConformation(false);
		const result = await removeSpecificAccess(
			selectedData?.location_id,
			userId,
			selectedData.type,
		);
		if (result === "success" || result?.status === "success") {
			toastSuccess("Access removed successfully");

			setGroups((prev) =>
				prev
					.map((group) => ({
						...group,
						locations: (group.locations ?? []).filter(
							(loc) => loc.location_id !== selectedData?.location_id,
						),
					}))
					.filter((group) => (group.locations ?? []).length > 0),
			);
		}
	};

	const handleRoleChange = (locationId, roleLabel) => {
		setGroups((prev) =>
			prev.map((group) => ({
				...group,
				locations: (group.locations ?? []).map((loc) =>
					loc.location_id === locationId ? { ...loc, dev_role: toValue(roleLabel) } : loc,
				),
			})),
		);
		setPopover(null);
	};

	// Called by RoomCard when dots button is clicked
	const handleOpenMenu = useCallback((locationId, currentRole, btnRect) => {
		setPopover((prev) =>
			prev?.locationId === locationId
				? null // toggle off
				: { locationId, current: currentRole, position: btnRect },
		);
	}, []);

	const handleSave = async () => {
		console.log("Saving changes...", groups);
		const result = await setSaved(true);
		setTimeout(() => setSaved(false), 2000);
	};

	const containerVariants = {
		hidden: {},
		visible: { transition: { staggerChildren: 0.07 } },
	};

	// Calculate popover position: appear BELOW the button
	const popoverTop = popover ? popover.position.top : 0;

	return (
		<div
			className="relative w-full h-full flex flex-col"
			style={{ backgroundColor: theme?.colors?.background ?? "#f9f7f5" }}
			onClick={() => setPopover(null)}
		>
			<ScreenHeader title="User Control" onBack={() => navigate(ROUTE_PATHS.SHARE_CONTROL)} />
			<ConformationModal
				visible={conformation}
				onClose={() => setConformation(false)}
				title={"Remove Access"}
				message={"Are you sure you want to remove access for this user?"}
				button1={"Remove"}
				button2={"Cancel"}
				theme={theme}
				icon={<TrashIcon />}
				onConfirm={conformationResponse}
			/>

			<div ref={scrollRef} className="flex-1 overflow-y-auto pb-28 px-4 space-y-5">
				{/* User row */}
				<motion.div
					initial={{ opacity: 0, y: 10 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.4 }}
					className="flex items-center gap-3"
				>
					<div
						className="w-11 h-11 rounded-xl shrink-0 flex items-center justify-center text-white font-semibold text-base overflow-hidden"
						style={{ backgroundColor: brand }}
					>
						{profile_img ? (
							<img src={profile_img} className="w-full h-full object-cover" alt="" />
						) : (
							(username?.charAt(0) ?? "U")
						)}
					</div>

					<div className="flex-1 h-11 rounded-xl bg-white border border-stone-200 flex items-center px-3">
						<span
							className="text-sm text-stone-700 font-medium"
							style={{ fontFamily: "'Georgia', serif" }}
						>
							{username}
						</span>
					</div>

					<motion.button
						whileHover={{ scale: 1.04 }}
						whileTap={{ scale: 0.96 }}
						className="h-11 px-4 rounded-xl flex items-center gap-1.5 text-white text-sm font-semibold"
						style={{ backgroundColor: brand, fontFamily: "'Georgia', serif" }}
					>
						<PlusIcon />
						Add
					</motion.button>
				</motion.div>

				{/* Content */}
				{loading ? (
					<div className="flex items-center justify-center py-16">
						<div
							className="w-8 h-8 rounded-full border-2 animate-spin"
							style={{ borderColor: brand, borderTopColor: "transparent" }}
						/>
					</div>
				) : groups.length === 0 ? (
					<p className="text-center text-stone-400 py-12 text-sm">No shared locations found.</p>
				) : (
					groups.map((group, groupIndex) => (
						<div key={groupIndex} className="space-y-3">
							{Array.isArray(group.bread_crumb) && group.bread_crumb.length > 0 && (
								<motion.div
									initial={{ opacity: 0 }}
									animate={{ opacity: 1 }}
									transition={{ delay: 0.1, duration: 0.3 }}
									className="flex items-center gap-1.5 px-0.5"
								>
									{group.bread_crumb.map((crumb, i) => (
										<React.Fragment key={i}>
											<span className="text-xs text-stone-400 font-medium">{crumb}</span>
											{i < group.bread_crumb.length - 1 && <ChevronRight />}
										</React.Fragment>
									))}
								</motion.div>
							)}

							<motion.div
								variants={containerVariants}
								initial="hidden"
								animate="visible"
								className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3"
							>
								<AnimatePresence mode="popLayout">
									{(group.locations ?? []).map((item) => (
										<RoomCard
											key={item.location_id}
											item={item}
											onDelete={handleDeleted}
											onOpenMenu={handleOpenMenu}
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

			{/* ✅ Single fixed popover rendered at root — escapes ALL overflow:hidden */}
			<AnimatePresence>
				{popover && (
					<RolePopover
						key="role-popover"
						current={popover.current}
						position={{ top: popoverTop, right: popover.position.right }}
						onSelect={(roleLabel) => handleRoleChange(popover.locationId, roleLabel)}
						onClose={() => setPopover(null)}
					/>
				)}
			</AnimatePresence>

			{/* Save button */}
			<div
				className="absolute z-10 bottom-0 left-0 right-0 px-4 pb-6 pt-3"
				style={{ background: "linear-gradient(to top, #f9f7f5 70%, transparent)" }}
			>
				<motion.button
					onClick={handleSave}
					whileHover={{ scale: 1.02 }}
					whileTap={{ scale: 0.97 }}
					className="w-full rounded-2xl text-white text-base font-semibold flex items-center justify-center"
					style={{ height: 52, fontFamily: "'Georgia', serif", boxShadow: `0 8px 24px ${brand}55` }}
					animate={{ backgroundColor: saved ? "#22c55e" : brand }}
					transition={{ duration: 0.3 }}
				>
					<AnimatePresence mode="wait">
						{saved ? (
							<motion.span
								key="saved"
								initial={{ opacity: 0, y: 6 }}
								animate={{ opacity: 1, y: 0 }}
								exit={{ opacity: 0, y: -6 }}
							>
								✓ Saved
							</motion.span>
						) : (
							<motion.span
								key="save"
								initial={{ opacity: 0, y: 6 }}
								animate={{ opacity: 1, y: 0 }}
								exit={{ opacity: 0, y: -6 }}
							>
								Save
							</motion.span>
						)}
					</AnimatePresence>
				</motion.button>
			</div>
		</div>
	);
}

export default ShareControlEdit;
