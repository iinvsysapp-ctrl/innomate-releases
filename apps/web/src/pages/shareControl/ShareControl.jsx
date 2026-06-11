import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Share, Trash, ChevronRight, Share2 } from "lucide-react";
import { APP_CONFIG, deleteSharedUser, getSharedUsers, NetworkErrorScreen, toastSuccess, elementProps } from "@packages/shared";
import { useTheme } from "@innomate/theme";
import { useNavigate } from "react-router-dom";
import ConfirmationModal from "../../components/common/ConformationModel";
import ScreenHeader from "../../components/common/ScreenHeader";
import { ROUTE_PATHS } from "../../routes/routePaths";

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

function Avatar({ user, size = "lg", primaryBrand }) {
	const [imageError, setImageError] = useState(false);
	const sizeClass = size === "lg" ? "w-16 h-16 text-xl" : "w-10 h-10 text-sm";
	const profileImgUrl =
		APP_CONFIG.BASEURL + `users/download-image?file_name=` + user?.profile_img;
	const initials = user?.initials || user?.username?.charAt(0)?.toUpperCase() || "?";

	return (
		<div
          {...elementProps("ShareControl_Container")} className="relative">
			{user?.profile_img && !imageError && (
				<img
					src={profileImgUrl}
					alt={user.username}
					className={`${sizeClass} rounded-full object-cover shrink-0`}
					onError={() => setImageError(true)}
				/>
			)}
			{!user?.profile_img || imageError ? (
				<div
					className={`${sizeClass} rounded-full flex items-center justify-center shrink-0 font-semibold`}
					style={{ backgroundColor: primaryBrand + "22", color: primaryBrand }}
				>
					{initials}
				</div>
			) : null}
		</div>
	);
}

function ThreeDotMenu({ user, userId, open, onToggle, onAction, theme }) {
	return (
		<div className="relative">
			<button
				{...elementProps("ShareControl_Button1")}
				onClick={(e) => {
					e.stopPropagation();
					onToggle(userId);
				}}
				className="p-1.5 rounded-full  transition-colors"
				style={{ color: theme.colors.textPrimary }}
			>
				<svg width="16" height="16" viewBox="0 0 24 24" fill="none">
					<circle cx="12" cy="5" r="1.8" fill={theme.colors.textPrimary} />
					<circle cx="12" cy="12" r="1.8" fill={theme.colors.textPrimary} />
					<circle cx="12" cy="19" r="1.8" fill={theme.colors.textPrimary} />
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
								{...elementProps("ShareControl_Button2")}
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

function UserCard({ user, index, openMenu, onToggleMenu, onAction, onViewDetails, theme }) {
	const subtitle = (() => {
		const devicesCount = Number(user?.devices_count) || 0;
		const locationCount = Number(user?.location_count) || 0;

		if (devicesCount > 0 && locationCount > 0) {
			return `${locationCount} location${locationCount !== 1 ? "s" : ""}, ${devicesCount} device${devicesCount !== 1 ? "s" : ""}`;
		}
		if (devicesCount > 0) return `${devicesCount} device${devicesCount !== 1 ? "s" : ""}`;
		if (locationCount > 0) return `${locationCount} location${locationCount !== 1 ? "s" : ""}`;
		return "No access";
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
			<div className="absolute top-3 right-3  transition-opacity">
				<ThreeDotMenu
					user={user}
					userId={user.user_id}
					open={openMenu === user.user_id}
					onToggle={onToggleMenu}
					onAction={onAction}
					theme={theme}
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
					theme={theme}
				/>
			</div>

			{/* Avatar */}
			<Avatar user={user} size="lg" primaryBrand={theme.colors.primaryBrand} />

			{/* Name + subtitle */}
			<div className="text-center min-w-0 w-full">
				<p className="text-sm font-semibold  truncate" style={{ color: theme.colors.textPrimary }}>
					{user.username}
				</p>
				<p style={{ color: theme.colors.textSecondary }} className="text-xs  mt-0.5 truncate">
					{subtitle}
				</p>
			</div>

			{/* Divider */}
			<div className="w-full h-px bg-stone-100" />

			{/* View Details */}
			<button
				{...elementProps("ShareControl_Button3")}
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

export default function ShareControl() {
	const [openMenu, setOpenMenu] = useState(null);
	const [usersData, setUsersData] = useState([]);
	const [showConfirmation, setShowConfirmation] = useState(false);
	const [userId, setUserId] = useState(null);
	const [networkError, setNetworkError] = useState(null);
	const navigate = useNavigate();
	const { theme } = useTheme();

	useEffect(() => {
		const close = () => setOpenMenu(null);
		document.addEventListener("click", close);
		return () => document.removeEventListener("click", close);
	}, []);

	const fetchSharedUsers = async () => {
		const users = await getSharedUsers();
		if (!users) throw new Error("Network error");
		setUsersData(users.data.users || []);
	};

	const runInitialFetch = () => {
		setNetworkError(null);
		fetchSharedUsers().catch((err) => {
			setNetworkError(err instanceof Error ? err : new Error("Network error"));
		});
	};

	useEffect(() => {
		runInitialFetch();
	}, []);

	const removeSharedUser = async (id) => {
		const result = await deleteSharedUser(id);
		if (result === "success" || result?.status === "success" || result?.success === true) {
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
			className="relative w-full h-full flex flex-col overflow-hidden "
			onClick={() => setOpenMenu(null)}
		>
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
						<Share2 size={15} />
						Share
					</motion.button>
				}
			/>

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

			<div className=" pb-24 pt-2 flex-1 min-h-0 overflow-y-auto">
				{networkError ? (
					<NetworkErrorScreen
						loading={false}
						error={networkError}
						onRetry={runInitialFetch}
						theme={theme}
						style={{ minHeight: 320 }}
					/>
				) : (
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
				)}
			</div>
		</div>
	);
}
