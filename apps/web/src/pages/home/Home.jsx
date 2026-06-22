import { useTheme } from "@innomate/theme";
import useDashboardData from "@packages/shared/src/dashboard/src/hooks/useDashboardData";
import { useSelector } from "react-redux";
import DashboardOverview from "../../components/dashboard/DashboardOverview";
import DashboardSections from "./../../components/dashboard/DashboardSections";
import UsersSection from "./../../components/dashboard/UsersSection";
import HeaderSection from "./../../components/dashboard/HeaderSection";
import { useCallback, useEffect, useState } from "react";
import { updateAlert, NetworkErrorScreen } from "@packages/shared";
import { toastShow } from "@packages/shared/src/commonService/toast/All_Toast";

const Home = () => {
	const { theme } = useTheme();
	const profile = useSelector((s) => s.user_state.profileInfo);
	const name = profile?.username ?? "Hi User";
	const userId = profile?._id;
	const sharedInfo = useSelector((state) => state.user_state.shareScreen);

	const { data, loading, refreshing, error, lastUpdated, refresh, sectionErrors } =
		useDashboardData({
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
	// Optimistic set — ids acknowledged this session before the next full refresh
	const [acknowledgedIds, setAcknowledgedIds] = useState(() => new Set());

	// Track browser connectivity so a "no wifi" reload reliably shows the retry
	// screen even if the data fetch never ran (e.g. userId not yet hydrated).
	const [isOffline, setIsOffline] = useState(
		typeof navigator !== "undefined" ? !navigator.onLine : false,
	);
	useEffect(() => {
		const goOnline = () => {
			setIsOffline(false);
			refresh();
		};
		const goOffline = () => setIsOffline(true);
		window.addEventListener("online", goOnline);
		window.addEventListener("offline", goOffline);
		return () => {
			window.removeEventListener("online", goOnline);
			window.removeEventListener("offline", goOffline);
		};
	}, [refresh]);

	const handleAcknowledge = useCallback(
		async (alertId) => {
			if (!alertId || acknowledging) return;
			setAcknowledging(alertId);
			try {
				const result = await updateAlert(alertId);
				if (result.success) {
					// Optimistically mark acknowledged in local state so the UI
					// flips immediately without waiting for a full data refresh
					setAcknowledgedIds((prev) => new Set([...prev, alertId]));
					toastShow("Alert acknowledged.", "success");
					// Silently re-fetch alerts in the background to sync server state
					refresh();
				} else {
					toastShow(result.message ?? "Failed to acknowledge alert.");
				}
			} catch (err) {
				const msg =
					err?.response?.data?.message ??
					err?.response?.data?.error ??
					err?.message ??
					"Network error while acknowledging.";
				toastShow(msg);
			} finally {
				setAcknowledging(null);
			}
		},
		[acknowledging, refresh],
	);
	console.log("Dashboard data:", data);

	// ── Network error / retry screen ──
	// Show the shared retry screen instead of the dashboard body when the
	// device is offline, or the initial load failed — and we have no data yet.
	// Failures that happen after data is already loaded are ignored here so the
	// screen doesn't flash away on a transient polling blip.
	const handleRetry = useCallback(() => {
		if (typeof navigator !== "undefined") setIsOffline(!navigator.onLine);
		refresh();
	}, [refresh]);

	if ((isOffline || error) && !data) {
		return (
			<div className="min-h-screen" style={{ backgroundColor: theme.colors.background }}>
				<NetworkErrorScreen
					loading={refreshing}
					error={refreshing ? null : new Error("Network error")}
					onRetry={handleRetry}
					theme={theme}
					style={{ minHeight: "70vh" }}
				/>
			</div>
		);
	}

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
				acknowledgedIds={acknowledgedIds}
			/>
		</div>
	);
};
export default Home;
