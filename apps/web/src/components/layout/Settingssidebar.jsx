import { useTheme } from "@innomate/theme";

const SettingsSidebar = ({ items = [], activeItem, onSelect }) => {
	const { theme } = useTheme();
	const handleSelect = (id) => {
		if (typeof onSelect === "function") {
			onSelect(id);
		}
	};

	if (!items.length) {
		return (
			<aside className="rounded-[28px] border border-[#f1e6d5] bg-white/85 p-4 shadow-[0_20px_40px_rgba(115,87,44,.08)]">
				<p className="text-sm font-semibold text-[#4f3f2a]">No settings available</p>
			</aside>
		);
	}

	// 🔹 Split into sections
	const mainItems = items.filter((item) => item.id !== "remove" && item.id !== "reset");

	const actionItems = items.filter((item) => item.id === "remove" || item.id === "reset");

	return (
		<aside className="flex flex-col gap-6">
			{/* 🔹 Main Settings */}
			<div>
				<p className="text-xs font-semibold text-gray-400 px-3 mb-2">ALL SETTINGS</p>

				<nav className="flex flex-col gap-1">
					{mainItems.map((item) => {
						const isActive = item.id === activeItem;

						return (
							<button
								key={item.id}
								onClick={() => handleSelect(item.id)}
								className={`group flex w-full items-center gap-3 rounded-2xl px-3 py-2 text-left transition-all
								${isActive ? "bg-[#c9a35f] text-white shadow-sm" : "text-[#2b2b2b] hover:bg-[#f8f6f2]"}`}
							>
								<span className="text-sm font-semibold">{item.icon}</span>

								<span className="text-sm font-medium">{item.label}</span>
							</button>
						);
					})}
				</nav>
			</div>

			{/* 🔹 Actions */}
			<div>
				<p className="text-xs font-semibold text-gray-400 px-3 mb-2">ACTIONS</p>

				<nav className="flex flex-col gap-1">
					{actionItems.map((item) => {
						const isRemove = item.id === "remove";

						return (
							<button
								key={item.id}
								onClick={() => handleSelect(item.id)}
								className={`flex w-full items-center gap-3 rounded-2xl px-3 py-2 text-left transition-all
								${isRemove ? " hover:bg-[#f8f6f2]" : "hover:bg-[#f8f6f2]"}`}
							>
								<span className="text-sm font-semibold">{item.icon}</span>

								<span className="text-sm font-medium">{item.label}</span>
							</button>
						);
					})}
				</nav>
			</div>
		</aside>
	);
};

export default SettingsSidebar;
