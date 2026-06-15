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
		<nav
			{...elementProps("Settingssidebar_Container")}
			style={{
				borderBottom: `1.5px solid ${theme.colors.divider1}`,
				display: "flex",
				overflowX: "auto",
				overflowY: "hidden",
				scrollbarWidth: "none",
				msOverflowStyle: "none",
				position: "relative",
			}}
		>
			{mainItems.map((item) => {
				const isActive = item.id === activeItem;

				return (
					<button
						{...elementProps("Settingssidebar_Button1")}
						key={item.id}
						role="tab"
						aria-selected={isActive}
						onClick={() => handleSelect(item.id)}
						className="hover:scale-105 active:scale-95 transition-transform duration-200"
						style={{
							display: "flex",
							alignItems: "center",
							gap: 7,
							padding: "10px 18px",
							fontSize: 14,
							fontWeight: 600,
							background: "transparent",
							border: "none",
							borderBottom: isActive
								? `3px solid ${theme.colors.primaryBrand}`
								: "2px solid transparent",
							marginBottom: -1.5,
							color: isActive ? theme.colors.primaryBrand : theme.colors.textSecondary,
							cursor: "pointer",
							whiteSpace: "nowrap",
							transition: "color 0.15s",
							flexShrink: 0,
						}}
					>
						<span style={{ display: "flex", alignItems: "center" }}>{item.icon}</span>
						{item.label}
					</button>
				);
			})}
		</nav>
	);
};

export default SettingsSidebar;
