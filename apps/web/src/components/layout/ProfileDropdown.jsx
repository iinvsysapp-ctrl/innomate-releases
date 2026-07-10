import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { ROUTE_PATHS } from "../../routes/routePaths";
import { useTheme } from "@innomate/theme";
import {
	apiService,
	capitalizeFirstLetter,
	DialogService,
	storage,
	elementProps,
	SettingsIcon,
	leaveRoom,
} from "@packages/shared";
import { AUTH_SUB_URL } from "@repo/auth";
import { LogoutGlyph } from "../../pages/settings/Settings";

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
					gap: 10px;
					padding: 10px 14px;
					width: 100%;
					border: none;
					background: transparent;
					cursor: pointer;
					text-align: left;
					border-radius: 10px;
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
					width: 240,
					borderRadius: 16,
					overflow: "hidden",
					background: theme.colors.card1,
					border: `1px solid ${theme.colors.divider1}`,
					boxShadow: "0 4px 24px rgba(0,0,0,0.08)",
				}}
			>
				{/* Centered Avatar + Name + Email */}
				<div
					style={{
						display: "flex",
						flexDirection: "column",
						alignItems: "center",
						padding: "24px 16px 18px",
					}}
				>
					<div
						style={{
							width: 64,
							height: 64,
							borderRadius: "50%",
							backgroundColor: theme.colors.primaryBrand,
							color: theme.colors.textButton,
							display: "flex",
							alignItems: "center",
							justifyContent: "center",
							fontSize: 22,
							fontWeight: 700,
							flexShrink: 0,
							marginBottom: 4,
						}}
					>
						{initials}
					</div>
					<p
						style={{
							fontSize: 15,
							fontWeight: 700,
							color: theme.colors.textPrimary,
							margin: 0,
							textAlign: "center",
						}}
					>
						{profileInfo?.username ? capitalizeFirstLetter(profileInfo.username) : "User"}
					</p>
					<p
						style={{
							fontSize: 12,
							color: theme.colors.textSecondary,
							margin: 0,
							textAlign: "center",
						}}
					>
						{profileInfo?.email || ""}
					</p>
				</div>

				{/* Divider */}
				<div style={{ padding: "0 0" }}>
					<div style={{ height: 1, background: theme.colors.divider1 }} />
				</div>

				{/* Settings + Logout */}
				<div style={{ padding: "8px 10px 10px" }}>
					<button
						{...elementProps("ProfileDropdown_settings_Button")}
						className="pd-row"
						onClick={() => {
							navigate(`${ROUTE_PATHS.SETTINGS}?tab=profile`);
							leaveRoom();
							onClose();
						}}
					>
						<div
							style={{
								width: 22,
								height: 22,
								display: "flex",
								alignItems: "center",
								justifyContent: "center",
								flexShrink: 0,
								color: theme.colors.textSecondary,
							}}
						>
							<SettingsIcon width={18} height={18} />
						</div>
						<span style={{ fontSize: 13, fontWeight: 500, color: theme.colors.textSecondary }}>
							Settings
						</span>
					</button>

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
								width: 22,
								height: 22,
								display: "flex",
								alignItems: "center",
								justifyContent: "center",
								flexShrink: 0,
							}}
						>
							<LogoutGlyph size={18} color={theme.colors.red} />
						</div>
						<span style={{ fontSize: 13, fontWeight: 500, color: theme.colors.red }}>Logout</span>
					</button>
				</div>
			</div>
		</>
	);
};

export default ProfileDropdown;
