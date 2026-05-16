import { useState } from "react";
import { useTheme } from "@innomate/theme";
import { elementProps } from "@packages/shared";

const SettingsSidebar = ({ items = [], activeItem, onSelect, firmwareVersion }) => {
	const { theme } = useTheme();
	const [hoveredId, setHoveredId] = useState(null);

	const handleSelect = (id) => {
		if (typeof onSelect === "function") onSelect(id);
	};

	if (!items.length) {
		return (
			<aside className="rounded-[28px] border border-[#f1e6d5] bg-white/85 p-4 shadow-[0_20px_40px_rgba(115,87,44,.08)]">
				<p className="text-sm font-semibold text-[#4f3f2a]">No settings available</p>
			</aside>
		);
	}

	const mainItems = items.filter((item) => item.id !== "remove" && item.id !== "reset");
	const actionItems = items.filter((item) => item.id === "remove" || item.id === "reset");
	const hasActions = actionItems.length > 0;

	return (
		<aside className="flex flex-col h-full w-full ">
			<div {...elementProps("Settingssidebar_Container")} className="flex flex-col gap-6">
				{/* All Settings */}
				<div>
					{hasActions ? (
						<p
							style={{ color: theme.colors.primaryBrand }}
							className="text-xs font-semibold px-3 mb-2 tracking-wide"
						>
							ALL SETTINGS
						</p>
					) : null}
					<nav className="flex flex-col gap-1">
						{mainItems.map((item) => {
							const isActive = item.id === activeItem;
							const isHovered = hoveredId === item.id;
							return (
								<button
									{...elementProps("Settingssidebar_Button1")}
									key={item.id}
									onClick={() => handleSelect(item.id)}
									onMouseEnter={() => setHoveredId(item.id)}
									onMouseLeave={() => setHoveredId(null)}
									style={{
										color: isActive ? theme.colors.textButton : theme.colors.textPrimary,
										backgroundColor: isActive
											? theme.colors.avatarActive
											: isHovered
												? theme.colors.avatarInactive
												: "transparent",
									}}
									className="group flex w-full items-center gap-3 rounded-2xl px-3 py-2 text-left transition-all cursor-pointer"
								>
									<span
										style={{ color: isActive ? theme.colors.textButton : theme.colors.textPrimary }}
										className="text-sm font-semibold"
									>
										{item.icon}
									</span>
									<span className="text-sm font-medium">{item.label}</span>
								</button>
							);
						})}
					</nav>
				</div>

				{/* Actions */}
				{hasActions ? (
					<div>
						<p
							style={{ color: theme.colors.primaryBrand }}
							className="text-xs font-semibold px-3 mb-2 tracking-wide"
						>
							ACTIONS
						</p>
						<nav className="flex flex-col gap-1">
							{actionItems.map((item) => {
								const isHovered = hoveredId === item.id;
								return (
									<button
										{...elementProps("Settingssidebar_Button2")}
										key={item.id}
										onClick={() => handleSelect(item.id)}
										onMouseEnter={() => setHoveredId(item.id)}
										onMouseLeave={() => setHoveredId(null)}
										style={{
											color: theme.colors.textPrimary,
											backgroundColor: isHovered ? theme.colors.avatarInactive : "transparent",
										}}
										className="flex w-[90%] items-center gap-3 rounded-2xl px-3 py-2 text-left transition-all cursor-pointer"
									>
										<span className="text-sm font-semibold">{item.icon}</span>
										<span className="text-sm font-medium">{item.label}</span>
									</button>
								);
							})}
						</nav>
					</div>
				) : null}
			</div>

			{/* Firmware version */}
			{hasActions && (
				<div className="mt-auto pt-4 mb-18">
					<p style={{ color: theme.colors.textPrimary }} className="text-xs px-3">
						Firmware version {firmwareVersion || "—"}
					</p>
				</div>
			)}
		</aside>
	);
};

export default SettingsSidebar;
