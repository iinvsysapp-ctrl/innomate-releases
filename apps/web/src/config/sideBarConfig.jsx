import { ManageHierarchyIcon } from "@packages/shared";
import { ROUTE_PATHS } from "../routes/routePaths";
// import { HierarchyIcon } from "@packages/shared";
import HomeIcon from "./svg/HomeIcon";
import DeviceIcon from "./svg/DevicesIcon";
import StatisticsIcon from "./svg/Statistics";
import HierarchyIcon from "./svg/Hierarchy";
import SceneIcon from "./svg/Scene";
import AlertIcon from "./svg/Alerts";
import SettingsIcon from "./svg/Settings";
import BMSIcon from "./svg/BMSIcon";
import { RouterIcon } from "../pages/router/screens/router_list_screen";
import { TbBuildingFactory2 } from "react-icons/tb";

export const navItems = [
	{
		label: "Home",
		icon: <HomeIcon />,
		path: ROUTE_PATHS.HOME,
		matchPaths: [
			ROUTE_PATHS.HOME,
			ROUTE_PATHS.SHARE_CONTROL,
			ROUTE_PATHS.SHARE_CONTROL_EDIT,
			ROUTE_PATHS.SHARE_CONTROL_PAGE,
			ROUTE_PATHS.SHARE_TO_ME_INFO,
		],
	},
	{
		label: "Devices",
		icon: <DeviceIcon />,
		path: ROUTE_PATHS.DEVICES,
		matchPaths: [
			ROUTE_PATHS.DEVICES,
			ROUTE_PATHS.DEVICE_SETTINGS,
			ROUTE_PATHS.SWITCHES,
			ROUTE_PATHS.SWITCH_INFO,
			ROUTE_PATHS.ACTIVE_DURATION,
			ROUTE_PATHS.FIRMWARE,
		],
	},
	{
		label: "Statistics",
		icon: <StatisticsIcon />,
		path: ROUTE_PATHS.STATISTICS,
		matchPaths: [ROUTE_PATHS.STATISTICS],
	},
	{
		label: "Hierarchy",
		icon: <HierarchyIcon />,
		path: ROUTE_PATHS.MANAGE_HIERARCHY,
		matchPaths: [ROUTE_PATHS.CREATE_HIERARCHY, ROUTE_PATHS.MANAGE_HIERARCHY],
	},
	{
		label: "Scene",
		icon: <SceneIcon />,
		path: ROUTE_PATHS.SCENELIST,
		matchPaths: [
			ROUTE_PATHS.SCENELIST,
			ROUTE_PATHS.SCENE_CREATE,
			ROUTE_PATHS.SCENE_VIEW,
			ROUTE_PATHS.SCENE_EDIT,
		],
	},
	{
		label: "Settings",
		icon: <SettingsIcon />,
		path: ROUTE_PATHS.SETTINGS,
		matchPaths: [ROUTE_PATHS.SETTINGS, ROUTE_PATHS.USER_GUIDE],
	},
	{
		label: "Router Configuration",
		icon: <RouterIcon />,
		path: ROUTE_PATHS.ROUTER_LIST,
		matchPaths: [ROUTE_PATHS.ROUTER_LIST],
	},
];
