import { Outlet } from "react-router-dom";
import { useState } from "react";
import Sidebar from "../components/layout/Sidebar";
import Header from "../components/layout/Header";
import { useTheme } from "@innomate/theme";

const MainLayout = () => {
	const [collapsed, setCollapsed] = useState(false);
	const [isOpen, setIsOpen] = useState(false);
	const { theme } = useTheme();

	return (
		<div className={`flex h-screen overflow-hidden bg-${theme.colors.background}`}>
			<Sidebar
				collapsed={collapsed}
				onCollapse={() => setCollapsed(!collapsed)}
				isOpen={isOpen}
				onClose={() => setIsOpen(false)}
			/>

			<div className={`flex flex-col flex-1 min-w-0 h-full bg-${theme.colors.background}`}>
				<div className="shrink-0">
					<Header onMenuClick={() => setIsOpen(true)} />
				</div>

				<div className="flex-1 overflow-auto min-h-0">
					<Outlet />
				</div>
			</div>
		</div>
	);
};

export default MainLayout;
