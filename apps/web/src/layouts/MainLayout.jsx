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
		<div
			className="flex h-screen  overflow-hidden"
			style={{ background: theme.colors.background }}
		>
			<Sidebar
				collapsed={collapsed}
				onCollapse={() => setCollapsed(!collapsed)}
				isOpen={isOpen}
				onClose={() => setIsOpen(false)}
			/>

			<div className="flex flex-col flex-1 min-w-0 overflow-hidden">
				<Header onMenuClick={() => setIsOpen(true)} />
				<div className="flex-1 min-h-0  md:pb-4 px-4 py-3 md:px-4 lg:px-6 md:py-3 overflow-scroll">
					<Outlet />
				</div>
			</div>
		</div>
	);
};

export default MainLayout;
