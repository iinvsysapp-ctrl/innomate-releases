import { NavLink, useNavigate } from "react-router-dom";
import { navItems } from "../../config/sideBarConfig";
import { ROUTE_PATHS } from "../../routes/routePaths";
import { apiService, storage, elementProps } from "@packages/shared";
import { AUTH_SUB_URL } from "@repo/auth";
import { useTheme } from "@innomate/theme";
// import ConfirmationModal from "../common/ConformationModel";
import { useState } from "react";
// import { createPortal } from "react-dom";
import logo from "../../assets/logo.png";
import darkLogo from "../../assets/logo-dark.png";
import InnomateLogo from "../common/InnomateLogo";
// import LogoutIcon from "../../config/svg/LogoutIcon";
import CollapseIcon from "../../config/svg/CollapseIcon";
// import logo from "../../assets/logo.png";

const Sidebar = ({ collapsed, onCollapse, isOpen, onClose }) => {
	const navigate = useNavigate();
	const { theme } = useTheme();
	// const [showLogoutConfirmation, setShowLogoutConfirmation] = useState(false);

	// const handleLogout = async () => {
	// 	const sessionId = await storage.getItem("session_id");
	// 	var payload = {
	// 		url: AUTH_SUB_URL.LOGOUT_SESSION(sessionId),
	// 		method: "get",
	// 	};
	// 	const response = await apiService(payload);
	// 	if (response?.status >= 200 && response?.status < 300) {
	// 		await storage.multiRemove(["userToken", "session_id", "user_id", "socket_id", "app"]);

	// 		navigate(ROUTE_PATHS.LOGIN);
	// 		window.location.reload();
	// 		// Remove the token key used by RouterStack (`user_token`)
	// 	}
	// };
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
				{/* Logo + Collapse */}
				{collapsed ? (
					<div className="flex items-center justify-center px-4 py-5">
						<button
							{...elementProps("Sidebar_Collapse_Button")}
							onClick={onCollapse}
							className="flex items-center justify-center rounded-xl px-3 py-2.5 cursor-pointer hover:bg-[#C9A35F14]"
						>
							<CollapseIcon collapsed={collapsed} color={theme.colors.textSecondary} />
						</button>
					</div>
				) : (
					// ── EXPANDED: logo left, collapse icon right ──
					<div className="relative flex items-center justify-between px-4 py-5">
						<img
							src={theme.mode === "dark" ? darkLogo : logo}
							alt="Innomate Logo"
							className={`${collapsed ? "w-10 h-10" : "w-36 h-auto"} object-contain`}
						/>
						<div className="flex-1 flex justify-end">
							<button
								{...elementProps("Sidebar_Collapse_Button")}
								onClick={onCollapse}
								className="
						absolute right-2 top-[52%] -translate-y-1/2
							flex items-center justify-center
							w-8 h-8 rounded-lg
							cursor-pointer
							hover:bg-[#C9A35F14]
							transition-colors duration-200
						"
							>
								<CollapseIcon collapsed={collapsed} color={theme.colors.textSecondary} />
							</button>
						</div>
					</div>
				)}

				{/* Nav */}
				<nav className="flex-1 px-2 py-4 flex flex-col gap-1">
					{navItems.map((item) => {
						const Icon = item.icon;

						return (
							<NavLink
								key={item.label}
								to={item.path}
								onClick={() => onClose?.()}
								className={({ isActive }) =>
									`
                                group relative
                                flex items-center
                                text-sm font-medium transition-all
                                mb-1
                                ${
																																	collapsed
																																		? `w-10 h-10 rounded-full mx-auto justify-center
                                    ${isActive ? "bg-[rgb(201,163,95,1)]" : "hover:bg-[#C9A35F14]"}`
																																		: `gap-3 px-3 py-2.5 rounded-[36px] justify-start
                                    ${isActive ? "bg-[rgb(201,163,95,1)]" : "hover:bg-[#C9A35F14]"}`
																																}
                                `
								}
							>
								{({ isActive }) => (
									<>
										<div
											className="flex items-center justify-center"
											style={{
												color: isActive ? theme.colors.textButton : theme.colors.textSecondary,
												filter: isActive ? "brightness(0) invert(1)" : "none",
											}}
										>
											{item.icon}
										</div>

										{!collapsed && (
											<span
												style={{
													color: isActive ? theme.colors.textButton : theme.colors.textSecondary,
												}}
											>
												{item.label}
											</span>
										)}

										{collapsed && (
											<div
												className="
                                                absolute left-14
                                                px-3 py-1.5
                                                rounded-[36px]
                                                text-xs
                                                whitespace-nowrap
                                                opacity-0
                                                group-hover:opacity-100
                                                transition-all duration-200
                                                pointer-events-none
                                                z-50
                                                shadow-lg
                                            "
												style={{
													background: theme.colors.card1,
													color: theme.colors.textPrimary,
												}}
											>
												{item.label}
											</div>
										)}
									</>
								)}
							</NavLink>
						);
					})}
				</nav>

				{/* Logout */}
				{/* <div className="px-2 pb-4">
    <button
        {...elementProps("Sidebar_Button1")}
        onClick={() => setShowLogoutConfirmation(true)}
        style={{
            borderRadius: "36px",
            backgroundColor: theme.colors.primaryBrand,
            width: "100%",
        }}
        className={`
            group relative
            flex items-center
            ${collapsed ? "justify-center" : "gap-3"}
            px-3 py-2.5 text-sm font-medium transition-all
            cursor-pointer
        `}
    >
        <div
            className="flex items-center justify-center"
        >
            <LogoutIcon />
        </div>

        {!collapsed && (
            <span style={{ color: theme.colors.textButton }}>Logout</span>
        )}
    </button>
</div> */}
			</aside>

			{/* {createPortal(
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
        )} */}
		</>
	);
};

export default Sidebar;
