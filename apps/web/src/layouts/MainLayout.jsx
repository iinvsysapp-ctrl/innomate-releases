import { Outlet } from "react-router-dom";
import { useState } from "react";
import Sidebar from "../components/layout/Sidebar";
import Header from "../components/layout/Header";
import { useTheme } from "@innomate/theme";

const MainLayout = ({ showSidebar = true }) => {
	const [collapsed, setCollapsed] = useState(false);
	const [isOpen, setIsOpen] = useState(false);
	const { theme } = useTheme();

	return (
		<div className="flex h-screen" style={{ background: theme.colors.background }}>
			{showSidebar && (
				<Sidebar
					collapsed={collapsed}
					onCollapse={() => setCollapsed(!collapsed)}
					isOpen={isOpen}
					onClose={() => setIsOpen(false)}
				/>
			)}

			<div className="flex flex-col flex-1 min-w-0">
				{/* Header */}
				{showSidebar && (
					<div className="shrink-0">
						<Header onMenuClick={() => setIsOpen(true)} />
					</div>
				)}

				{/* Page Content */}
				<div
					className="flex-1 overflow-auto min-h-0"
					style={{ paddingInline: !showSidebar ? "10px" : "0px" }}
				>
					<Outlet />
				</div>
			</div>
		</div>
	);
};

export default MainLayout;
