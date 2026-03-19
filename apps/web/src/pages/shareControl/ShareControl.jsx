import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Share, Trash, ChevronRight } from "lucide-react";
import { deleteSharedUser, getSharedUsers, toastSuccess } from "@packages/shared";
import { useTheme } from "@innomate/theme";
import { useNavigate } from "react-router-dom";
import ConfirmationModal from "../../components/common/ConformationModel";
import ScreenHeader from "../../components/common/ScreenHeader";
import { ROUTE_PATHS } from "../../routes/routePaths";
const dummySharedUsers = [
	{
		user_id: "u001",
		username: "Vignesh Prabha",
		profile_img: "https://randomuser.me/api/portraits/men/32.jpg",
		initials: "VP",
		shared_types: [
			{ type: "Location", count: 3 },
			{ type: "Device", count: 25 },
		],
	},
	{
		user_id: "u002",
		username: "Malice",
		profile_img: "https://randomuser.me/api/portraits/women/44.jpg",
		initials: "M",
		shared_types: [
			{ type: "Location", count: 5 },
			{ type: "Room", count: 20 },
			{ type: "Device", count: 15 },
		],
	},
	{
		user_id: "u003",
		username: "Liam Walker",
		profile_img: "https://randomuser.me/api/portraits/men/55.jpg",
		initials: "LW",
		shared_types: [
			{ type: "Location", count: 3 },
			{ type: "Device", count: 25 },
		],
	},
	{
		user_id: "u004",
		username: "Ethan Winters",
		profile_img: "https://randomuser.me/api/portraits/men/61.jpg",
		initials: "EW",
		shared_types: [
			{ type: "Location", count: 3 },
			{ type: "Device", count: 25 },
		],
	},
	{
		user_id: "u005",
		username: "Gomati",
		profile_img: null,
		initials: "G",
		shared_types: [
			{ type: "Location", count: 3 },
			{ type: "Device", count: 25 },
		],
	},
	{
		user_id: "u006",
		username: "Priya Sharma",
		profile_img: "https://randomuser.me/api/portraits/women/68.jpg",
		initials: "PS",
		shared_types: [
			{ type: "Location", count: 2 },
			{ type: "Device", count: 12 },
		],
	},
	{
		user_id: "u007",
		username: "Arjun Mehta",
		profile_img: "https://randomuser.me/api/portraits/men/77.jpg",
		initials: "AM",
		shared_types: [
			{ type: "Location", count: 4 },
			{ type: "Device", count: 18 },
		],
	},
	{
		user_id: "u008",
		username: "Sofia Rossi",
		profile_img: "https://randomuser.me/api/portraits/women/12.jpg",
		initials: "SR",
		shared_types: [
			{ type: "Location", count: 1 },
			{ type: "Device", count: 7 },
		],
	},
	{
		user_id: "u009",
		username: "Noah Bennett",
		profile_img: null,
		initials: "NB",
		shared_types: [
			{ type: "Location", count: 6 },
			{ type: "Room", count: 10 },
			{ type: "Device", count: 30 },
		],
	},
	{
		user_id: "u010",
		username: "Aisha Khan",
		profile_img: "https://randomuser.me/api/portraits/women/23.jpg",
		initials: "AK",
		shared_types: [
			{ type: "Location", count: 2 },
			{ type: "Device", count: 9 },
		],
	},
	{
		user_id: "u011",
		username: "Carlos Ruiz",
		profile_img: "https://randomuser.me/api/portraits/men/14.jpg",
		initials: "CR",
		shared_types: [
			{ type: "Location", count: 3 },
			{ type: "Device", count: 14 },
		],
	},
	{
		user_id: "u012",
		username: "Yuki Tanaka",
		profile_img: "https://randomuser.me/api/portraits/women/37.jpg",
		initials: "YT",
		shared_types: [
			{ type: "Location", count: 5 },
			{ type: "Device", count: 22 },
		],
	},
	{
		user_id: "u013",
		username: "James Okafor",
		profile_img: "https://randomuser.me/api/portraits/men/48.jpg",
		initials: "JO",
		shared_types: [
			{ type: "Location", count: 2 },
			{ type: "Room", count: 8 },
			{ type: "Device", count: 16 },
		],
	},
	{
		user_id: "u014",
		username: "Elena Petrova",
		profile_img: null,
		initials: "EP",
		shared_types: [
			{ type: "Location", count: 1 },
			{ type: "Device", count: 5 },
		],
	},
	{
		user_id: "u015",
		username: "Ravi Kumar",
		profile_img: "https://randomuser.me/api/portraits/men/29.jpg",
		initials: "RK",
		shared_types: [
			{ type: "Location", count: 4 },
			{ type: "Device", count: 20 },
		],
	},
	{
		user_id: "u016",
		username: "Fatima Al-Hassan",
		profile_img: "https://randomuser.me/api/portraits/women/56.jpg",
		initials: "FA",
		shared_types: [
			{ type: "Location", count: 3 },
			{ type: "Device", count: 11 },
		],
	},
	{
		user_id: "u017",
		username: "Oliver Schmidt",
		profile_img: "https://randomuser.me/api/portraits/men/63.jpg",
		initials: "OS",
		shared_types: [
			{ type: "Location", count: 2 },
			{ type: "Room", count: 6 },
			{ type: "Device", count: 13 },
		],
	},
	{
		user_id: "u018",
		username: "Nina",
		profile_img: null,
		initials: "N",
		shared_types: [
			{ type: "Location", count: 1 },
			{ type: "Device", count: 3 },
		],
	},
	{
		user_id: "u019",
		username: "David Park",
		profile_img: "https://randomuser.me/api/portraits/men/71.jpg",
		initials: "DP",
		shared_types: [
			{ type: "Location", count: 7 },
			{ type: "Device", count: 35 },
		],
	},
	{
		user_id: "u020",
		username: "Amara Diallo",
		profile_img: "https://randomuser.me/api/portraits/women/81.jpg",
		initials: "AD",
		shared_types: [
			{ type: "Location", count: 2 },
			{ type: "Room", count: 4 },
			{ type: "Device", count: 8 },
		],
	},
];

