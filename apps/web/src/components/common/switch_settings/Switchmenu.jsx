import theme from "@innomate/theme";
import { getMenuConfig } from "@packages/shared";

function Switchmenu({ deviceName, onSelect, onClose, colors, theme }) {
	console.log("Rendering Switchmenu with deviceName:", deviceName);
	const menuItems = getMenuConfig(deviceName);
	console.log("Menu Items Configured:", menuItems);

	return (
		<div
			className="fixed inset-0 z-50 bg-black/20 flex justify-end items-start"
			onClick={onClose}
		>
			<div
				className="flex flex-col mt-12 mr-4 p-2 rounded shadow-lg w-48"
				style={{ background: colors.secondary }}
				onClick={(e) => e.stopPropagation()}
			>
				{menuItems.map((item, idx) => {
					const Icon = item.icon; // ← capital I, always treat as component
					return (
						<button
							key={idx}
							onClick={() => onSelect(idx)}
							style={{
								borderBottomWidth: 1,
								borderColor: theme.colors.textSecondary,
								borderStyle: "solid",
							}}
							className="menu-item text-sm  flex items-center p-2  hover:bg-gray-200 gap-1"
						>
							<span className="icon">
								<Icon size={18} /> {/* ← always JSX, never the raw object */}
							</span>
							<span className="label">{item.label}</span>
						</button>
					);
				})}
			</div>
		</div>
	);
}
export default Switchmenu;
