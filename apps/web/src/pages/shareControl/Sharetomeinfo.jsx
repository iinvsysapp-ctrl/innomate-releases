// pages/ShareToMeInfo/Sharetomeinfo.jsx
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "@innomate/theme";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import ScreenHeader from "../../components/common/ScreenHeader";
import { ROUTE_PATHS } from "../../routes/routePaths";
import {
	getSharedToMe,
	getSubtitle,
	getInitials,
	setShareScreen,
	setAnalyticsCard,
	apiService,
	APP_CONFIG,
	ENERGY,
	elementProps,
	storage,
} from "@packages/shared";

// ─────────────────────────────────────────────────────────────────────────────
// Avatar (unchanged)
// ─────────────────────────────────────────────────────────────────────────────
function Avatar({ user, size = "md", brand }) {
	const imageUrl = user.profile_img
		? APP_CONFIG.BASEURL + `users/download-image?file_name=` + user.profile_img
		: null;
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
			{...elementProps("Sharetomeinfo_Container")}
			className={`${cls} rounded-full flex items-center justify-center font-semibold shrink-0 ring-2 ring-white`}
			style={{ backgroundColor: brand + "28", color: brand }}
		>
			{getInitials(user.username)}
		</div>
	);
}

// ─────────────────────────────────────────────────────────────────────────────
// OwnerCard
// onSetActive now receives the full owner-dispatch handler (no userId/locationId)
// ─────────────────────────────────────────────────────────────────────────────
function OwnerCard({ user, brand, isActive, onSetActive, theme }) {
	const [loading, setLoading] = useState(false);

	const handleSetActive = async () => {
		setLoading(true);
		await onSetActive(); // ← calls handleOwnerSetActive in parent
		setLoading(false);
	};

	return (
		<motion.div
			initial={{ opacity: 0, y: 16 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
			className="relative rounded-3xl p-4 flex flex-col items-center gap-3"
			style={{
				backgroundColor: theme.colors.card1,
				boxShadow: isActive
					? `0 2px 16px rgba(0,0,0,0.07), inset 0 0 0 2px ${brand}`
					: "0 2px 16px rgba(0,0,0,0.07)",
			}}
		>
			{isActive && (
				<div className="absolute top-3 right-3 flex items-center gap-1">
					<span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
					<span className="text-[10px] font-semibold text-emerald-600">Active</span>
				</div>
			)}

			<Avatar
				user={{ username: user?.username, profile_img: user?.profile_img }}
				size="lg"
				brand={brand}
			/>

			<div className="text-center w-full">
				<p className="text-sm font-semibold  truncate" style={{ color: theme.colors.textPrimary }}>
					{user?.username}
				</p>
				<p className="text-[10px] text-stone-400 mt-0.5 truncate">
					{getSubtitle(user?.shared_types)}
				</p>
			</div>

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

// ─────────────────────────────────────────────────────────────────────────────
// UserCard
// onSetActive now receives the full raw `data` object for dispatch
// ─────────────────────────────────────────────────────────────────────────────
function UserCard({ user, index, onSetActive, brand, isActive, theme }) {
	const { username, user_id, profile_img } = user?.sharedBy || {};
	const [loading, setLoading] = useState(false);

	const handleSetActive = async () => {
		setLoading(true);
		await onSetActive(user); // ← passes full `data` object up, mirrors mobile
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
				backgroundColor: theme.colors.card1,
				boxShadow: isActive
					? `0 2px 12px rgba(0,0,0,0.15), inset 0 0 0 2px ${brand}`
					: "0 2px 12px rgba(0,0,0,0.06)",
			}}
		>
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
				<p className="text-sm font-semibold  truncate" style={{ color: theme.colors.textPrimary }}>
					{username}
				</p>
				<p className="text-[10px] text-stone-400 mt-0.5 truncate">{getSubtitle(user)}</p>
			</div>

			<motion.button
				whileHover={{ scale: isActive ? 1 : 1.04 }}
				whileTap={{ scale: isActive ? 1 : 0.96 }}
				onClick={handleSetActive}
				disabled={loading || isActive}
				className="w-full py-2 rounded-full text-[12px] font-semibold transition-all disabled:opacity-60"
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

// ─────────────────────────────────────────────────────────────────────────────
// Main Component
// ─────────────────────────────────────────────────────────────────────────────
export default function Sharetomeinfo() {
	const { theme } = useTheme();
	const navigate = useNavigate();
	const dispatch = useDispatch();
	const brand = theme?.colors?.primaryBrand ?? "#C8A882";

	const ownerData = useSelector((state) => state.user_state.profileInfo);
	// ── FIX 5 & 6: derive active state from Redux, not local state ────────────
	const shareScreenInfo = useSelector((state) => state.user_state.shareScreen);

	// ── FIX 2: mirror mobile's userData state (user_name, image, user_id, type)
	const [userData, setUserData] = useState({
		user_name: ownerData?.username,
		image: ownerData?.profile_img,
		user_id: ownerData?._id,
		type: [],
	});

	const [sharedData, setSharedData] = useState(null);

	// ── FIX 1: mirror mobile's Promise.all — getSharedToMe + get-top-hierarchy
	useEffect(() => {
		let isMounted = true;

		const fetchData = async () => {
			try {
				const [sharedResponse, hierarchyResponse] = await Promise.all([
					getSharedToMe(),
					apiService({ method: "get", url: "users/get-top-hierarchy", data: "" }),
				]);

				if (!isMounted) return;

				// shared list
				if (Array.isArray(sharedResponse)) setSharedData(sharedResponse);
				else setSharedData([]);

				// ── FIX 2 (cont.): populate userData.type from hierarchy, same as mobile
				if (hierarchyResponse?.status === 200) {
					const topHierarchy = hierarchyResponse?.data?.topHierarchy || [];
					setUserData((prev) => ({
						...prev,
						type: {
							type: topHierarchy[0]?.type || "",
							count: topHierarchy?.length || 0,
						},
					}));
				}
			} catch (_) {}
		};

		fetchData();
		return () => {
			isMounted = false;
		};
	}, []);

	// ── FIX 3: owner press — mirrors mobile's main-user TouchableOpacity onPress
	const handleOwnerSetActive = async () => {
		const payload = { ...userData, isSharedScreen: false };
		dispatch(setShareScreen(payload));
		await storage.setItem("SCREEN_SHARED", payload);
		localStorage.setItem("SCREEN_SHARED", JSON.stringify(payload)); // web equiv of AsyncStorage
		navigate(ROUTE_PATHS.HOME, { replace: true });
	};

	// ── FIX 4: shared-user press — mirrors mobile's list-item TouchableOpacity onPress
	const handleUserSetActive = async (data) => {
		const payload = { ...data, user_id: data?.sharedBy?.user_id, isSharedScreen: true };
		dispatch(setShareScreen(payload));
		dispatch(
			setAnalyticsCard({
				// ← mirrors mobile's analytics reset
				cardData: ENERGY,
				prevCardState: "",
				energyTargetTime: 0,
				durationTargetTime: 0,
				device_id: null,
				switchId: null,
			}),
		);
		await storage.setItem("SCREEN_SHARED", payload);
		localStorage.setItem("SCREEN_SHARED", JSON.stringify(payload));
		navigate(ROUTE_PATHS.HOME, { replace: true });
	};

	// ── FIX 5: owner isActive — mirrors mobile's isSelected logic exactly
	// Object.entries(shareScreenInfo).length === 0 || shareScreenInfo?.user_id == userData.user_id
	const ownerIsActive =
		Object.entries(shareScreenInfo || {}).length === 0 ||
		shareScreenInfo?.user_id == userData.user_id;

	// ── FIX 6: per-user isActive — mirrors mobile's shareScreenInfo?.user_id == sharedBy.user_id
	const isUserActive = (user) => shareScreenInfo?.user_id == user?.sharedBy?.user_id;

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
				{/* ── Owner Section ────────────────────────────────────────── */}
				<motion.section
					initial={{ opacity: 0 }}
					animate={{ opacity: 1 }}
					transition={{ duration: 0.3 }}
				>
					<p
						style={{ color: theme.colors.textPrimary }}
						className="text-xs font-semibold text-stone-500 uppercase tracking-wide mb-3 px-1"
					>
						Owner
					</p>
					<div className="grid gap-3 grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
						<OwnerCard
							user={ownerData}
							brand={brand}
							isActive={ownerIsActive} // ← FIX 5
							onSetActive={handleOwnerSetActive} // ← FIX 3
							theme={theme}
						/>
					</div>
				</motion.section>

				{/* ── Users Section ────────────────────────────────────────── */}
				<motion.section
					initial={{ opacity: 0 }}
					animate={{ opacity: 1 }}
					transition={{ duration: 0.3, delay: 0.1 }}
				>
					<p
						style={{ color: theme.colors.textPrimary }}
						className="text-xs font-semibold uppercase tracking-wide mb-3 px-1"
					>
						Users
					</p>

					<div className="grid gap-3 grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
						<AnimatePresence>
							{sharedData?.map((user, i) => (
								<UserCard
									key={user?.sharedBy?.user_id}
									user={user}
									index={i}
									onSetActive={handleUserSetActive} // ← FIX 4
									brand={brand}
									isActive={isUserActive(user)} // ← FIX 6
									theme={theme}
								/>
							))}
						</AnimatePresence>
					</div>
				</motion.section>
			</div>
		</div>
	);
}
