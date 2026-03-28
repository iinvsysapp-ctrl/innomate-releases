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
} from "@packages/shared";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ROUTE_PATHS } from "../../routes/routePaths";
import { useDispatch } from "react-redux";

const UsersSection = () => {
	const [User, setUsers] = useState([]);
	const navigate = useNavigate();
	const dispatch = useDispatch();
	const { theme } = useTheme();
	useEffect(() => {
		// Fetch shared count from API or state management
		const fetchSharedCount = async () => {
			// Replace with actual API call
			const count = await getSharedByMeCount(); // Example function to fetch count
			setUsers(count);
		};
		const fetchUserinfo = async () => {
			// Replace with actual API call
			const data = await getUserInfo(); // Example function to fetch user info
			dispatch(setProfileInfo(data));
		};
		fetchSharedCount();
		fetchUserinfo();
	}, []);

	return (
		<div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
			{/* Users Card */}
			<div className="rounded-2xl px-5 py-4" style={{ backgroundColor: theme.colors.card1 }}>
				<div className="flex items-start justify-between mb-1">
					<span
						className="font-bold mb-4"
						style={{ fontSize: FONT.LARGE, color: theme.colors.textPrimary }}
					>
						Users
					</span>
					<button
						className="font-bold hover:opacity-80 transition-opacity"
						style={{ color: theme.colors.primaryBrand, fontSize: FONT.BASE }}
						onClick={() => {
							// Navigate to user management page
							navigate(ROUTE_PATHS.SHARE_CONTROL);
						}}
					>
						Tap to manage
					</button>
				</div>
				<div className="flex items-center gap-2">
					<div className="flex -space-x-2">
						{User.map((a, i) => {
							const hasImage = Boolean(a?.profile_img);
							const ImageUrl =
								APP_CONFIG.BASEURL + `users/download-image?file_name=` + a?.profile_img;
							const fallbackLetter = (a?.username ?? "?").trim()?.[0]?.toUpperCase() ?? "?";
							return (
								<div
									key={i}
									className="w-10 h-10 rounded-full overflow-hidden border-2 border-white flex items-center justify-center bg-slate-300 text-white text-[11px] font-bold"
								>
									{hasImage ? (
										<img
											src={ImageUrl}
											alt={a?.username ?? "User"}
											className="w-full h-full object-cover"
										/>
									) : (
										<span>{fallbackLetter}</span>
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

			{/* Hierarchy Card */}
			<div
				className="rounded-2xl p-4 pr-6 sm:pr-10 flex items-center gap-3 cursor-pointer hover:shadow-sm transition-shadow"
				style={{ backgroundColor: theme.colors.card1 }}
			>
				<div className="w-16 h-16 overflow-hidden flex-shrink-0">
					<img
						src={IMAGES.Dashboard.profile}
						alt="profile"
						className="w-16 h-16 object-cover rounded-md"
					/>
				</div>
				<div className="flex-1 min-w-0">
					<p
						className="font-bold truncate"
						style={{ fontSize: FONT.LARGE, color: theme.colors.textPrimary }}
					></p>
					<p
						className="mt-0.5 leading-tight"
						style={{ fontSize: FONT.SMALL, color: theme.colors.textSecondary }}
					>
						Device shared by this User to this Account
					</p>
				</div>
				<div onClick={() => navigate(ROUTE_PATHS.SHARE_TO_ME_INFO)} className="">
					<ArrowIcon direction="right" color={theme.colors.textSecondary} height={12} />
				</div>
			</div>
		</div>
	);
};

export default UsersSection;
