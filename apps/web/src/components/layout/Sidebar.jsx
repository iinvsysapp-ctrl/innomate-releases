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
import { ROUTE_PATHS } from "../../routes/routePaths";

const menuItems = [
	{ path: ROUTE_PATHS.HOME, label: "Home", icon: "🏠" },
	{ path: ROUTE_PATHS.DASHBOARD, label: "Dashboard", icon: "📊" },
	{ path: ROUTE_PATHS.DEVICES, label: "Devices", icon: "📱" },
	{ path: ROUTE_PATHS.SWITCHES, label: "Switches", icon: "💡" },
	{ path: ROUTE_PATHS.SMART_PANEL, label: "Smart Panel", icon: "🎛️" },
	{ path: ROUTE_PATHS.STATISTICS, label: "Statistics", icon: "📈" },
	{ path: ROUTE_PATHS.ANALYTICS, label: "Analytics", icon: "📉" },
	{ path: ROUTE_PATHS.SCHEDULES, label: "Schedules", icon: "⏰" },
	{ path: ROUTE_PATHS.HIERARCHY, label: "Hierarchy", icon: "🏢" },
	{ path: ROUTE_PATHS.SETTINGS, label: "Settings", icon: "⚙️" },
	{ path: ROUTE_PATHS.PROFILE, label: "Profile", icon: "👤" },
	{ path: ROUTE_PATHS.HELP, label: "Help", icon: "❓" },
];

const Sidebar = ({ onClose }) => {
	const navigate = useNavigate();

	const handleLogout = () => {
		localStorage.removeItem("user_token");
		localStorage.removeItem("user_id");
		navigate(ROUTE_PATHS.LOGIN);
		window.location.reload();
	};

	return (
		<div className="flex flex-col h-full bg-white border-r border-gray-100 shadow-sm">
			{/* Header */}
			<div className="flex items-center justify-between px-5 py-5 border-b border-gray-100">
				<h2 className="text-xl font-bold tracking-tight" style={{ color: "#CBAF87" }}>
					Innomate
				</h2>
				{/* Close button — visible only on mobile */}
				<button
					onClick={onClose}
					className="lg:hidden p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
					aria-label="Close sidebar"
				>
					<svg
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						strokeWidth="2"
						className="w-5 h-5"
					>
						<line x1="18" y1="6" x2="6" y2="18" />
						<line x1="6" y1="6" x2="18" y2="18" />
					</svg>
				</button>
			</div>

			{/* Nav */}
			<nav className="flex-1 overflow-y-auto py-3 px-3">
				<ul className="space-y-0.5">
					{menuItems.map((item) => (
						<li key={item.path}>
							<NavLink
								to={item.path}
								onClick={onClose} // close sidebar on mobile nav
								className={({ isActive }) =>
									`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150
									${isActive ? "text-white shadow-sm" : "text-gray-500 hover:text-gray-800 hover:bg-gray-50"}`
								}
								style={({ isActive }) => (isActive ? { backgroundColor: "#CBAF87" } : {})}
							>
								<span className="text-base leading-none w-5 text-center shrink-0">{item.icon}</span>
								<span className="truncate">{item.label}</span>
							</NavLink>
						</li>
					))}
				</ul>
			</nav>

			{/* Footer / Logout */}
			<div className="p-3 border-t border-gray-100">
				<button
					onClick={handleLogout}
					className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium text-gray-500 hover:text-red-500 hover:bg-red-50 transition-all duration-150"
				>
					<span className="text-base leading-none w-5 text-center shrink-0">🚪</span>
					<span>Logout</span>
				</button>
			</div>
		</div>
	);
};

export default Sidebar;
