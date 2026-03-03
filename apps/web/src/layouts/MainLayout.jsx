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

			<div className="flex flex-col flex-1 min-w-0 h-full">
				<div className="shrink-0">
					<Header onMenuClick={() => setIsOpen(true)} />
				</div>

				<div className="flex-1 overflow-auto min-h-0 px-1 py-1 md:p-2 lg:p-3">
					<Outlet />
				</div>
			</div>
		</div>
	);
};

export default MainLayout;
