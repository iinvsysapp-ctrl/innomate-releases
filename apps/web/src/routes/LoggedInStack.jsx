/**
 * LoggedInStack Component
 * Routes for authenticated users
 */

import { Route, Routes, Navigate } from "react-router-dom";
import { ROUTE_PATHS } from "./routePaths";

// Layout
import MainLayout from "../layouts/MainLayout";

// Dashboard & Home
import Home from "../pages/home/Home";
import BMSDashboard from "../pages/bmsdashboard/BmsDashboard";

// Hierarchy Management

// Statistics & Analytics
import Statistics from "../pages/statistics/screens/statistics";
import Analytics from "../pages/analytics/Analytics";

// Settings & Profile
import Settings from "../pages/settings/Settings";
import Profile from "../pages/profile/Profile";

// Switches & Smart Panel
import Switches from "../pages/switches/Switches";
import SmartPanel from "../pages/smartPanel/SmartPanel";

// Scheduler
import Schedules from "../pages/schedules/Schedules";

//Share Control
import ShareControl from "../pages/shareControl/ShareControl";
import ShareControlEdit from "../pages/shareControl/ShareControlEdit";
import UserSharePage from "../pages/shareControl/UserSharePage";
import Sharetomeinfo from "../pages/shareControl/Sharetomeinfo";

// Help
import Help from "../pages/help/Help";
import UserGuide from "../pages/help/UserGuide";

// Error Pages
import NotFound from "../pages/errors/NotFound";

import VerificationScreen from "../pages/auth/VerificationScreen";
import OTPVerification from "../pages/auth/OTPVerification";
import HierarchySetup from "../pages/hierarchy/Hierarchy";
import ManageHierarchy from "../pages/hierarchy/manageHierarchy";
import RouterList_Screen from "../pages/router/screens/router_list_screen";
import LinkDevice from "../pages/linkDevice/link_device";
import ActiveDuration_Statistics from "../pages/statistics/screens/active_duration_statistics";

// Device Management
import Devices from "../pages/devices/Devices";
import DeviceDetails from "../pages/devices/DeviceDetails";
import DeviceAnalytics from "../pages/devices/DeviceAnalytics";
import DeviceSettings from "../pages/devices/DeviceSettings";
import UnlinkedDevices from "../pages/devices/UnlinkedDevices";
import HierarchyHome from "../pages/hierarchy/HierarchyHome";
import SwitchInfo from "../pages/switches/SwitchesInfo";
import SwitchInfoScreen from "../pages/switches/SwitchesInfo";
import Firmware_Screen from "../pages/firmware/firmware";
import SceneList_Screen from "../pages/scene/screens/sceneList";
import SceneView_Screen from "../pages/scene/screens/sceneView";
import SceneAddEdit_Screen from "../pages/scene/screens/sceneAddEdit";
import IBMS_DashboardScreen from "../pages/ibms_dashboard/ibms_dashboard_screen";
import CostSavings from "../pages/home/Costsavings";
import DeviceMonitoringScreen from "../pages/home/DeviceMonitoring";
import RecentAlertsScreen from "../pages/home/RecentAlerts";
import Firmware_Screen_New from "../pages/firmware/firmware_new";

