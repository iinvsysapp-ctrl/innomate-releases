// pages/Home.jsx
import { useSelector } from "react-redux";
import AIInsights from "../../components/dashboard/Aiinsights";
import DashboardOverview from "../../components/dashboard/DashboardOverview";
import DeviceMonitoring from "../../components/dashboard/Devicemonitoring";
import EnergyCharts from "../../components/dashboard/EnergyCharts";
import HeaderSection from "../../components/dashboard/HeaderSection";
import RecentAlerts from "../../components/dashboard/RecentAlerts";
import UsersSection from "../../components/dashboard/UsersSection";
import { useTheme } from "@innomate/theme";
import { useEffect } from "react";
import { getUserInfo, setProfileInfo } from "@packages/shared";
import { useDispatch } from "react-redux";

const Home = () => {
	const name = useSelector((state) => state.user_state.profileInfo?.name ?? "Hi User");
	const { theme } = useTheme();

	return (
		<div className="px-4 sm:px-5 " style={{ backgroundColor: theme.colors.background }}>
			<HeaderSection name={name} theme={theme} />
			<UsersSection />
			<DashboardOverview />
			<RecentAlerts />
			<EnergyCharts />
			<DeviceMonitoring />
			<AIInsights />
		</div>
	);
};

export default Home;