// ── Animation Variants ────────────────────────────────────────────────────────
const containerVariants = {
	hidden: {},
	visible: {
		transition: { staggerChildren: 0.07 },
	},
};

const cardVariants = {
	hidden: { opacity: 0, y: 20, scale: 0.97 },
	visible: {
		opacity: 1,
		y: 0,
		scale: 1,
		transition: { duration: 0.42, ease: [0.22, 1, 0.36, 1] },
	},
};

// ── Avatar ────────────────────────────────────────────────────────────────────
function Avatar({ user, size = "lg", primaryBrand }) {
	const sizeClass = size === "lg" ? "w-16 h-16 text-xl" : "w-10 h-10 text-sm";

	if (user?.profile_img) {
		return (
			<img
				src={user.profile_img}
				alt={user.username}
				className={`${sizeClass} rounded-full object-cover shrink-0`}
				onError={(e) => {
					e.currentTarget.style.display = "none";
				}}
			/>
		);
	}

	const initials = user?.initials || user?.username?.charAt(0)?.toUpperCase() || "?";

	return (
		<div
			className={`${sizeClass} rounded-full flex items-center justify-center shrink-0 font-semibold`}
			style={{ backgroundColor: primaryBrand + "22", color: primaryBrand }}
		>
			{initials}
		</div>
	);
}

