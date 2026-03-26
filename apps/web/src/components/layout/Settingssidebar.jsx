const SettingsSidebar = ({ items = [], activeItem, onSelect }) => {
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

	return (
		<aside className="relative isolate flex flex-col gap-4  border-r-2 border-amber-50">
			{/* <div>
				<p className="text-[11px] uppercase tracking-[0.28em] text-[#c8ab7a]">Settings</p>
				<p className="text-xl font-semibold text-[#4f3f2a]">Control Center</p>
				<p className="text-xs text-[#a18a65]">Organize the spaces your team can access.</p>
			</div> */}

			<nav className="flex flex-col gap-1">
				{items.map((item) => {
					const isActive = item.id === activeItem;
					return (
						<button
							type="button"
							key={item.id}
							onClick={() => handleSelect(item.id)}
							className={`group flex w-full items-center gap-3 rounded-2xl border px-3 py-3 text-left transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c7a368] ${
								isActive
									? "border-transparent bg-[#f7efe2] shadow-[inset_0_1px_0_rgba(255,255,255,.8)]"
									: "border-transparent hover:border-[#f1e3cd] hover:bg-white"
							}`}
						>
							<span
								className={`grid size-10 place-items-center rounded-2xl text-sm font-semibold transition-colors ${
									isActive ? "bg-[#e4cfad] text-[#4f3f2a]" : "bg-[#f4ead7] text-[#9f8861]"
								}`}
							>
								{item.icon}
							</span>
							<div className="flex flex-1 flex-col">
								<span className="text-sm font-semibold text-[#4f3f2a]">{item.label}</span>
								<span className="text-xs text-[#9c8a6d]">{item.description}</span>
							</div>
							{item.badge && (
								<span className="rounded-full bg-[#fbefe0] px-2 py-0.5 text-[11px] font-semibold text-[#b28b55]">
									{item.badge}
								</span>
							)}
						</button>
					);
				})}
			</nav>
		</aside>
	);
};

export default SettingsSidebar;
