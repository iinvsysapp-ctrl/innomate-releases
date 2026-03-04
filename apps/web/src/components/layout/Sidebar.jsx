/**
 * Sidebar Component
 * Navigation sidebar for authenticated users
 */

import { NavLink, useNavigate } from "react-router-dom";
import { navItems } from "../../config/sideBarConfig";
import { ROUTE_PATHS } from "../../routes/routePaths";
import { storage } from "@packages/shared";
import { useTheme } from "@innomate/theme";

const Sidebar = ({ collapsed, onCollapse, isOpen, onClose }) => {
	const navigate = useNavigate();
	const { theme } = useTheme();

	const handleLogout = async () => {
		// Remove the token key used by RouterStack (`user_token`)
		await storage.removeItem("userToken");
		await storage.removeItem("user_id");
		navigate(ROUTE_PATHS.LOGIN);
		window.location.reload();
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
					borderRight: `1px solid ${theme.colors.divider}`,
				}}
			>
				{/* Logo */}
				<div className="flex items-center gap-3 px-4 py-5 border-b border-[#ede8df]">
					<div
						className="flex items-center justify-center rounded-xl shrink-0"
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
						console.warn("itemeeee", item);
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
