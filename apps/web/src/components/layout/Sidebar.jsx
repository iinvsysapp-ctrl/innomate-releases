// /**
//  * Sidebar Component
//  * Navigation sidebar for authenticated users
//  */

// import { NavLink, useNavigate } from "react-router-dom";
// import { ROUTE_PATHS } from "../../routes/routePaths";
// import "./Sidebar.css";

// const Sidebar = () => {
// 	const navigate = useNavigate();

// 	const handleLogout = () => {
// 		localStorage.removeItem("user_token");
// 		localStorage.removeItem("user_id");
// 		navigate(ROUTE_PATHS.LOGIN);
// 		window.location.reload();
// 	};

// 	const menuItems = [
// 		{ path: ROUTE_PATHS.HOME, label: "Home", icon: "🏠" },
// 		{ path: ROUTE_PATHS.DASHBOARD, label: "Dashboard", icon: "📊" },
// 		{ path: ROUTE_PATHS.DEVICES, label: "Devices", icon: "📱" },
// 		{ path: ROUTE_PATHS.SWITCHES, label: "Switches", icon: "💡" },
// 		{ path: ROUTE_PATHS.SMART_PANEL, label: "Smart Panel", icon: "🎛️" },
// 		{ path: ROUTE_PATHS.STATISTICS, label: "Statistics", icon: "📈" },
// 		{ path: ROUTE_PATHS.ANALYTICS, label: "Analytics", icon: "📉" },
// 		{ path: ROUTE_PATHS.SCHEDULES, label: "Schedules", icon: "⏰" },
// 		{ path: ROUTE_PATHS.HIERARCHY, label: "Hierarchy", icon: "🏢" },
// 		{ path: ROUTE_PATHS.SETTINGS, label: "Settings", icon: "⚙️" },
// 		{ path: ROUTE_PATHS.PROFILE, label: "Profile", icon: "👤" },
// 		{ path: ROUTE_PATHS.HELP, label: "Help", icon: "❓" },
// 	];

// 	return (
// 		<aside className="sidebar">
// 			<div className="sidebar-header">
// 				<h2 className="sidebar-logo">Innomate</h2>
// 			</div>

// 			<nav className="sidebar-nav">
// 				<ul className="nav-list">
// 					{menuItems.map((item) => (
// 						<li key={item.path} className="nav-item">
// 							<NavLink
// 								to={item.path}
// 								className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
// 							>
// 								<span className="nav-icon">{item.icon}</span>
// 								<span className="nav-label">{item.label}</span>
// 							</NavLink>
// 						</li>
// 					))}
// 				</ul>
// 			</nav>

// 			<div className="sidebar-footer">
// 				<button className="logout-btn" onClick={handleLogout}>
// 					<span className="nav-icon">🚪</span>
// 					<span className="nav-label">Logout</span>
// 				</button>
// 			</div>
// 		</aside>
// 	);
// };

// export default Sidebar;

/**
 * Sidebar Component — Responsive with Tailwind CSS
 */

import { NavLink, useNavigate } from "react-router-dom";
import { navItems } from "../../config/sideBarConfig";
import { ROUTE_PATHS } from "../../routes/routePaths";
import { apiService, storage } from "@packages/shared";
import { AUTH_SUB_URL } from "@repo/auth";

const Sidebar = ({ collapsed, onCollapse, isOpen, onClose }) => {
	const navigate = useNavigate();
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
    flex flex-col flex-shrink-0
    fixed top-0 left-0 h-full z-50
    lg:static lg:h-screen
    transform transition-all duration-300 ease-in-out
    ${collapsed ? "w-[72px]" : "w-[210px]"}
    ${isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
  `}
				style={{
					background: "#fff",
					borderRight: "1px solid #ede8df",
				}}
			>
				{/* Logo */}
				<div className="flex items-center gap-3 px-4 py-5 border-b border-[#ede8df]">
					<div
						className="flex items-center justify-center rounded-xl flex-shrink-0"
						style={{ width: 40, height: 40, background: "#c9a84c", color: "#fff" }}
					>
						{/* <GridIcon /> */}
					</div>
					{!collapsed && (
						<div>
							<div className="font-bold text-base text-[#2a2318]">Innomate</div>
							<div className="text-xs text-[#9e8f6e]">Smart Buildings</div>
						</div>
					)}
				</div>

				{/* Nav */}
				<nav className="flex-1 px-2 py-4 flex flex-col gap-1">
					{navItems.map((item) => {
						const Icon = item.icon;

						return (
							<NavLink
								key={item.label}
								to={item.path}
								className={({ isActive }) =>
									`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium`
								}
							>
								{({ isActive }) => (
									<>
										{/* Icon */}
										<Icon color={isActive ? "white" : "black"} />

										{/* Label */}
										{!collapsed && (
											<span className={isActive ? "text-white" : "text-[#6b5e43]"}>{item.label}</span>
										)}
									</>
								)}
							</NavLink>
						);
					})}
				</nav>

				<button onClick={handleLogout} className="p-1 rounded-2xl cursor-pointer bg-amber-300">
					Logout
				</button>

				{/* Collapse */}
				<button
					onClick={onCollapse}
					className="flex items-center gap-2 px-4 py-4 text-sm border-t border-[#ede8df]"
					style={{ color: "#9e8f6e" }}
				>
					{/* <CollapseIcon /> */}
					{!collapsed && <span>Collapse</span>}
				</button>
			</aside>
		</>
	);
};

export default Sidebar;
