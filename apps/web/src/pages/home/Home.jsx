import { useTheme } from "@innomate/theme";
import useDashboardData from "@packages/shared/src/dashboard/src/hooks/useDashboardData";
import { useSelector } from "react-redux";
import DashboardOverview from "../../components/dashboard/DashboardOverview";
import DashboardSections from "./../../components/dashboard/DashboardSections";
import UsersSection from "./../../components/dashboard/UsersSection";
import HeaderSection from "./../../components/dashboard/HeaderSection";
import { useCallback, useState } from "react";

const Home = () => {
	const { theme } = useTheme();
	const profile = useSelector((s) => s.user_state.profileInfo);
	const name = profile?.username ?? "Hi User";
	const userId = profile?._id;
	const sharedInfo = useSelector((state) => state.user_state.shareScreen);

	const { data, loading, refreshing, lastUpdated, refresh, sectionErrors } = useDashboardData({
		userId,
		sharedInfo,
		deviceMonitoringConfig: {
			month: new Date().getMonth() + 1,
			year: new Date().getFullYear(),
			sortBy: "energy_consume",
			sortOrder: "desc",
			page: 1,
			limit: 4,
			overtimeThresholdHours: 150,
		},
		powerChart: {
			filter: "all",
		},
	});
	const [acknowledging, setAcknowledging] = useState(null);

	const handleAcknowledge = useCallback(
		async (alertId) => {
			if (!alertId || acknowledging) return;
			setAcknowledging(alertId);
			try {
				await acknowledgeAlertAPI(alertId);
				await refresh();
			} catch (err) {
				console.error("Failed to acknowledge alert:", err);
				// optional: toast / error UI here
			} finally {
				setAcknowledging(null);
			}
		},
		[acknowledging, refresh],
	);
	console.log("Dashboard data:", data);
	return (
		<div className="min-h-screen" style={{ backgroundColor: theme.colors.background }}>
			<HeaderSection name={name} theme={theme} />
			<UsersSection />
			<DashboardOverview
				data={data}
				loading={loading}
				refreshing={refreshing}
				lastUpdated={lastUpdated}
				onRefresh={refresh}
			/>
			<DashboardSections
				data={data}
				loading={loading}
				error={sectionErrors}
				onRefresh={refresh}
				onAcknowledge={handleAcknowledge}
				acknowledging={acknowledging}
			/>
		</div>
	);
};
export default Home;
