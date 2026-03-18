import { ManageHierarchyIcon } from "@packages/shared";
import { ROUTE_PATHS } from "../routes/routePaths";

export const navItems = [
	{ label: "Smart Buildings", icon: ManageHierarchyIcon, path: "/smart-buildings" },
	{ label: "Reports", icon: ManageHierarchyIcon, path: "/system-health" },
	{ label: "Settings", icon: ManageHierarchyIcon, path: "/system-health" },
	{ label: "Hierarchy", icon: ManageHierarchyIcon, path: ROUTE_PATHS.MANAGE_HIERARCHY },
];
