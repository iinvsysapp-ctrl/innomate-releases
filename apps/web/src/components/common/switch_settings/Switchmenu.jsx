import { getMenuConfig, useTheme, elementProps } from "@packages/shared";
import { createHoverHandlers } from "../../../utils/hoverEffect";

function Switchmenu({ deviceName, onSelect, onClose }) {
	const menuItems = getMenuConfig(deviceName);
	const { theme } = useTheme();

	return (
		<div
			{...elementProps("Switchmenu_Container")}
			className="fixed inset-0 z-50 bg-black/20 flex justify-end items-start "
			onClick={onClose}
		>
			<div
				className="flex flex-col mt-12 mr-4  rounded-2xl shadow-lg w-48 p-3"
				style={{ background: theme.colors.card1 }}
				onClick={(e) => e.stopPropagation()}
			>
				{menuItems.map((item, idx) => {
					const Icon = item.icon;
					const hoverHandlers = createHoverHandlers(false, {
						hoverBg: theme.colors.primaryHover,
						restBg: "transparent",
						hoverShadow: "none",
						restShadow: "none",
					});

					return (
						<button
							{...elementProps("Switchmenu_Button")}
							key={idx}
							onClick={() => onSelect(idx)}
							{...hoverHandlers}
							style={{ backgroundColor: "transparent" }}
							className="menu-item text-sm cursor-pointer rounded-2xl flex items-center p-2 w-full gap-3 transition-colors duration-150"
						>
							<span className="icon">
								<Icon
									style={{ color: theme.colors.textPrimary }}
									color={theme.colors.textPrimary}
									size={14}
									height={14}
								/>
							</span>
							<span
								style={{ color: theme.colors.textPrimary }}
								className="label text-left wrap-break-word leading-tight"
							>
								{item.label}
							</span>
						</button>
					);
				})}
			</div>
		</div>
	);
}
export default Switchmenu;
