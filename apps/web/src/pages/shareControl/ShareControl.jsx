import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import HeaderComponent from "../../components/common/header/HeaderComponent";
import ScreenHeader from "../../components/common/ScreenHeader";
import { Share, Trash } from "lucide-react";
import { deleteSharedUser, getSharedUsers, ShareIcon, toastSuccess } from "@packages/shared";
import { useTheme } from "@innomate/theme";
import { useNavigate } from "react-router-dom";
import ConfirmationModal from "../../components/common/ConformationModel";
import { ROUTE_PATHS } from "../../routes/routePaths";

const containerVariants = {
	hidden: {},
	visible: {
		transition: {
			staggerChildren: 0.1,
		},
	},
};

const itemVariants = {
	hidden: { opacity: 0, y: 18 },
	visible: {
		opacity: 1,
		y: 0,
		transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
	},
};

function Avatar({ user }) {
	if (user.profile_img) {
		return (
			<img
				src={user.profile_img}
				alt={user.username}
				className="w-11 h-11 rounded-xl object-cover shrink-0"
				onError={(e) => {
					e.target.style.display = "none";
				}}
			/>
		);
	}
	return (
		<div
			className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 text-white font-semibold text-base"
			style={{ backgroundColor: "#C8B8A2" }}
		>
			{user.initials || user.username.charAt(0)}
		</div>
	);
}

export default function ShareControl() {
	const [openMenu, setOpenMenu] = useState(null);
	const [usersData, setUsersData] = useState([]);
	const [showConfirmation, setShowConfirmation] = useState(false);
	const [userId, setUserId] = useState(null);
	const navigate = useNavigate();
	const { theme } = useTheme();

	const fetchUsersData = async () => {
		const users = await getSharedUsers();
		setUsersData(users);
	};

	useEffect(() => {
		fetchUsersData();
	}, []);

	const removeSharedUser = async (userId) => {
		const result = await deleteSharedUser(userId);
		if (result === "success" || result?.status === "success") {
			toastSuccess("Shared user removed successfully");
			setUsersData((prev) => prev.filter((user) => user.user_id !== userId));
		}
	};

	const handleToggle = (id) => {
		setOpenMenu((prev) => (prev === id ? null : id));
	};

	const subtitle = (user) => {
		const parts = [];
		if (user.shared_types)
			parts.push(user.shared_types.map((t) => `${t.type} ${t.count}`).join(", "));
		// parts.push(user.rooms);
		return parts.join(", ");
	};

	const menuHandler = (action, userId, user) => {
		if (action === "Edit") {
			navigate(ROUTE_PATHS.SHARE_CONTROL_EDIT, {
				state: { ...user },
			});
		}
		if (action === "Remove") {
			setShowConfirmation(true);
			setOpenMenu(null);

			setUserId(userId);
		}
		console.log(action, userId);
		// Implement edit and remove functionality here
	};
	function ThreeDotMenu({ user, userId, open, onToggle }) {
		return (
			<div className="relative">
				<button
					onClick={(e) => {
						e.stopPropagation();
						onToggle(userId);
					}}
					className="p-1.5 rounded-full hover:bg-stone-100 transition-colors"
				>
					<svg width="18" height="18" viewBox="0 0 24 24" fill="none">
						<circle cx="12" cy="5" r="1.5" fill="#9CA3AF" />
						<circle cx="12" cy="12" r="1.5" fill="#9CA3AF" />
						<circle cx="12" cy="19" r="1.5" fill="#9CA3AF" />
					</svg>
				</button>
				<AnimatePresence>
					{open && (
						<motion.div
							onClick={(e) => e.stopPropagation()}
							initial={{ opacity: 0, scale: 0.92, y: -6 }}
							animate={{ opacity: 1, scale: 1, y: 0 }}
							exit={{ opacity: 0, scale: 0.92, y: -6 }}
							transition={{ duration: 0.18, ease: "easeOut" }}
							className="absolute right-0 top-8 z-50 bg-white rounded-xl shadow-xl border border-stone-100 overflow-hidden w-36"
						>
							{["Edit", "Remove"].map((item, i) => (
								<button
									key={item}
									className={`w-full text-left px-4 py-2.5 text-sm font-medium transition-colors hover:bg-stone-50 ${
										item === "Remove" ? "text-red-500" : "text-stone-700"
									} ${i !== 0 ? "border-t border-stone-100" : ""}`}
									onClick={() => {
										menuHandler(item, userId, user);
									}}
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

	return (
		<div className="relative w-full h-full" onClick={(e) => e.stopPropagation()}>
			<ScreenHeader
				title="Share Control"
				subtitle="Manage your shared locations and permissions"
				onBack={() => {
					navigate(ROUTE_PATHS.HOME, { replace: true });
				}}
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
			{/* User List */}
			<div className="px-4 ">
				<motion.div
					variants={containerVariants}
					initial="hidden"
					animate="visible"
					className=" h-full grid gap-4 grid-cols-1 md:grid-cols-2"
					// style={{
					// 	boxShadow: "0 2px 16px rgba(0,0,0,0.07)",
					// 	border: "1px solid rgba(0,0,0,0.05)",
					// }}
				>
					{usersData.length == 0 ? (
						<div className="col-span-full">
							<p className="text-center text-stone-500 py-12">No shared users found.</p>
						</div>
					) : (
						usersData.map((user, index) => (
							<motion.div
								key={user.user_id}
								variants={itemVariants}
								className={`flex  items-center gap-3 px-4 py-3 relative group rounded-2xl  ${
									index !== usersData.length - 1 ? "border-b border-stone-100" : ""
								}`}
								whileHover={{ backgroundColor: theme.colors.primaryBrand + "90" }}
								transition={{ duration: 0.15 }}
								style={{ backgroundColor: theme.colors.card1 }}
								onClick={() => {
									navigate(ROUTE_PATHS.SHARE_CONTROL_EDIT, {
										state: { ...user },
									});
								}}
							>
								<Avatar user={user} />

								<div className="flex-1 min-w-0">
									<p
										className="text-sm font-semibold text-stone-800 truncate"
										style={{ fontFamily: "'Georgia', serif" }}
									>
										{user.username}
									</p>
									<p className="text-xs text-stone-400 mt-0.5 font-medium">{subtitle(user)}</p>
								</div>

								<ThreeDotMenu
									userId={user.user_id}
									open={openMenu === user.user_id}
									onToggle={handleToggle}
									user={user}
								/>
							</motion.div>
						))
					)}
				</motion.div>
			</div>

			{/* Share FAB */}
			<motion.div
				onClick={() => {
					navigate(ROUTE_PATHS.SHARE_CONTROL_PAGE);
				}}
				className="absolute bottom-8 right-5"
				initial={{ scale: 0, opacity: 0 }}
				animate={{ scale: 1, opacity: 1 }}
				transition={{ delay: 0.5, type: "spring", stiffness: 300, damping: 20 }}
			>
				<motion.button
					whileHover={{ scale: 1.05 }}
					whileTap={{ scale: 0.95 }}
					className="flex items-center gap-2 px-4 py-2.5 rounded-full text-white text-sm font-semibold shadow-lg"
					style={{
						background: theme.colors.primaryBrand,
						boxShadow: "0 8px 24px rgba(160, 120, 90, 0.4)",
						fontFamily: "'Georgia', serif",
					}}
				>
					<ShareIcon />
					Share
				</motion.button>
			</motion.div>

			{/* Home indicator */}
			{/* <div className="absolute bottom-2 left-0 right-0 flex justify-center">
				<div className="w-28 h-1 bg-stone-300 rounded-full" />
			</div> */}
		</div>
	);
}