const LoggedInStack = () => {
	return (
		<Routes>
			{/* Main Layout wrapper for authenticated routes */}
			<Route path={ROUTE_PATHS.VERIFICATION} element={<VerificationScreen />} />
			<Route path={ROUTE_PATHS.OTP_VERIFICATION} element={<OTPVerification />} />
			{/* <Route element={<MainLayout showSidebar={false} />}>
				<Route path={ROUTE_PATHS.CREATE_HIERARCHY} element={<HierarchySetup />} />
				<Route path={ROUTE_PATHS.MANAGE_HIERARCHY} element={<ManageHierarchy />} />
			</Route> */}

			<Route element={<MainLayout showSidebar={true} />}>
				{/* Default redirect to home */}
				<Route path="/" element={<Navigate to={ROUTE_PATHS.HOME} replace />} />
				<Route path={ROUTE_PATHS.OTP_VERIFICATION} element={<OTPVerification />} />
				{/* Dashboard & Home */}
				<Route path={ROUTE_PATHS.HOME} element={<Home />} />
				{/* <Route path={ROUTE_PATHS.DASHBOARD} element={<Dashboard />} /> */}
				<Route path={ROUTE_PATHS.COST_SAVINGS} element={<CostSavings />} />
				<Route path={ROUTE_PATHS.RECENT_ALERTS} element={<RecentAlertsScreen />} />
				<Route path={ROUTE_PATHS.DEVICE_MONITORING} element={<DeviceMonitoringScreen />} />
				<Route path={ROUTE_PATHS.BMS_Dashboard} element={<BMSDashboard />} />
				<Route path={ROUTE_PATHS.IBMS_Dashboard} element={<IBMS_DashboardScreen />} />

				<Route path={ROUTE_PATHS.SHARE_CONTROL} element={<ShareControl />} />
				<Route path={ROUTE_PATHS.SHARE_CONTROL_EDIT} element={<ShareControlEdit />} />
				<Route path={ROUTE_PATHS.SHARE_CONTROL_PAGE} element={<UserSharePage />} />
				<Route path={ROUTE_PATHS.SHARE_TO_ME_INFO} element={<Sharetomeinfo />} />
				{/* <Route path={ROUTE_PATHS.SHARE_CONTROL_REMOVE} element={<ShareControl />} /> */}
				{/* Hierarchy Management */}

				{/* <Route path={ROUTE_PATHS.CREATE_HIERARCHY} element={<HierarchySetup />} />
				<Route path={ROUTE_PATHS.MANAGE_HIERARCHY} element={<ManageHierarchy />} /> */}
				{/* Device Management */}
				<Route path={ROUTE_PATHS.DEVICES} element={<Devices />} />
				<Route path={ROUTE_PATHS.LINK_DEVICE} element={<LinkDevice />} />
				<Route path={ROUTE_PATHS.DEVICE_DETAILS} element={<DeviceDetails />} />
				<Route path={ROUTE_PATHS.DEVICE_ANALYTICS} element={<DeviceAnalytics />} />
				<Route path={ROUTE_PATHS.DEVICE_SETTINGS} element={<DeviceSettings />} />
				<Route path={ROUTE_PATHS.UNLINKED_DEVICES} element={<UnlinkedDevices />} />
				{/* Hierarchy Management */}
				<Route path={ROUTE_PATHS.HIERARCHY_HOME} element={<HierarchyHome />} />
				<Route path={ROUTE_PATHS.CREATE_HIERARCHY} element={<HierarchySetup />} />
				<Route path={ROUTE_PATHS.MANAGE_HIERARCHY} element={<ManageHierarchy />} />

				{/* Statistics & Analytics */}
				<Route path={ROUTE_PATHS.STATISTICS} element={<Statistics />} />
				<Route path={ROUTE_PATHS.ACTIVE_DURATION} element={<ActiveDuration_Statistics />} />

				{/* Router Configuration */}
				<Route path={ROUTE_PATHS.ROUTER_LIST} element={<RouterList_Screen />} />

				{/*Scene */}
				<Route path={ROUTE_PATHS.SCENELIST} element={<SceneList_Screen />} />
				<Route path={ROUTE_PATHS.SCENE_CREATE} element={<SceneAddEdit_Screen />} />
				<Route path={ROUTE_PATHS.SCENE_VIEW} element={<SceneView_Screen />} />
				<Route path={ROUTE_PATHS.SCENE_EDIT} element={<SceneAddEdit_Screen />} />

				{/* Settings & Profile */}
				<Route path={ROUTE_PATHS.SETTINGS} element={<Settings />} />
				{/* <Route path={ROUTE_PATHS.FIRMWARE} element={<Firmware_Screen />} /> */}
				<Route path={ROUTE_PATHS.FIRMWARE} element={<Firmware_Screen_New />} />
				<Route path={ROUTE_PATHS.PROFILE} element={<Profile />} />
				{/* Switches & Smart Panel */}
				<Route path={ROUTE_PATHS.SWITCHES} element={<Switches />} />
				<Route path={ROUTE_PATHS.SWITCH_INFO} element={<SwitchInfoScreen />} />
				<Route path={ROUTE_PATHS.SMART_PANEL} element={<SmartPanel />} />
				{/* Scheduler */}
				<Route path={ROUTE_PATHS.SCHEDULES} element={<Schedules />} />
				{/* Help */}
				<Route path={ROUTE_PATHS.HELP} element={<Help />} />
				<Route path={ROUTE_PATHS.USER_GUIDE} element={<UserGuide />} />
				{/* 404 - Not Found */}
				<Route path="*" element={<NotFound />} />
			</Route>
		</Routes>
	);
};

export default LoggedInStack;
