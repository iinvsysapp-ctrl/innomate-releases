import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "@innomate/theme";
import { useNavigate } from "react-router-dom";
import ScreenHeader from "../../components/common/ScreenHeader";
import { ROUTE_PATHS } from "../../routes/routePaths";
import {
	assignedFromHierarchy,
	getSharedToMe,
	getSubtitle,
	getInitials,
} from "@packages/shared";
import { APP_CONFIG } from "@packages/shared";
import { useSelector } from "react-redux";

function Avatar({ user, size = "md", brand }) {
	var imageUrl;
	if (user.profile_img != null) {
		imageUrl = APP_CONFIG.BASEURL + `users/download-image?file_name=` + user.profile_img;
	}
	const sizeMap = {
		sm: "w-10 h-10 text-sm",
		md: "w-14 h-14 text-base",
		lg: "w-16 h-16 text-lg",
	};
	const cls = sizeMap[size] ?? sizeMap.md;

	if (user.profile_img) {
		return (
			<img
				src={imageUrl}
				alt={user.username}
				className={`${cls} rounded-full object-cover shrink-0 ring-2 ring-white`}
				onError={(e) => {
					e.currentTarget.style.display = "none";
				}}
			/>
		);
	}

	return (
		<div
			className={`${cls} rounded-full flex items-center justify-center font-semibold shrink-0 ring-2 ring-white`}
			style={{ backgroundColor: brand + "28", color: brand }}
		>
			{getInitials(user.username)}
		</div>
	);
}