// ── Three-Dot Menu ────────────────────────────────────────────────────────────
function ThreeDotMenu({ user, userId, open, onToggle, onAction }) {
	return (
		<div className="relative">
			<button
				onClick={(e) => {
					e.stopPropagation();
					onToggle(userId);
				}}
				className="p-1.5 rounded-full hover:bg-black/5 transition-colors"
			>
				<svg width="16" height="16" viewBox="0 0 24 24" fill="none">
					<circle cx="12" cy="5" r="1.8" fill="#9CA3AF" />
					<circle cx="12" cy="12" r="1.8" fill="#9CA3AF" />
					<circle cx="12" cy="19" r="1.8" fill="#9CA3AF" />
				</svg>
			</button>

			<AnimatePresence>
				{open && (
					<motion.div
						onClick={(e) => e.stopPropagation()}
						initial={{ opacity: 0, scale: 0.9, y: -4 }}
						animate={{ opacity: 1, scale: 1, y: 0 }}
						exit={{ opacity: 0, scale: 0.9, y: -4 }}
						transition={{ duration: 0.15, ease: "easeOut" }}
						className="absolute right-0 top-9 z-50 bg-white rounded-2xl shadow-2xl border border-stone-100 overflow-hidden w-36"
						style={{ boxShadow: "0 8px 32px rgba(0,0,0,0.12)" }}
					>
						{["Edit", "Remove"].map((item, i) => (
							<button
								key={item}
								onClick={() => onAction(item, userId, user)}
								className={`
									w-full text-left px-4 py-2.5 text-sm font-medium transition-colors
									hover:bg-stone-50
									${item === "Remove" ? "text-red-500" : "text-stone-700"}
									${i !== 0 ? "border-t border-stone-100" : ""}
								`}
							>
								{item}
							</button>
						))}
					</motion.div>
				)}
			</AnimatePresence>
		</div>
	);
}

// ── User Card ─────────────────────────────────────────────────────────────────
function UserCard({ user, index, openMenu, onToggleMenu, onAction, onViewDetails, theme }) {
	const subtitle = (() => {
		if (!user.shared_types?.length) return "";
		return user.shared_types.map((t) => `${t.count} ${t.type}s`).join(", ");
	})();

	return (
		<motion.div
			variants={cardVariants}
			layout
			className="relative overflow-scroll-y group rounded-3xl p-5 flex flex-col items-center gap-3 cursor-pointer"
			style={{
				backgroundColor: theme.colors.card1 || "#fff",
				boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
			}}
			whileHover={{
				y: -3,
				boxShadow: "0 8px 28px rgba(0,0,0,0.11)",
				transition: { duration: 0.2 },
			}}
			onClick={() => onViewDetails(user)}
		>
			{/* Three-dot — top right */}
			<div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
				<ThreeDotMenu
					user={user}
					userId={user.user_id}
					open={openMenu === user.user_id}
					onToggle={onToggleMenu}
					onAction={onAction}
				/>
			</div>

			{/* Always-visible three-dot on mobile */}
			<div className="absolute top-3 right-3 sm:hidden">
				<ThreeDotMenu
					user={user}
					userId={user.user_id}
					open={openMenu === user.user_id}
					onToggle={onToggleMenu}
					onAction={onAction}
				/>
			</div>

			{/* Avatar */}
			<Avatar user={user} size="lg" primaryBrand={theme.colors.primaryBrand} />

			{/* Name + subtitle */}
			<div className="text-center min-w-0 w-full">
				<p
					className="text-sm font-semibold text-stone-800 truncate"
					style={{ fontFamily: "'Georgia', serif" }}
				>
					{user.username}
				</p>
				<p className="text-xs text-stone-400 mt-0.5 truncate">{subtitle || "No devices shared"}</p>
			</div>

			{/* Divider */}
			<div className="w-full h-px bg-stone-100" />

			{/* View Details */}
			<button
				className="flex items-center gap-1 text-xs font-semibold transition-colors"
				style={{ color: theme.colors.primaryBrand }}
				onClick={(e) => {
					e.stopPropagation();
					onViewDetails(user);
				}}
			>
				View Details
				<ChevronRight size={13} />
			</button>
		</motion.div>
	);
}

// ── Empty State ───────────────────────────────────────────────────────────────
function EmptyState({ primaryBrand }) {
	return (
		<motion.div
			initial={{ opacity: 0, y: 16 }}
			animate={{ opacity: 1, y: 0 }}
			className="col-span-full flex flex-col items-center gap-3 py-20"
		>
			<div
				className="w-14 h-14 rounded-2xl flex items-center justify-center"
				style={{ backgroundColor: primaryBrand + "18" }}
			>
				<Share size={22} style={{ color: primaryBrand }} />
			</div>
			<p className="text-stone-500 text-sm font-medium">No shared users yet</p>
			<p className="text-stone-400 text-xs">Tap the Share button to invite someone</p>
		</motion.div>
	);
}

