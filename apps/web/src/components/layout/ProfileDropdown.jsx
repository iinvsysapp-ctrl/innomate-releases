import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { ROUTE_PATHS } from "../../routes/routePaths";
import { useTheme } from "@innomate/theme";
import { apiService, storage, elementProps } from "@packages/shared";
import { AUTH_SUB_URL } from "@repo/auth";
import {
	ProfileGlyph,
	SessionGlyph,
	ShieldGlyph,
	HelpGlyph,
	LogoutGlyph,
} from "../../pages/settings/Settings";

import DialogService from "../PopUpComponent/popUpClass";

const MENU_ITEMS = [
	{ id: "profile", label: "Profile & Contact", icon: <ProfileGlyph size={15} /> },
	{ id: "sessions", label: "Active Sessions", icon: <SessionGlyph size={15} /> },
	{ id: "password", label: "Change Password", icon: <ShieldGlyph size={15} /> },
	{ id: "help", label: "Help & Support", icon: <HelpGlyph size={15} /> },
];

const ProfileDropdown = ({ isOpen, onClose, profileInfo, triggerRef }) => {
	const { theme } = useTheme();
	const navigate = useNavigate();
	const ref = useRef(null);

	const initials =
		profileInfo?.initials || profileInfo?.username?.charAt(0)?.toUpperCase() || "U";

	useEffect(() => {
		if (!isOpen) return;
		const handler = (e) => {
			if (ref.current && !ref.current.contains(e.target)) {
				if (triggerRef?.current && triggerRef.current.contains(e.target)) return;
				onClose();
			}
		};
		document.addEventListener("mousedown", handler);
		return () => document.removeEventListener("mousedown", handler);
	}, [isOpen, onClose]);

	const handleLogout = async () => {
		try {
			const sessionId = await storage.getItem("session_id");
			const payload = { url: AUTH_SUB_URL.LOGOUT_SESSION(sessionId), method: "get" };
			const response = await apiService(payload);

			if (response?.status >= 200 && response?.status < 300) {
				await storage.multiRemove(["userToken", "session_id", "user_id", "socket_id", "app"]);
				navigate(ROUTE_PATHS.LOGIN);
				window.location.reload();
			}
		} catch (err) {
			console.error("Logout failed:", err);
		}
	};

	if (!isOpen) return null;

	return (
		<>
			<style>{`
				.pd-row {
					display: flex;
					align-items: center;
					gap: 4px;
					padding: 8px 14px;
					width: 100%;
					border: none;
					background: transparent;
					cursor: pointer;
					text-align: left;
					border-radius: 24px;
					transition: background 0.15s;
				}
				.pd-row:hover {
					background: ${theme.colors.primaryHover};
				}
				.pd-row-logout:hover {
					background: ${theme.colors.primaryHover};
				}
			`}</style>

			<div
				{...elementProps("ProfileDropdown_Container")}
				ref={ref}
				style={{
					position: "absolute",
					top: 48,
					right: 0,
					zIndex: 100,
					width: 248,
					borderRadius: 16,
					overflow: "hidden",
					background: theme.colors.card1,
					border: `1px solid ${theme.colors.divider1}`,
				}}
			>
				{/* Header */}
				<div style={{ display: "flex", alignItems: "center", gap: 12, padding: "16px 14px 13px" }}>
					<div
						style={{
							width: 38,
							height: 38,
							borderRadius: "50%",
							backgroundColor: theme.colors.primaryBrand,
							color: theme.colors.textButton,
							display: "flex",
							alignItems: "center",
							justifyContent: "center",
							fontSize: 14,
							fontWeight: 600,
							flexShrink: 0,
						}}
					>
						{initials}
					</div>
					<div style={{ minWidth: 0 }}>
						<p
							style={{
								fontSize: 13,
								fontWeight: 600,
								color: theme.colors.textPrimary,
								whiteSpace: "nowrap",
								overflow: "hidden",
								textOverflow: "ellipsis",
							}}
						>
							{profileInfo?.username || "User"}
						</p>
						<p
							style={{
								fontSize: 11,
								color: theme.colors.textSecondary,
								marginTop: 2,
								whiteSpace: "nowrap",
								overflow: "hidden",
								textOverflow: "ellipsis",
							}}
						>
							{profileInfo?.email || ""}
						</p>
					</div>
				</div>

				{/* Menu items */}
				<div style={{ padding: "2px 6px" }}>
					{MENU_ITEMS.map((item) => (
						<button
							{...elementProps(`ProfileDropdown_${item.id}_Button`)}
							key={item.id}
							className="pd-row"
							onClick={() => {
								navigate(`${ROUTE_PATHS.SETTINGS}?tab=${item.id}`);
								onClose();
							}}
						>
							<div
								style={{
									width: 28,
									height: 28,
									display: "flex",
									alignItems: "center",
									justifyContent: "center",
									flexShrink: 0,
									color: theme.colors.textSecondary,
								}}
							>
								{item.icon}
							</div>
							<span
								style={{ flex: 1, fontSize: 13, fontWeight: 500, color: theme.colors.textSecondary }}
							>
								{item.label}
							</span>
						</button>
					))}
				</div>

				{/* Divider */}
				<div style={{ padding: "0 12px" }}>
					<div style={{ height: 1, background: theme.colors.divider1 }} />
				</div>

				{/* Logout */}
				<div style={{ padding: "4px 6px 6px" }}>
					<button
						{...elementProps("ProfileDropdown_Logout_Button")}
						className="pd-row pd-row-logout"
						onClick={() => {
							DialogService.show({
								model: 3,
								title: "Confirm Logout",
								but2Variant: "danger",
								icon: () => <LogoutGlyph size={24} color={theme.colors.red} />,
								desc: "Are you sure you want to logout?",
								but1Text: "Cancel",
								but2Text: "Yes, Logout",
								but2Func: async () => {
									await handleLogout();
								},
							});
						}}
					>
						<div
							style={{
								width: 28,
								height: 28,
								display: "flex",
								alignItems: "center",
								justifyContent: "center",
								flexShrink: 0,
							}}
						>
							<LogoutGlyph size={15} color={theme.colors.red} />
						</div>
						<span style={{ fontSize: 13, fontWeight: 500, color: theme.colors.red }}>Logout</span>
					</button>
				</div>
			</div>
		</>
	);
};

export default ProfileDropdown;
