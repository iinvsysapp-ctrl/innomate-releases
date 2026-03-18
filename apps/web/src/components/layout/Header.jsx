import { useLocation } from "react-router-dom";

const Header = ({ onMenuClick }) => {
	const location = useLocation();

	const getPageTitle = () => {
		const path = location.pathname;
		const titles = {
			"/home": "Home",
			"/dashboard": "Dashboard",
			"/devices": "Devices",
			"/switches": "Switches",
			"/smart-panel": "Smart Panel",
			"/statistics": "Statistics",
			"/analytics": "Analytics",
			"/schedules": "Schedules",
			"/hierarchy": "Hierarchy",
			"/settings": "Settings",
			"/profile": "Profile",
			"/help": "Help & Support",
			"/share-control": "Share Control",
		};
		return titles[path] || "Innomate";
	};

	return (
		<header
			className="flex z-50 items-center justify-between px-6 py-3 flex-shrink-0"
			style={{ background: "#fff", borderBottom: "1px solid #ede8df", height: 60 }}
		>
			{/* LEFT SECTION */}
			<div className="flex items-center gap-4">
				{/* Mobile menu button */}
				<button
					onClick={onMenuClick}
					className="lg:hidden p-2 rounded-xl"
					style={{ background: "#f7f3ec" }}
				>
					☰
				</button>

				<h1 className="text-lg font-semibold text-[#2a2318]">{getPageTitle()}</h1>
			</div>

			{/* RIGHT SECTION */}
			<div className="flex items-center gap-4">
				{/* SEARCH */}
				<div className="relative w-64 hidden md:block">
					<svg
						className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4"
						style={{ color: "#b0a080" }}
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						strokeWidth={2}
					>
						<circle cx="11" cy="11" r="8" />
						<line x1="21" y1="21" x2="16.65" y2="16.65" />
					</svg>

					<input
						type="text"
						placeholder="Search..."
						className="w-full pl-9 pr-4 py-2 rounded-xl text-sm outline-none"
						style={{
							background: "#f7f3ec",
							border: "1.5px solid #ede8df",
							color: "#2a2318",
						}}
					/>
				</div>

				{/* NOTIFICATION */}
				<button className="relative p-2 rounded-xl" style={{ background: "#f7f3ec" }}>
					{/* Bell Icon */}
					<svg
						className="w-5 h-5"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						strokeWidth={2}
					>
						<path d="M18 8a6 6 0 10-12 0c0 7-3 7-3 7h18s-3 0-3-7" />
						<path d="M13.73 21a2 2 0 01-3.46 0" />
					</svg>

					{/* RED DOT */}
					<span
						className="absolute top-1 right-1 w-2 h-2 rounded-full"
						style={{ background: "#e05252" }}
					/>
				</button>

				{/* USER PROFILE */}
				<button className="flex items-center gap-2">
					<div
						className="flex items-center justify-center rounded-full text-white font-semibold text-sm"
						style={{ width: 36, height: 36, background: "#c9a84c" }}
					>
						JD
					</div>

					<div className="hidden sm:block text-left">
						<div className="text-sm font-semibold text-[#2a2318]">John Doe</div>
						<div className="text-xs text-[#9e8f6e]">Executive</div>
					</div>

					{/* Dropdown Icon */}
					<svg
						className="w-4 h-4 text-[#9e8f6e]"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						strokeWidth={2}
					>
						<polyline points="6 9 12 15 18 9" />
					</svg>
				</button>
			</div>
		</header>
	);
};

export default Header;