// ── Owner Card ────────────────────────────────────────────────────────────────
function OwnerCard({ user, brand, isActive, onSetActive, theme }) {
	const user_id = useSelector((state) => state.user_state?.user_id);
	const { username, profile_img } = user || {};

	const [loading, setLoading] = useState(false);

	const handleSetActive = async () => {
		setLoading(true);
		await onSetActive(user_id, null);
		setLoading(false);
	};

	return (
		<motion.div
			initial={{ opacity: 0, y: 16 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
			className="relative rounded-3xl p-4 flex flex-col items-center gap-3"
			style={{
				backgroundColor: "#fff",
				boxShadow: isActive
					? `0 2px 16px rgba(0,0,0,0.07), inset 0 0 0 2px ${brand}`
					: "0 2px 16px rgba(0,0,0,0.07)",
			}}
		>
			{/* Active dot - only show if this user is active */}
			{isActive && (
				<div className="absolute top-3 right-3 flex items-center gap-1">
					<span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
					<span className="text-[10px] font-semibold text-emerald-600">Active</span>
				</div>
			)}

			<Avatar user={{ username, profile_img }} size="lg" brand={brand} />

			<div className="text-center w-full">
				<p
					className="text-sm font-semibold text-stone-800 truncate"
					style={{ fontFamily: "'Georgia', serif" }}
				>
					{username}
				</p>
				<p className="text-[10px] text-stone-400 mt-0.5 truncate">
					{getSubtitle(user.shared_types)}
				</p>
			</div>

			{/* ── Added: same Set Active button as UserCard ── */}
			<motion.button
				whileHover={{ scale: isActive ? 1 : 1.04 }}
				whileTap={{ scale: isActive ? 1 : 0.96 }}
				onClick={handleSetActive}
				disabled={loading || isActive}
				className="w-full py-1.5 rounded-full text-center text-[11px] font-semibold transition-all disabled:opacity-60"
				style={{
					backgroundColor: isActive ? brand + "18" : brand,
					color: isActive ? brand : "#fff",
					boxShadow: isActive ? "none" : `0 4px 14px ${brand}44`,
					cursor: isActive ? "not-allowed" : "pointer",
				}}
			>
				{loading ? (
					<span className="flex items-center justify-center gap-1.5">
						<span className="w-3.5 h-3.5 rounded-full border-2 border-white/40 border-t-white animate-spin block" />
						Setting...
					</span>
				) : isActive ? (
					"Currently Active"
				) : (
					"Set Active"
				)}
			</motion.button>
		</motion.div>
	);
}

// ── User Card ─────────────────────────────────────────────────────────────────
function UserCard({ user, index, onSetActive, brand, isActive, theme }) {
	const { username, user_id, profile_img } = user?.sharedBy || {};
	const { location_id } = user?.topHierarchy || {};

	const [loading, setLoading] = useState(false);

	const handleSetActive = async () => {
		setLoading(true);
		await onSetActive(user_id, location_id);
		setLoading(false);
	};

	return (
		<motion.div
			initial={{ opacity: 0, y: 20, scale: 0.97 }}
			animate={{ opacity: 1, y: 0, scale: 1 }}
			transition={{ duration: 0.4, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }}
			whileHover={{
				y: -4,
				boxShadow: "0 10px 32px rgba(0,0,0,0.12)",
				transition: { duration: 0.18 },
			}}
			className="relative rounded-3xl p-4 flex flex-col items-center gap-3 cursor-pointer"
			style={{
				backgroundColor: "#fff",
				boxShadow: isActive
					? `0 2px 12px rgba(0,0,0,0.15), inset 0 0 0 2px ${brand}`
					: "0 2px 12px rgba(0,0,0,0.06)",
			}}
		>
			{/* Active indicator badge */}
			{isActive && (
				<div
					style={{ backgroundColor: theme.colors.green + "20" }}
					className="absolute top-2 right-2 p-1 rounded-full flex items-center gap-1"
				>
					<span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
					<span className="text-[9px] font-semibold text-emerald-600">Active</span>
				</div>
			)}

			<Avatar user={{ username, profile_img }} size="md" brand={brand} />

			<div className="text-center w-full">
				<p
					className="text-sm font-semibold text-stone-800 truncate"
					style={{ fontFamily: "'Georgia', serif" }}
				>
					{username || user.username}
				</p>
				<p className="text-[10px] text-stone-400 mt-0.5 truncate">{getSubtitle(user)}</p>
			</div>

			<motion.button
				whileHover={{ scale: isActive ? 1 : 1.04 }}
				whileTap={{ scale: isActive ? 1 : 0.96 }}
				onClick={handleSetActive}
				disabled={loading || isActive}
				className="w-full py-2 rounded-full text-[12px] font-semibold text-white transition-all disabled:opacity-60"
				style={{
					backgroundColor: isActive ? "#d1d5db" : brand,
					boxShadow: isActive ? "none" : `0 4px 14px ${brand}44`,
					cursor: isActive ? "not-allowed" : "pointer",
					color: isActive ? "#6b7280" : "#fff",
				}}
			>
				{loading ? (
					<span className="flex items-center justify-center gap-1.5">
						<span className="w-3.5 h-3.5 rounded-full border-2 border-white/40 border-t-white animate-spin block" />
						Setting...
					</span>
				) : isActive ? (
					"Currently Active"
				) : (
					"Set Active"
				)}
			</motion.button>
		</motion.div>
	);
}

// ── Main Component ────────────────────────────────────────────────────────────
export default function Sharetomeinfo() {
	const { theme } = useTheme();
	const navigate = useNavigate();
	const brand = theme?.colors?.primaryBrand ?? "#C8A882";
	const ownerData = useSelector((state) => state.user_state.profileInfo);
	console.log("Owner Data from Redux:", ownerData);

	const [owner, setOwner] = useState(ownerData);
	const [activeId, setActiveId] = useState(ownerData?.user_id);
	const [sharedData, setSharedData] = useState(null);

	const handleSetActive = async (userId, locationId) => {
		const Result = await assignedFromHierarchy(userId, locationId);
		setActiveId(userId);
		console.log("Set Active Result:", Result);
	};

	useEffect(() => {
		let isMounted = true;

		const loadShared = async () => {
			const result = await getSharedToMe();
			if (isMounted) setSharedData(result);
		};

		loadShared();

		return () => {
			isMounted = false;
		};
	}, []);

	return (
		<div
			className="relative w-full h-full flex flex-col overflow-hidden"
			style={{ backgroundColor: theme?.colors?.background ?? "#f5f2ee" }}
		>
			<ScreenHeader
				title="Shared With Me"
				subtitle="Manage external access and shared building permissions."
				onBack={() => navigate(ROUTE_PATHS.HOME, { replace: true })}
			/>

			<div className="flex-1 min-h-0 overflow-y-auto px-4 pb-8 space-y-6 pt-2">
				{/* ── Owner Section ── */}
				<motion.section
					initial={{ opacity: 0 }}
					animate={{ opacity: 1 }}
					transition={{ duration: 0.3 }}
				>
					<p className="text-xs font-semibold text-stone-500 uppercase tracking-wide mb-3 px-1">
						Owner
					</p>
					{/* Placed inside same grid so card width matches user cards */}
					<div
						className="grid gap-3
						grid-cols-2
						sm:grid-cols-2
						md:grid-cols-3
						lg:grid-cols-4
						xl:grid-cols-5"
					>
						<OwnerCard
							user={owner}
							brand={brand}
							isActive={activeId === owner?.user_id}
							onSetActive={handleSetActive}
							theme={theme}
						/>
					</div>
				</motion.section>

				{/* ── Users Section ── */}
				<motion.section
					initial={{ opacity: 0 }}
					animate={{ opacity: 1 }}
					transition={{ duration: 0.3, delay: 0.1 }}
				>
					<p className="text-xs font-semibold text-stone-500 uppercase tracking-wide mb-3 px-1">
						Users
					</p>

					<div
						className="grid gap-3
						grid-cols-2
						sm:grid-cols-2
						md:grid-cols-3
						lg:grid-cols-4
						xl:grid-cols-5"
					>
						<AnimatePresence>
							{sharedData?.map((user, i) => {
								const userIsActive = activeId === user?.sharedBy?.user_id;
								return (
									<UserCard
										key={user?.sharedBy?.user_id}
										user={user}
										index={i}
										onSetActive={handleSetActive}
										brand={brand}
										isActive={userIsActive}
										theme={theme}
									/>
								);
							})}
						</AnimatePresence>
					</div>
				</motion.section>
			</div>
		</div>
	);
}
