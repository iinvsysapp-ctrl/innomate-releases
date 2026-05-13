// pages/Home/Home.jsx

import HeaderSection from "../../components/dashboard/HeaderSection";
import UsersSection from "../../components/dashboard/UsersSection";
import DashboardOverview from "../../components/dashboard/DashboardOverview";
import RecentAlerts from "../../components/dashboard/RecentAlerts";
import EnergyCharts from "../../components/dashboard/EnergyCharts";
import DeviceMonitoring from "../../components/dashboard/DeviceMonitoring";
import AIInsights from "../../components/dashboard/AIInsights";
import { useTheme } from "@innomate/theme";
import { elementProps } from "@packages/shared";
import DashboardSections from "../../components/dashboard/DashboardSections";

const Home = () => {
	const { theme } = useTheme();
	// In your real app, replace with: useSelector((state) => state.user_state.profileInfo?.username ?? "Hi User");
	const name = "Alex";

	return (
		<div
			className="min-h-screen"
			style={{ backgroundColor: theme.colors.background }}
			{...elementProps("Home_Container")}
		>
			<HeaderSection name={name} theme={theme} />
			<UsersSection />
			<DashboardOverview />
			<DashboardSections />
		</div>
	);
};

export default Home;
