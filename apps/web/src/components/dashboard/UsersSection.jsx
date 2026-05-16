// components/dashboard/UsersSection/UsersSection.jsx
import { useTheme } from "@innomate/theme";
import { FONT } from "../../config/fontConfig";
import {
	APP_CONFIG,
	ArrowIcon,
	getSharedByMeCount,
	getSharedToMe,
	getUserInfo,
	IMAGES,
	setProfileInfo,
	useMinLoader,
	elementProps,
} from "@packages/shared";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { ROUTE_PATHS } from "../../routes/routePaths";
import { motion } from "framer-motion";

const UsersSection = () => {
	const [User, setUsers] = useState([]);
	const [data, setData] = useState([]);
	const { loading: loader, startLoading, stopLoading } = useMinLoader(300);

	const navigate = useNavigate();
	const dispatch = useDispatch();
	const { theme } = useTheme();

	// ── same redux selectors as EnableScreenSharing ──────────────────────────
	const shareScreenInfo = useSelector((state) => state.user_state.shareScreen);
	const profileInfo = useSelector((state) => state.user_state.profileInfo);
	const isSharedScreen = shareScreenInfo?.isSharedScreen;

	const image = isSharedScreen
		? shareScreenInfo?.sharedBy?.profile_img
		: profileInfo?.profile_img;

	const name = isSharedScreen ? shareScreenInfo?.sharedBy?.username : profileInfo?.name;

	const imageUrl = image
		? APP_CONFIG.BASEURL + `users/download-image?file_name=` + image
		: null;

	// ── fetch usersShared (web equivalent of the `usersShared` prop) ─────────
	useEffect(() => {
		let isMounted = true;
		const fetchSharedToMe = async () => {
			if (isMounted) startLoading();
			try {
				const result = await getSharedToMe();
				if (isMounted) setData(result ?? []);
			} finally {
				if (isMounted) await stopLoading();
			}
		};
		fetchSharedToMe();
		return () => {
			isMounted = false;
		};
	}, []);

	// ── fetch users shared BY me + profile info ──────────────────────────────
	useEffect(() => {
		const fetchSharedCount = async () => {
			const count = await getSharedByMeCount();
			setUsers(count);
		};
		const fetchUserinfo = async () => {
			const info = await getUserInfo();
			dispatch(setProfileInfo(info));
		};
		fetchSharedCount();
		fetchUserinfo();
	}, []);

	// ── derived display values (mirrors EnableScreenSharing render logic) ────
	const hierarchyTitle =
		data?.length > 0
			? isSharedScreen
				? `${name}'s Hierarchy List`
				: "My Hierarchy List"
			: "No rooms shared yet";

	const hierarchySubtitle = isSharedScreen
		? "Devices shared by the user to this account"
		: data?.length > 0
			? "For my space"
			: "No one shared rooms with this account";

	return (
		<div
			{...elementProps("UsersSection_Container")}
			className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5"
		>
			{/* ── Users Card ──────────────────────────────────────────────────── */}
			<div className="rounded-2xl px-5 py-4" style={{ backgroundColor: theme.colors.card1 }}>
				<div className="flex items-start justify-between mb-1">
					<span
						className="font-bold mb-4"
						style={{ fontSize: FONT.LARGE, color: theme.colors.textPrimary }}
					>
						Users
					</span>
					<button
						{...elementProps("UsersSection_Button")}
						className="font-bold hover:opacity-80 transition-opacity"
						style={{ color: theme.colors.primaryBrand, fontSize: FONT.BASE }}
						onClick={() => navigate(ROUTE_PATHS.SHARE_CONTROL)}
					>
						Tap to manage
					</button>
				</div>

				<div className="flex items-center gap-2">
					<div className="flex -space-x-2">
						{User.map((a, i) => {
							const hasImage = Boolean(a?.profile_img);
							const userImgUrl =
								APP_CONFIG.BASEURL + `users/download-image?file_name=` + a?.profile_img;
							const fallback = (a?.username ?? "?").trim()?.[0]?.toUpperCase() ?? "?";
							return (
								<div
									key={i}
									className="w-10 h-10 rounded-full overflow-hidden border-2 border-white flex items-center justify-center bg-slate-300 text-white text-[11px] font-bold"
								>
									{hasImage ? (
										<img
											src={userImgUrl}
											alt={a?.username ?? "User"}
											className="w-full h-full object-cover"
										/>
									) : (
										<span>{fallback}</span>
									)}
								</div>
							);
						})}
					</div>

					<span className="ml-1">
						<span
							className="font-semibold"
							style={{ fontSize: FONT.SUBTITLE, color: theme.colors.green }}
						>
							{User.length}
						</span>
						<span
							className="font-bold ml-1"
							style={{ fontSize: FONT.BASE, color: theme.colors.textPrimary }}
						>
							Users
						</span>
					</span>
				</div>
			</div>

			{/* ── Hierarchy Card ───────────────────────────────────────────────── */}
			<motion.div
				initial={{ opacity: 0, y: 16 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.35, ease: "easeOut" }}
				// whileHover={{ scale: 1.02, boxShadow: "0 6px 24px rgba(0,0,0,0.10)" }}
				whileTap={{ scale: 0.97 }}
				className="rounded-2xl p-4 pr-6 sm:pr-10 flex items-center gap-3 cursor-pointer"
				style={{ backgroundColor: theme.colors.card1 }}
				onClick={() => navigate(ROUTE_PATHS.SHARE_TO_ME_INFO)}
			>
				{loader ? (
					<div className="flex items-center gap-3 w-full animate-pulse">
						<div className="w-16 h-16 rounded-xl bg-slate-200 flex-shrink-0" />
						<div className="flex-1 min-w-0">
							<div className="h-4 w-2/3 rounded bg-slate-200" />
							<div className="mt-2 h-3 w-1/2 rounded bg-slate-200" />
						</div>
						<div className="w-4 h-4 rounded bg-slate-200 flex-shrink-0" />
					</div>
				) : (
					<>
						{/* Profile image — mirrors EnableScreenSharing image logic */}
						<div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 bg-[#D9D9D9] flex items-center justify-center">
							{imageUrl ? (
								<img src={imageUrl} alt={name ?? "Profile"} className="w-full h-full object-cover" />
							) : (
								<div className="">
									<h1 className="text-2xl font-bold">{name?.charAt(0)?.toUpperCase() ?? "U"}</h1>
								</div>
							)}
						</div>

						{/* Text — mirrors EnableScreenSharing title/subtitle logic */}
						<div className="flex-1 min-w-0">
							<p
								className="font-bold truncate"
								style={{ fontSize: FONT.LARGE, color: theme.colors.textPrimary }}
							>
								{hierarchyTitle}
							</p>
							<p
								className="mt-0.5 leading-tight"
								style={{ fontSize: FONT.SMALL, color: theme.colors.textSecondary }}
							>
								{hierarchySubtitle}
							</p>
						</div>

						{/* Arrow */}
						<motion.div
							animate={{ x: [0, 3, 0] }}
							transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
							className="flex-shrink-0"
						>
							<ArrowIcon direction="right" color={theme.colors.textSecondary} height={12} />
						</motion.div>
					</>
				)}
			</motion.div>
		</div>
	);
};

export default UsersSection;
