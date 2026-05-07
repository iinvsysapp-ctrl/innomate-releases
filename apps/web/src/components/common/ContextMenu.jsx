import { useTheme } from "@innomate/theme";
import { KebabMenuIcon, elementProps } from "@packages/shared";
import { useState, useRef, useEffect } from "react";

const ContextMenu = ({ icon: Icon = KebabMenuIcon, items = [], title = "" }) => {
	const [open, setOpen] = useState(false);
	const menuRef = useRef(null);
	const { theme } = useTheme();

	useEffect(() => {
		const handleClickOutside = (e) => {
			if (menuRef.current && !menuRef.current.contains(e.target)) {
				setOpen(false);
			}
		};

		document.addEventListener("mousedown", handleClickOutside);
		return () => document.removeEventListener("mousedown", handleClickOutside);
	}, []);

	return (
		<div {...elementProps("ContextMenu_Container")} className="relative " ref={menuRef}>
			<button
				{...elementProps("ContextMenu_TriggerButton")}
				title={title}
				onClick={() => setOpen((prev) => !prev)}
				className="flex items-center justify-center w-9 h-9 rounded-full transition cursor-pointer"
			>
				<Icon color={theme.colors.textSecondary} />
			</button>

			{open && (
				<div className="absolute right-0 mt-1 w-44 bg-white  rounded-lg shadow-lg z-50 py-1">
					{items.map((item, index) => {
						const Icon = item.icon;

						return (
							<button
								{...elementProps("ContextMenu_Button")}
								key={index}
								onClick={() => {
									item.onClick?.();
									setOpen(false);
								}}
								className="flex items-center cursor-pointer gap-2 curp w-full px-4 py-2 text-sm hover:bg-gray-100"
							>
								{Icon &&
									(typeof Icon === "function" ? (
										<Icon width={16} height={16} color={theme.colors.textSecondary} strokeWidth={1.4} />
									) : (
										Icon
									))}

								<span>{item.label}</span>
							</button>
						);
					})}
				</div>
			)}
		</div>
	);
};

export default ContextMenu;
