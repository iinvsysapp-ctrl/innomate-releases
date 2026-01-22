import { MENUSELETECTCOLOR, MENUUNSELECTEDCOLOR } from "../config/theme.js";
import AboutUs from "../svgComponents/AboutUs.js";
import CameraFillIcon from "../svgComponents/CameraIcon.js";
import ClearFilledIcon from "../svgComponents/ClearIcon.js";
import Dashboard from "../svgComponents/DashBoard.js";
import DoorAccessFillIcon from "../svgComponents/DoorAccess.js";
import FAQ from "../svgComponents/FAQ.js";
import Settings from "../svgComponents/Settings.js";
import ShareFilledIcon from "../svgComponents/ShareIcon.js";
import Statistics from "../svgComponents/Statistics.js";
import UserManual from "../svgComponents/UserManual.js";

export const menuItems = (id, colorCode, state) => {
	return [
		{
			id: 1,
			name: "Dashboard",
			icon: <Dashboard color={1 == id ? MENUSELETECTCOLOR : MENUUNSELECTEDCOLOR} />,
			state: 1 == id ? state : false,
			route: "/",
		},
		{
			id: 2,
			name: "Statistics",
			icon: <Statistics color={2 == id ? MENUSELETECTCOLOR : MENUUNSELECTEDCOLOR} />,
			state: 2 == id ? state : false,
			route: "/statistics",
		},

		//   {
		//    id: 3,
		//    name: "Settings",
		//    icon: <Settings color={3 == id ? MENUSELETECTCOLOR : MENUUNSELECTEDCOLOR} />,
		//    state: 3 == id ? state : false,
		//    route: "/",
		//   },
		//   {
		//    id: 4,
		//    name: "About Us",
		//    icon: <AboutUs color={4 == id ? MENUSELETECTCOLOR : MENUUNSELECTEDCOLOR} />,
		//    state: 4 == id ? state : false,
		//    route: "/",
		//   },
		//   {
		//    id: 5,
		//    name: "Camera",
		//    icon: <CameraFillIcon color={5 == id ? MENUSELETECTCOLOR : MENUUNSELECTEDCOLOR} />,
		//    state: 5 == id ? state : false,
		//    route: "/",
		//   },
		//   {
		//    id: 6,
		//    name: "Door Access",
		//    icon: <DoorAccessFillIcon color={6 == id ? MENUSELETECTCOLOR : MENUUNSELECTEDCOLOR} />,
		//    state: 6 == id ? state : false,
		//    route: "/",
		//   },
		{
			id: 7,
			name: "Share Logs",
			icon: <ShareFilledIcon color={7 == id ? MENUSELETECTCOLOR : MENUUNSELECTEDCOLOR} />,
			state: 7 == id ? state : false,
			route: "/",
		},
		{
			id: 8,
			name: "Clear Logs",
			icon: <ClearFilledIcon color={8 == id ? MENUSELETECTCOLOR : MENUUNSELECTEDCOLOR} />,
			state: 8 == id ? state : false,
			route: "/",
		},
	];
};
