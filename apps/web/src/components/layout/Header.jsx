import { useLocation, useNavigate } from "react-router-dom";
import { ROUTE_PATHS } from "../../routes/routePaths";
import { useSelector } from "react-redux";
import {
	apiService,
	APP_CONFIG,
	appEventEmitter,
	getNotificationCountAPI,
	useTheme,
	elementProps,
	leaveRoom,
} from "@packages/shared";
import { useEffect, useState, useRef } from "react";
import NotificationSidebar from "../common/notification/NotificationSidebar";
import { Bell } from "lucide-react";
import { FiMoon, FiSun } from "react-icons/fi";
import ProfileDropdown from "./ProfileDropdown";

const Header = ({ onMenuClick }) => {
	const location = useLocation();
	const navigate = useNavigate();
	const [count, setCount] = useState(0);
	const [open, setOpen] = useState(false);
	const [notificationCount, setNotificationCount] = useState(0);
	const ProfileInfo = useSelector((state) => state?.user_state?.profileInfo);
	const userState = useSelector((state) => state.user_state);
	const [profileOpen, setProfileOpen] = useState(false);
	const profileButtonRef = useRef(null);
	const profileImgUrl =
		APP_CONFIG.BASEURL + `users/download-image?file_name=` + ProfileInfo?.profile_img;
	const initials =
		ProfileInfo?.initials || ProfileInfo?.username?.charAt(0)?.toUpperCase() || "U";

	const { theme, mode, setMode } = useTheme();
	const isDarkMode = mode === "dark";
	const handleThemeToggle = () => {
		const nextMode = isDarkMode ? "light" : "dark";
		setMode(nextMode);
	};

	const getPageTitle = () => {
		const path = location.pathname;
		const titles = {
			"/home": "Home",
			"/dashboard": "Dashboard",
			"/devices": "Devices",
			"/switches": "Switches",
			"/smart-panel": "Smart Panel",
			"/statistics": "Statistics",
			"/analytics": "Analytics",
			"/schedules": "Schedules",
			"/hierarchy": "Hierarchy",
			"/settings": "Settings",
			"/profile": "Profile",
			"/help": "Help & Support",
			"/share-control": "Share Control",
		};
		return titles[path] || "Innomate";
	};

	const unlinkedDeviceCount = async () => {
		if (!userState?.shareScreen?.role) {
			const payload = {
				method: "get",
				url: "v3/devices/unlinked-devices/count",
				data: "",
			};
			const response = await apiService(payload);

			if (response?.status >= 200 && response?.status <= 299) {
				console.error(response?.data?.data?.count);
				setCount(response?.data?.data?.count || 0);
			}
		}
	};
	const fetchNotificationCount = async () => {
		try {
			const count = await getNotificationCountAPI();
			setNotificationCount(count); // Fetch first page to get total count
		} catch (error) {
			setNotificationCount(0);
		}
	};

	useEffect(() => {
		unlinkedDeviceCount();
		fetchNotificationCount();
	}, []);

	useEffect(() => {
		const handleNotificationCountUpdate = () => {
			fetchNotificationCount();
		};

		appEventEmitter.on("notification_count_update", handleNotificationCountUpdate);

		return () => {
			appEventEmitter.off("notification_count_update", handleNotificationCountUpdate);
		};
	}, []);

	const closeNotificationSidebar = () => {
		fetchNotificationCount(); // Refresh count when sidebar is closed
		setOpen(false);
	};

	return (
		<header
			className="flex z-50 items-center justify-between px-6 py-3 shrink-0"
			style={{
				background: theme.colors.card1,
				borderBottom: `1px solid ${theme.colors.divider1}`,
				height: 60,
			}}
		>
			{/* LEFT SECTION */}
			<div {...elementProps("Header_Container")} className="flex items-center gap-4">
				<button
					{...elementProps("Header_MenuClick_Button")}
					onClick={onMenuClick}
					className="lg:hidden p-2 rounded-xl cursor-pointer"
					style={{ background: "#f7f3ec" }}
				>
					☰
				</button>
			</div>

			{/* RIGHT SECTION */}
			<div className="flex items-center gap-4">
				{/* NOTIFICATION BELL */}
				<div className="relative group">
					<div
						className="w-9 h-9 rounded-full flex items-center justify-center font-semibold relative cursor-pointer transition-all duration-200 hover:brightness-75"
						style={{
							backgroundColor: theme.colors.avatarInactive,
							color: theme.colors.textSecondary,
						}}
					>
						<button
							{...elementProps("Header_Button2")}
							onClick={() => {
								setOpen(true);
							}}
							className="cursor-pointer"
						>
							<Bell size={20} />
						</button>
						{notificationCount > 0 && (
							<div
								style={{
									backgroundColor: theme.colors.primaryBrand,
									color: theme.colors.textButton,
									fontSize: 8,
								}}
								className="font-bold absolute flex justify-center items-center top-0 right-0 text-center h-4 w-4 rounded-2xl"
							>
								{notificationCount}
							</div>
						)}
					</div>
				</div>

				{/* NOTIFICATION SIDEBAR */}
				<NotificationSidebar isOpen={open} onClose={closeNotificationSidebar} />

				{/* THEME TOGGLE */}
				<div className="relative group">
					<button
						{...elementProps("Header_ThemeToggle_Button")}
						type="button"
						onClick={handleThemeToggle}
						className="w-9 h-9 rounded-full flex items-center justify-center font-semibold cursor-pointer transition-all duration-200 hover:brightness-75"
						style={{
							backgroundColor: theme.colors.avatarInactive,
							color: theme.colors.textSecondary,
						}}
					>
						{isDarkMode ? <FiMoon size={20} /> : <FiSun size={20} />}
					</button>
				</div>

				{/* MANAGE DEVICE */}
				{!userState?.shareScreen?.role && (
					<div className="relative group">
						<button
							{...elementProps("Header_Button4")}
							onClick={() => {
								navigate(ROUTE_PATHS.LINK_DEVICE);
								leaveRoom();
							}}
							className="cursor-pointer flex items-center justify-center transition-all duration-200 hover:brightness-75"
						>
							<svg
								width="36"
								height="36"
								viewBox="0 0 36 36"
								fill="none"
								xmlns="http://www.w3.org/2000/svg"
							>
								<circle cx="18" cy="18" r="18" fill={theme.colors.avatarInactive} />
								<g clipPath="url(#clip0_93_6773)">
									<path
										d="M22.845 18.1771L24.0633 16.9658H24.0491C24.7012 16.2901 25.0586 15.3832 25.0426 14.4443C25.0267 13.5054 24.6388 12.6111 23.9641 11.9579C23.3032 11.3206 22.4208 10.9644 21.5027 10.9644C20.5845 10.9644 19.7021 11.3206 19.0412 11.9579L17.8229 13.1692"
										stroke={theme.colors.textSecondary}
										strokeWidth="1.7"
										strokeLinecap="round"
										strokeLinejoin="round"
									/>
									<path
										d="M13.162 17.8229L11.9508 19.0342C11.2987 19.7099 10.9414 20.6168 10.9573 21.5557C10.9732 22.4946 11.3611 23.3889 12.0358 24.0421C12.6967 24.6794 13.5791 25.0356 14.4972 25.0356C15.4154 25.0356 16.2978 24.6794 16.9587 24.0421L18.17 22.8308"
										stroke={theme.colors.textSecondary}
										strokeWidth="1.7"
										strokeLinecap="round"
										strokeLinejoin="round"
									/>
									<path
										d="M15.1666 10.9167V13.0417"
										stroke={theme.colors.textSecondary}
										strokeWidth="1.7"
										strokeLinecap="round"
										strokeLinejoin="round"
									/>
									<path
										d="M10.9166 15.1667H13.0416"
										stroke={theme.colors.textSecondary}
										strokeWidth="1.7"
										strokeLinecap="round"
										strokeLinejoin="round"
									/>
									<path
										d="M20.8334 22.9583V25.0833"
										stroke={theme.colors.textSecondary}
										strokeWidth="1.7"
										strokeLinecap="round"
										strokeLinejoin="round"
									/>
									<path
										d="M22.9584 20.8333H25.0834"
										stroke={theme.colors.textSecondary}
										strokeWidth="1.7"
										strokeLinecap="round"
										strokeLinejoin="round"
									/>
								</g>
								{count > 0 && (
									<>
										<circle cx="28" cy="9" r="8" fill={theme.colors.primaryBrand} />
										<text
											x="28"
											y="12"
											textAnchor="middle"
											fontSize={count > 9 ? 7 : 9}
											fontWeight="700"
											fill="white"
											fontFamily="sans-serif"
										>
											{count > 99 ? "99+" : count}
										</text>
									</>
								)}
								<defs>
									<clipPath id="clip0_93_6773">
										<rect width="17" height="17" fill="white" transform="translate(9.5 9.5)" />
									</clipPath>
								</defs>
							</svg>
						</button>
					</div>
				)}

				{/* USER PROFILE */}
				<div className="relative group">
					<button
						{...elementProps("Header_Button5")}
						ref={profileButtonRef}
						onClick={() => {
							setProfileOpen((prev) => !prev);
						}}
						className="cursor-pointer flex items-center justify-center transition-all duration-200 hover:brightness-75"
					>
						<div
							className="w-9 h-9 rounded-full flex items-center justify-center font-semibold"
							style={{ backgroundColor: theme.colors.primaryBrand, color: theme.colors.textButton }}
						>
							{ProfileInfo?.profile_img && (
								<img
									src={profileImgUrl}
									alt="Profile"
									className="w-full h-full object-cover rounded-lg"
								/>
							)}
							{!ProfileInfo?.profile_img && <span>{initials}</span>}
						</div>
					</button>
					<ProfileDropdown
						isOpen={profileOpen}
						onClose={() => setProfileOpen(false)}
						profileInfo={ProfileInfo}
						triggerRef={profileButtonRef}
					/>
				</div>
			</div>
		</header>
	);
};

export default Header;
