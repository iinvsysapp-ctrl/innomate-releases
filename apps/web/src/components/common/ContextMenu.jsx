import { useTheme } from "@innomate/theme";
import { KebabMenuIcon } from "@packages/shared";
import { useState, useRef, useEffect } from "react";

const ContextMenu = ({ icon: Icon = KebabMenuIcon, items = [] }) => {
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
		<div className="relative" ref={menuRef}>
			<button
				onClick={() => setOpen((prev) => !prev)}
				className="flex items-center justify-center w-9 h-9 rounded-full transition"
			>
				<Icon color={theme.colors.textSecondary} />
			</button>

			{open && (
				<div className="absolute right-0 mt-1 w-44 bg-white border rounded-lg shadow-lg z-50 py-1">
					{items.map((item, index) => {
						const ItemIcon = item.icon;
						return (
							<button
								key={index}
								onClick={() => {
									item.onClick?.();
									setOpen(false);
								}}
								className="flex items-center gap-2 w-full px-4 py-2 text-sm hover:bg-gray-100"
							>
								{ItemIcon && <ItemIcon className="w-4 h-4" />}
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