// ── Main Component ────────────────────────────────────────────────────────────
export default function ShareControl() {
	const [openMenu, setOpenMenu] = useState(null);
	const [usersData, setUsersData] = useState([]);
	const [showConfirmation, setShowConfirmation] = useState(false);
	const [userId, setUserId] = useState(null);
	const navigate = useNavigate();
	const { theme } = useTheme();

	// Close menu on outside click
	useEffect(() => {
		const close = () => setOpenMenu(null);
		document.addEventListener("click", close);
		return () => document.removeEventListener("click", close);
	}, []);

	useEffect(() => {
		(async () => {
			// const users = await getSharedUsers();
			setUsersData(dummySharedUsers);
		})();
	}, []);

	const removeSharedUser = async (id) => {
		const result = await deleteSharedUser(id);
		if (result === "success" || result?.status === "success") {
			toastSuccess("Shared user removed successfully");
			setUsersData((prev) => prev.filter((u) => u.user_id !== id));
		}
	};

	const handleAction = (action, uid, user) => {
		setOpenMenu(null);
		if (action === "Edit") {
			navigate(ROUTE_PATHS.SHARE_CONTROL_EDIT, { state: { ...user } });
		}
		if (action === "Remove") {
			setUserId(uid);
			setShowConfirmation(true);
		}
	};

	const handleViewDetails = (user) => {
		navigate(ROUTE_PATHS.SHARE_CONTROL_EDIT, { state: { ...user } });
	};

	return (
		<div
			className="relative w-full h-full flex flex-col overflow-hidden"
			onClick={() => setOpenMenu(null)}
		>
			{/* ── Header ── */}
			<ScreenHeader
				title="User Control"
				subtitle="Manage user access and permissions across your smart spaces"
				onBack={() => navigate(ROUTE_PATHS.HOME, { replace: true })}
				rightSlot={
					<motion.button
						onClick={(e) => {
							e.stopPropagation();
							navigate(ROUTE_PATHS.SHARE_CONTROL_PAGE);
						}}
						whileHover={{ scale: 1.04 }}
						whileTap={{ scale: 0.96 }}
						className="flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold shadow-md"
						style={{
							background: theme.colors.primaryBrand,
							color: theme.colors.textButton || "#fff",
							boxShadow: `0 6px 20px ${theme.colors.primaryBrand}55`,
						}}
					>
						<Share size={15} />
						Share
					</motion.button>
				}
			/>

			{/* ── Confirmation Modal ── */}
			<ConfirmationModal
				visible={showConfirmation}
				title="Confirm Removal"
				message="Are you sure you want to remove this shared user? This action cannot be undone."
				onConfirm={() => {
					removeSharedUser(userId);
					setShowConfirmation(false);
				}}
				onCancel={() => setShowConfirmation(false)}
				button1="Yes, Remove"
				button2="Cancel"
				theme={theme}
				icon={<Trash size={24} color={theme.colors.primaryBrand} />}
			/>

			{/* ── Card Grid ── */}
			<div className="px-4 pb-24 pt-2 flex-1 min-h-0 overflow-y-auto">
				<motion.div
					variants={containerVariants}
					initial="hidden"
					animate="visible"
					className="grid gap-4
						grid-cols-2
						sm:grid-cols-3
						md:grid-cols-4
						lg:grid-cols-5
						xl:grid-cols-6"
				>
					<AnimatePresence mode="popLayout">
						{usersData.length === 0 ? (
							<EmptyState primaryBrand={theme.colors.primaryBrand} />
						) : (
							usersData.map((user, index) => (
								<UserCard
									key={user.user_id}
									user={user}
									index={index}
									openMenu={openMenu}
									onToggleMenu={(id) => setOpenMenu((prev) => (prev === id ? null : id))}
									onAction={handleAction}
									onViewDetails={handleViewDetails}
									theme={theme}
								/>
							))
						)}
					</AnimatePresence>
				</motion.div>
			</div>
		</div>
	);
}
