import { useMemo, useState } from "react";
import { elementProps } from "@packages/shared";
import SettingsSidebar from "../../components/layout/Settingssidebar";
import Profile from "../../components/settingsComponent/Profile";
import Contactinformation from "../../components/settingsComponent/Contactinformation";
import Activesessions from "../../components/settingsComponent/Activesessions";
import Changespass from "../../components/settingsComponent/Changespass";
import Helpsupport from "../../components/settingsComponent/Helpsupport";
import TimeZoneSettings from "../../components/settingsComponent/TimeZoneSettings";
import ProfilePage from "./MobileSettings";
import { useNavigate } from "react-router-dom";
import { ROUTE_PATHS } from "../../routes/routePaths";
import { apiService, storage } from "@packages/shared";
import { AUTH_SUB_URL } from "@repo/auth";
import ConfirmationModal from "../../components/common/ConformationModel";
import { createPortal } from "react-dom";
import { useTheme } from "@innomate/theme";

/* ─── Main Page ──────────────────────────────────────────── */

/* ---------------- NAV ITEMS ---------------- */

const glyphProps = {
	xmlns: "http://www.w3.org/2000/svg",
	width: 20,
	height: 20,
	viewBox: "0 0 20 20",
	fill: "none",
	"aria-hidden": true,
};

/** Person silhouette — head + shoulders */
export function ProfileGlyph({ size = 20, color = "currentColor", ...props }) {
	return (
		<svg {...glyphProps} width={size} height={size} {...props}>
			{/* Head */}
			<circle cx="10" cy="6.5" r="3" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
			{/* Shoulders arc */}
			<path
				d="M3.5 17c0-3.59 2.91-6.5 6.5-6.5s6.5 2.91 6.5 6.5"
				stroke={color}
				strokeWidth="1.5"
				strokeLinecap="round"
			/>
		</svg>
	);
}

/** Envelope with @ symbol implied — email/contact */
export function ContactGlyph({ size = 20, color = "currentColor", ...props }) {
	return (
		<svg {...glyphProps} width={size} height={size} {...props}>
			{/* Envelope body */}
			<rect x="2.5" y="5" width="15" height="11" rx="1.5" stroke={color} strokeWidth="1.5" />
			{/* Chevron flap */}
			<path
				d="M2.5 6.5L10 12l7.5-5.5"
				stroke={color}
				strokeWidth="1.5"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	);
}

/** Monitor with a pulse / wifi dot — active session */
export function SessionGlyph({ size = 20, color = "currentColor", ...props }) {
	return (
		<svg {...glyphProps} width={size} height={size} {...props}>
			{/* Monitor frame */}
			<rect x="2" y="3" width="16" height="11" rx="1.5" stroke={color} strokeWidth="1.5" />
			{/* Stand stem */}
			<path d="M10 14v3" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
			{/* Stand base */}
			<path d="M7 17h6" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
			{/* Active dot */}
			<circle cx="10" cy="8.5" r="1.5" fill={color} />
			{/* Pulse ring */}
			<circle cx="10" cy="8.5" r="3" stroke={color} strokeWidth="1" strokeOpacity="0.4" />
		</svg>
	);
}

/** Classic shield with a keyhole cutout */
export function ShieldGlyph({ size = 20, color = "currentColor", ...props }) {
	return (
		<svg {...glyphProps} width={size} height={size} {...props}>
			{/* Shield outline */}
			<path
				d="M10 2L3 5v5.5C3 14.64 6.13 18.28 10 19c3.87-.72 7-4.36 7-8.5V5L10 2Z"
				stroke={color}
				strokeWidth="1.5"
				strokeLinejoin="round"
			/>
			{/* Lock body */}
			<rect x="7.5" y="10" width="5" height="3.5" rx="1" stroke={color} strokeWidth="1.25" />
			{/* Shackle */}
			<path
				d="M8.25 10V8.5a1.75 1.75 0 0 1 3.5 0V10"
				stroke={color}
				strokeWidth="1.25"
				strokeLinecap="round"
			/>
		</svg>
	);
}

/** Clock face — timezone */
export function ClockGlyph({ size = 20, color = "currentColor", ...props }) {
	return (
		<svg {...glyphProps} width={size} height={size} {...props}>
			<circle cx="10" cy="10" r="7.5" stroke={color} strokeWidth="1.5" />
			<path d="M10 6v4l2.5 2.5" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
		</svg>
	);
}

/** Speech bubble with a question mark */
export function HelpGlyph({ size = 20, color = "currentColor", ...props }) {
	return (
		<svg {...glyphProps} width={size} height={size} {...props}>
			{/* Bubble */}
			<path
				d="M10 2.5a7.5 7.5 0 1 0 4.33 13.6L17.5 17.5l-1.4-3.17A7.5 7.5 0 0 0 10 2.5Z"
				stroke={color}
				strokeWidth="1.5"
				strokeLinejoin="round"
			/>
			{/* Question mark stem */}
			<path
				d="M8 7.75A2 2 0 0 1 12 8.5c0 1.5-2 1.5-2 3"
				stroke={color}
				strokeWidth="1.5"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
			{/* Dot */}
			<circle cx="10" cy="13.25" r="0.75" fill={color} />
		</svg>
	);
}

