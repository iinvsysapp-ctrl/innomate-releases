import { Outlet } from "react-router-dom";
import { useState } from "react";
import Sidebar from "../components/layout/Sidebar";
import Header from "../components/layout/Header";

const MainLayout = () => {
	const [collapsed, setCollapsed] = useState(false);
	const [isOpen, setIsOpen] = useState(false);

	return (
		<div className="flex h-screen overflow-hidden bg-[#f0ebe0]">
			<Sidebar
				collapsed={collapsed}
				onCollapse={() => setCollapsed(!collapsed)}
				isOpen={isOpen}
				onClose={() => setIsOpen(false)}
			/>

			<div className="flex flex-col flex-1 min-w-0">
				<Header onMenuClick={() => setIsOpen(true)} />
				<div className="flex-1 overflow-hidden min-h-0 px-1 py-3 md:p-4">
					<Outlet />
				</div>
			</div>
		</div>
	);
};

export default MainLayout;
