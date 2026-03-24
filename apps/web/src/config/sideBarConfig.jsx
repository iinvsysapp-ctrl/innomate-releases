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

export const navItems = [
	{ label: "Home", icon: <HomeIcon />, path: "/home" },
	{ label: "Devices", icon: <DeviceIcon />, path: "/devices" },
	{ label: "Statistics", icon: <StatisticsIcon />, path: ROUTE_PATHS.STATISTICS },
	{ label: "Hierarchy", icon: <HierarchyIcon />, path: "/system-health" },
	{ label: "Scene", icon: <SceneIcon />, path: "/system-health" },
	{ label: "Alerts", icon: <AlertIcon />, path: "/system-health" },
	{ label: "Settings", icon: <SettingsIcon />, path: "/system-health" },
	{ label: "Hierarchy", icon: ManageHierarchyIcon, path: ROUTE_PATHS.MANAGE_HIERARCHY },
];
