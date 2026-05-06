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
	{ label: "Home", icon: <HomeIcon />, path: "/home" },
	{ label: "Devices", icon: <DeviceIcon />, path: ROUTE_PATHS.DEVICES },
	// { label: "BMS Dashboard", icon: <BMSIcon />, path: ROUTE_PATHS.BMS_Dashboard },
	// {
	// 	label: "Industrial Intelligence",
	// 	icon: <TbBuildingFactory2 size={22} color="#6B6B6B" />,
	// 	path: ROUTE_PATHS.IBMS_Dashboard,
	// },
	{ label: "Statistics", icon: <StatisticsIcon />, path: ROUTE_PATHS.STATISTICS },
	{ label: "Hierarchy", icon: <HierarchyIcon />, path: ROUTE_PATHS.MANAGE_HIERARCHY },
	{ label: "Scene", icon: <SceneIcon />, path: ROUTE_PATHS.SCENELIST },
	{ label: "Settings", icon: <SettingsIcon />, path: ROUTE_PATHS.SETTINGS },
	{
		label: "Router Configuration",
		icon: <RouterIcon color={"#6B6B6B"} />,
		path: ROUTE_PATHS.ROUTER_LIST,
	},
];
