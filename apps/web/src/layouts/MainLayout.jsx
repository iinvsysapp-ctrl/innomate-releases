// /**
//  * MainLayout Component
//  * Layout wrapper for authenticated pages with Sidebar and Header
//  */

// import { Outlet } from "react-router-dom";
// import Sidebar from "../components/layout/Sidebar";
// import Header from "../components/layout/Header";

// const MainLayout = () => {
// 	return (
// 		<div
// 			style={{ backgroundColor: "red", width: "100%", flexDirection: "row", display: "flex" }}
// 		>
// 			<div style={{ width: "18%" }}>
// 				<Sidebar />
// 			</div>

// 			<div style={{ width: "88%" }}>
// 				<Header />
// 				<div className="">
// 					<Outlet />
// 				</div>
// 			</div>
// 		</div>
// 	);
// };

// export default MainLayout;

import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../components/layout/Sidebar";
import Header from "../components/layout/Header";

const MainLayout = () => {
	const [sidebarOpen, setSidebarOpen] = useState(false);

	return (
		<div className="flex h-screen w-full overflow-hidden bg-gray-50">
			{/* Mobile overlay */}
			{sidebarOpen && (
				<div
					className="fixed inset-0 z-20 bg-black/40 lg:hidden"
					onClick={() => setSidebarOpen(false)}
				/>
			)}

			{/* Sidebar */}
			<aside
				className={`fixed inset-y-0 left-0 z-30 w-64 transform transition-transform duration-300 ease-in-out
					lg:relative lg:translate-x-0 lg:w-[18%] lg:min-w-[200px] lg:max-w-[260px]
					${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}
			>
				<Sidebar onClose={() => setSidebarOpen(false)} />
			</aside>

			{/* Main content */}
			<div className="flex flex-col flex-1 min-w-0 overflow-hidden">
				<Header onMenuToggle={() => setSidebarOpen((o) => !o)} />
				<main className="flex-1 overflow-y-auto">
					<Outlet />
				</main>
			</div>
		</div>
	);
};

export default MainLayout;
