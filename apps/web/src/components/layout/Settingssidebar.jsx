import { useState, useEffect } from "react";
import { useTheme } from "@innomate/theme";
import { elementProps } from "@packages/shared";
import ContextMenu from "../common/ContextMenu";
import { ChevronRight } from "lucide-react";

const SettingsSidebar = ({ items = [], activeItem, onSelect }) => {
	const { theme } = useTheme();

	const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
	const [showMenu, setShowMenu] = useState(false);

	useEffect(() => {
		const handleResize = () => {
			setIsMobile(window.innerWidth < 768);
		};

		window.addEventListener("resize", handleResize);
		return () => window.removeEventListener("resize", handleResize);
	}, []);

	const handleSelect = (id) => {
		if (typeof onSelect === "function") {
			onSelect(id);
		}
		setShowMenu(false);
	};

	if (!items.length) return null;

	const mainItems = items.filter((item) => item.id !== "remove" && item.id !== "reset");

	const actionItems = items.filter((item) => item.id === "remove" || item.id === "reset");
	const hasActions = actionItems.length > 0;

	/* ---------------- MOBILE VIEW ---------------- */

	const [menuOpen, setMenuOpen] = useState(false);

	if (isMobile) {
		return (
			<div
				style={{
					width: "100%",
					minHeight: "100vh",
					background: theme.colors.background,
					padding: "16px",
				}}
			>
				<div
					style={{
						display: "flex",
						flexDirection: "column",
						gap: "4px", // gap between cards
					}}
				>
					{items.map((item, index) => (
						<div
							key={item.id}
							onClick={() => handleSelect(item.id)}
							style={{
								height: "48px",
								display: "flex",
								alignItems: "center",
								justifyContent: "space-between",
								padding: "0 16px",
								cursor: "pointer",
								background: theme.colors.card1,
								borderTopLeftRadius: index === 0 ? "12px" : 0,
								borderTopRightRadius: index === 0 ? "12px" : 0,
								borderBottomLeftRadius: index === items.length - 1 ? "12px" : 0,
								borderBottomRightRadius: index === items.length - 1 ? "12px" : 0,
							}}
						>
							<span
								style={{
									fontSize: "14px",
									fontWeight: 400,
									color: theme.colors.textPrimary,
								}}
							>
								{item.label}
							</span>

							{item.id !== "remove" && item.id !== "reset" && (
								<span
									style={{
										color: theme.colors.textSecondary,
										lineHeight: 1,
									}}
								>
									<ChevronRight size={18} />
								</span>
							)}
						</div>
					))}
				</div>
			</div>
		);
	}
	return (
		<aside
			{...elementProps("Settingssidebar_Container")}
			style={{
				width: "250px",
				padding: "24px 0px",
				borderRight: `1px solid ${theme.colors.divider1}`,
				display: "flex",
				flexDirection: "column",
				gap: "6px",
				background: theme.colors.background,
				paddingRight: "24px",
				height: "100%",
				minHeight: "100%",
			}}
		>
			<div
				style={{
					fontSize: "16px",
					fontWeight: 600,
					color: theme.colors.textPrimary,
					marginBottom: "12px",
					paddingLeft: "12px",
				}}
			>
				Settings
			</div>
			{mainItems.map((item) => {
				const isActive = item.id === activeItem;
				return (
					<button
						key={item.id}
						{...elementProps("Settingssidebar_Button1")}
						onClick={() => handleSelect(item.id)}
						style={{
							display: "flex",
							alignItems: "center",
							gap: "10px",
							width: "100%",
							padding: "8px 12px",
							border: "none",
							borderRadius: "24px",
							background: isActive ? theme.colors.primaryActive : "transparent",
							color: isActive ? theme.colors.primaryBrand : theme.colors.textSecondary,
							fontSize: "14px",
							fontWeight: isActive ? 600 : 500,
							cursor: "pointer",
							transition: "all 0.2s ease",
							textAlign: "left",
						}}
					>
						<span style={{ display: "flex", alignItems: "center" }}>{item.icon}</span>
						<span>{item.label}</span>
					</button>
				);
			})}
			{actionItems.map((item) => (
				<button
					key={item.id}
					{...elementProps("Settingssidebar_Button1")}
					onClick={() => handleSelect(item.id)}
					style={{
						display: "flex",
						alignItems: "center",
						gap: "10px",
						width: "100%",
						padding: "8px 12px",
						border: "none",
						borderRadius: "24px",
						background: "transparent",
						color: theme.colors.textSecondary,
						fontSize: "14px",
						fontWeight: 500,
						cursor: "pointer",
						transition: "all 0.2s ease",
						textAlign: "left",
					}}
				>
					<span style={{ display: "flex", alignItems: "center" }}>{item.icon}</span>
					<span>{item.label}</span>
				</button>
			))}
		</aside>
	);
};

export default SettingsSidebar;
