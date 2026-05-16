import { NavLink, useNavigate } from "react-router-dom";
import { navItems } from "../../config/sideBarConfig";
import { ROUTE_PATHS } from "../../routes/routePaths";
import { apiService, storage, elementProps } from "@packages/shared";
import { AUTH_SUB_URL } from "@repo/auth";
import { useTheme } from "@innomate/theme";
import ConfirmationModal from "../common/ConformationModel";
import { useState } from "react";
import { createPortal } from "react-dom";
import logo from "../../assets/logo.png";
import InnomateLogo from "../common/InnomateLogo";
import { LogOutIcon } from "lucide-react";
import { RiHomeWifiLine } from "react-icons/ri";

const Sidebar = ({ collapsed, onCollapse, isOpen, onClose }) => {
	const navigate = useNavigate();
	const { theme } = useTheme();
	const [showLogoutConfirmation, setShowLogoutConfirmation] = useState(false);

	const handleLogout = async () => {
		const sessionId = await storage.getItem("session_id");
		var payload = {
			url: AUTH_SUB_URL.LOGOUT_SESSION(sessionId),
			method: "get",
		};
		const response = await apiService(payload);
		if (response?.status >= 200 && response?.status < 300) {
			await storage.multiRemove(["userToken", "session_id", "user_id", "socket_id", "app"]);

			navigate(ROUTE_PATHS.LOGIN);
			window.location.reload();
			// Remove the token key used by RouterStack (`user_token`)
		}
	};
	return (
		<>
			{/* Mobile overlay */}
			{isOpen && <div className="fixed inset-0 bg-black/20 z-40 lg:hidden" onClick={onClose} />}

			<aside
				className={`
    flex flex-col shrink-0
    fixed top-0 left-0 h-full z-50
    lg:static lg:h-screen
    transform transition-all duration-300 ease-in-out
    ${collapsed ? "w-18" : "w-52.5"}
    ${isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
  `}
				style={{
					background: theme.colors.secondary,
					borderRight: `1px solid ${theme.colors.divider1}`,
				}}
			>
				{/* Logo */}
				<div className="flex items-center gap-3 px-4 py-5 ">
					<div>
						{collapsed ? (
							<RiHomeWifiLine style={{ width: 40, height: 40, color: theme.colors.primaryBrand }} />
						) : (
							<InnomateLogo theme={theme} />
						)}
					</div>
				</div>

				{/* Nav */}
				<nav className="flex-1 px-2 py-4 flex flex-col gap-1">
					{navItems.map((item) => {
						const MenuIcon = item.icon;

						return (
							<NavLink
								key={item.label}
								to={item.path}
								onClick={() => onClose?.()}
								className={({ isActive }) =>
									`flex items-center ${collapsed ? "justify-center" : "justify-start"} gap-3 ${collapsed ? "rounded-full" : "rounded-xl"} px-3 py-2.5 text-sm font-medium ${isActive ? "bg-[rgb(201,163,95)]" : "hover:bg-[#f8f5ed]"}`
								}
							>
								{({ isActive }) => (
									<>
										<MenuIcon color={isActive ? theme.colors.textButton : theme.colors.textSecondary} />

										{!collapsed && (
											<span
												style={{
													color: isActive ? theme.colors.textButton : theme.colors.textSecondary,
												}}
											>
												{item.label}
											</span>
										)}
									</>
								)}
							</NavLink>
						);
					})}
				</nav>

				<button
					onClick={() => setShowLogoutConfirmation(true)}
					style={{
						width: "90%",
						marginBottom: "20px",
						backgroundColor: theme.colors.primaryBrand,
						color: "#F4F2F0",
						display: "flex",
						alignSelf: "center",
						justifyContent: collapsed ? "center" : "start",
						alignItems: "center",
					}}
					className={` ${collapsed ? "rounded-full" : "rounded-xl"} cursor-pointer  px-2 py-2`}
				>
					<LogOutIcon size={16} />
					<span>
						{!collapsed && (
							<span style={{ marginLeft: 6, fontSize: 14, fontWeight: 500 }}>Logout</span>
						)}
					</span>
				</button>

				{/* Collapse */}
				<button
					onClick={onCollapse}
					className="flex items-center gap-2 px-2 py-4 text-sm border-t border-[#ede8df]"
					style={{ color: "#9e8f6e" }}
				>
					{/* <CollapseIcon /> */}
					<span>Collapse</span>
				</button>
			</aside>
			{createPortal(
				<ConfirmationModal
					visible={showLogoutConfirmation}
					title="Confirm Logout"
					message="Are you sure you want to logout?"
					onConfirm={() => {
						setShowLogoutConfirmation(false);
						handleLogout();
					}}
					onCancel={() => setShowLogoutConfirmation(false)}
					button1="Yes, Logout"
					button2="Cancel"
					theme={theme}
				/>,
				document.body,
			)}
		</>
	);
};

export default Sidebar;
