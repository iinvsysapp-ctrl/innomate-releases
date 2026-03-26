import { useMemo, useState } from "react";
import SettingsSidebar from "../../components/layout/Settingssidebar";
import Profile from "../../components/settingsComponent/Profile";
import Contactinformation from "../../components/settingsComponent/Contactinformation";
import Activesessions from "../../components/settingsComponent/Activesessions";
import Changespass from "../../components/settingsComponent/Changespass";
import Helpsupport from "../../components/settingsComponent/Helpsupport";

/* ---------------- NAV ITEMS ---------------- */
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
];

const iconBaseClass = "size-5 text-[#6b5e43]";

/* ---------------- PANEL MAPPING ---------------- */
const panelComponentById = {
	profile: Profile,
	contact: Contactinformation,
	sessions: Activesessions,
	password: Changespass,
	help: Helpsupport,
};

/* ---------------- MAIN COMPONENT ---------------- */
const Settings = () => {
	const [activeTab, setActiveTab] = useState(navBlueprint[0].id);

	const activeMeta = useMemo(
		() => navBlueprint.find((item) => item.id === activeTab),
		[activeTab],
	);

	const ActivePanel = panelComponentById[activeTab] ?? ComingSoonPanel;

	return (
		<div className="relative grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
			<SettingsSidebar items={navBlueprint} activeItem={activeTab} onSelect={setActiveTab} />

			<section className="space-y-6 h-screen bg-amber-400 ">
				<ActivePanel activeLabel={activeMeta?.label} />
			</section>
		</div>
	);
};

export default Settings;
