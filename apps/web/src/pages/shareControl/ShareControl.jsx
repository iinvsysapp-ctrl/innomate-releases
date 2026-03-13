import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import HeaderComponent from "../../components/common/header/HeaderComponent";

const users = [
	{
		id: 1,
		name: "Ethan Carter",
		initials: "EC",
		rooms: "3 Rooms",
		homes: null,
		avatar: null,
		color: "#C8B8A2",
	},
	{
		id: 2,
		name: "Sophia Clark",
		rooms: "2 Rooms",
		homes: null,
		avatar: "https://randomuser.me/api/portraits/women/44.jpg",
		color: null,
	},
	{
		id: 3,
		name: "Liam Walker",
		rooms: "1 Rooms",
		homes: "1 Home",
		avatar: "https://randomuser.me/api/portraits/women/65.jpg",
		color: null,
	},
	{
		id: 4,
		name: "Ethan Carter",
		rooms: "1 Rooms",
		homes: "1 Home",
		avatar: "https://randomuser.me/api/portraits/men/32.jpg",
		color: null,
	},
];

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

function ThreeDotMenu({ userId, open, onToggle }) {
	return (
		<div className="relative">
			<button
				onClick={() => onToggle(userId)}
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
						initial={{ opacity: 0, scale: 0.92, y: -6 }}
						animate={{ opacity: 1, scale: 1, y: 0 }}
						exit={{ opacity: 0, scale: 0.92, y: -6 }}
						transition={{ duration: 0.18, ease: "easeOut" }}
						className="absolute right-0 top-8 z-50 bg-white rounded-xl shadow-xl border border-stone-100 overflow-hidden w-36"
					>
						{["Edit", "Permissions", "Remove"].map((item, i) => (
							<button
								key={item}
								className={`w-full text-left px-4 py-2.5 text-sm font-medium transition-colors hover:bg-stone-50 ${
									item === "Remove" ? "text-red-500" : "text-stone-700"
								} ${i !== 0 ? "border-t border-stone-100" : ""}`}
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

function Avatar({ user }) {
	if (user.avatar) {
		return (
			<img
				src={user.avatar}
				alt={user.name}
				className="w-11 h-11 rounded-xl object-cover flex-shrink-0"
				onError={(e) => {
					e.target.style.display = "none";
				}}
			/>
		);
	}
	return (
		<div
			className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 text-white font-semibold text-base"
			style={{ backgroundColor: user.color || "#C8B8A2" }}
		>
			{user.initials || user.name.charAt(0)}
		</div>
	);
}

export default function ShareControl() {
	const [openMenu, setOpenMenu] = useState(null);

	const handleToggle = (id) => {
		setOpenMenu((prev) => (prev === id ? null : id));
	};

	const handleOverlayClick = () => setOpenMenu(null);

	const subtitle = (user) => {
		const parts = [];
		if (user.homes) parts.push(user.homes);
		parts.push(user.rooms);
		return parts.join(", ");
	};

	return (
		<div className="relative w-full h-full" onClick={(e) => e.stopPropagation()}>
			<HeaderComponent />
			{/* User List */}
			<div className="px-4">
				<motion.div
					variants={containerVariants}
					initial="hidden"
					animate="visible"
					className="bg-white rounded-2xl overflow-hidden"
					style={{
						boxShadow: "0 2px 16px rgba(0,0,0,0.07)",
						border: "1px solid rgba(0,0,0,0.05)",
					}}
				>
					{users.map((user, index) => (
						<motion.div
							key={user.id}
							variants={itemVariants}
							className={`flex items-center gap-3 px-4 py-3 relative group ${
								index !== users.length - 1 ? "border-b border-stone-100" : ""
							}`}
							whileHover={{ backgroundColor: "rgba(245,242,239,0.6)" }}
							transition={{ duration: 0.15 }}
						>
							<Avatar user={user} />

							<div className="flex-1 min-w-0">
								<p
									className="text-sm font-semibold text-stone-800 truncate"
									style={{ fontFamily: "'Georgia', serif" }}
								>
									{user.name}
								</p>
								<p className="text-xs text-stone-400 mt-0.5 font-medium">{subtitle(user)}</p>
							</div>

							<ThreeDotMenu userId={user.id} open={openMenu === user.id} onToggle={handleToggle} />
						</motion.div>
					))}
				</motion.div>
			</div>

			{/* Share FAB */}
			<motion.div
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
						background: "linear-gradient(135deg, #C8A882 0%, #A0785A 100%)",
						boxShadow: "0 8px 24px rgba(160, 120, 90, 0.4)",
						fontFamily: "'Georgia', serif",
					}}
				>
					<svg width="16" height="16" viewBox="0 0 24 24" fill="none">
						<circle cx="18" cy="5" r="3" stroke="white" strokeWidth="2" />
						<circle cx="6" cy="12" r="3" stroke="white" strokeWidth="2" />
						<circle cx="18" cy="19" r="3" stroke="white" strokeWidth="2" />
						<line x1="8.59" y1="13.51" x2="15.42" y2="17.49" stroke="white" strokeWidth="2" />
						<line x1="15.41" y1="6.51" x2="8.59" y2="10.49" stroke="white" strokeWidth="2" />
					</svg>
					Share
				</motion.button>
			</motion.div>

			{/* Home indicator */}
			<div className="absolute bottom-2 left-0 right-0 flex justify-center">
				<div className="w-28 h-1 bg-stone-300 rounded-full" />
			</div>
		</div>
	);
}