export function LogoutGlyph({ size = 20, color = "currentColor", ...props }) {
	return (
		<svg {...glyphProps} width={size} height={size} {...props}>
			<path
				d="M13 6V4.5C13 3.67 12.33 3 11.5 3H5.5C4.67 3 4 3.67 4 4.5v11c0 .83.67 1.5 1.5 1.5h6c.83 0 1.5-.67 1.5-1.5V14"
				stroke={color}
				strokeWidth="1.5"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
			<path
				d="M10 10h7"
				stroke={color}
				strokeWidth="1.5"
				strokeLinecap="round"
			/>
			<path
				d="M14 7l3 3-3 3"
				stroke={color}
				strokeWidth="1.5"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	);
}
const navBlueprint = [
	{
		id: "profile",
		label: "Profile",
		description: "Personal information & visibility",
		icon: <ProfileGlyph />,
		badge: "Live",
	},
	{
		id: "contact",
		label: "Contact Information",
		description: "Email, phone & addresses",
		icon: <ContactGlyph />,
	},
	{
		id: "timezone",
		label: "Time Zone",
		description: "Global device timezone configuration",
		icon: <ClockGlyph />,
	},
	{
		id: "sessions",
		label: "Active Sessions",
		description: "Current device logins",
		icon: <SessionGlyph />,
		badge: "2",
	},
	{
		id: "password",
		label: "Change Password",
		description: "Rotate credentials securely",
		icon: <ShieldGlyph />,
	},
	{
		id: "help",
		label: "Help",
		description: "Guides & support desk",
		icon: <HelpGlyph />,
	},
	{
	id: "logout",
	label: "Logout",
	description: "Sign out from your account",
	icon: <LogoutGlyph />,
}
];

/* ---------------- PANEL MAPPING ---------------- */
const panelComponentById = {
	profile: Profile,
	contact: Contactinformation,
	timezone: TimeZoneSettings,
	sessions: Activesessions,
	password: Changespass,
	help: Helpsupport,
};

const ComingSoonPanel = ({ activeLabel = "This section" }) => (
	<div className="rounded-3xl border border-dashed border-[#ead9bd] bg-[#fff7eb] p-6 text-sm text-[#7d6a4a]">
		<p className="text-base font-semibold text-[#4f3f2a]">{activeLabel} is coming soon</p>
		<p>We are polishing this view. Switch tabs on the left to continue working.</p>
	</div>
);

/* ---------------- MAIN COMPONENT ---------------- */
const Settings = () => {
	const [activeTab, setActiveTab] = useState(navBlueprint[0].id);
	const [showLogoutConfirmation, setShowLogoutConfirmation] = useState(false);
	const { theme } = useTheme();


	const activeMeta = useMemo(
		() => navBlueprint.find((item) => item.id === activeTab),
		[activeTab],
	);

	const ActivePanel = panelComponentById[activeTab] ?? ComingSoonPanel;
	const navigate = useNavigate();
	const handleLogout = async () => {
	const sessionId = await storage.getItem("session_id");

	const payload = {
		url: AUTH_SUB_URL.LOGOUT_SESSION(sessionId),
		method: "get",
	};

	const response = await apiService(payload);

	if (response?.status >= 200 && response?.status < 300) {
		await storage.multiRemove([
			"userToken",
			"session_id",
			"user_id",
			"socket_id",
			"app",
		]);

		navigate(ROUTE_PATHS.LOGIN);
		window.location.reload();
	}
};

	return (
		<div {...elementProps("Settings_Container")} className="">
			<div className="hidden md:block ">
				<div className="relative grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
					<SettingsSidebar
						items={navBlueprint}
						activeItem={activeTab}
						onSelect={(id) => {
							if (id === "logout") {
								setShowLogoutConfirmation(true);
								return;
							}

							setActiveTab(id);
						}}
					/>
					<section className="pb-6 border-l-2 border-[#ede8df] h-screen pl-4 overflow-y-scroll ">
						<ActivePanel activeLabel={activeMeta?.label} />
					</section>
				</div>
			</div>
			<div className="md:hidden">
				<ProfilePage navItems={navBlueprint} panels={panelComponentById} />
			</div>

			{createPortal(
				<ConfirmationModal
					visible={showLogoutConfirmation}
					title="Confirm Logout"
					message="Are you sure you want to logout?"
					onConfirm={() => {
						setShowLogoutConfirmation(false);
						handleLogout();
					}}
					onCancel={() => setShowLogoutConfirmation(false)}
					button1="Yes, Logout"
					button2="Cancel"
					theme={theme}
				/>,
				document.body,
			)}
		</div>
	);
};

export default Settings;
