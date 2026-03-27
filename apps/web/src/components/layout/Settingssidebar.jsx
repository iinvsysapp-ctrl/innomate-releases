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
		<aside className="relative isolate flex flex-col gap-4  ">
			<nav className="flex flex-col gap-1">
				{items.map((item) => {
					const isActive = item.id === activeItem;
					return (
						<button
							type="button"
							key={item.id}
							onClick={() => handleSelect(item.id)}
							className={`group flex w-full items-center gap-3 rounded-2xl border  text-left transition-all   ${
								isActive
									? "border-transparent text-white bg-[rgb(201,163,95)] "
									: "border-transparent hover:border-[#f1e3cd] hover:bg-white"
							}`}
						>
							<span
								className={`grid size-10 place-items-center  text-sm font-semibold transition-colors `}
							>
								{item.icon}
							</span>
							<div className="flex flex-1 flex-col">
								<span className="text-sm font-semibold ">{item.label}</span>
							</div>
						</button>
					);
				})}
			</nav>
		</aside>
	);
};

export default SettingsSidebar;
