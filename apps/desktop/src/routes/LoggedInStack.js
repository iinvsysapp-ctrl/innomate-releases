import React, { useEffect, useState } from "react";
import { Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import Home from "../screen/home.js";
import Statistics from "../screen/statistics.js";
import Compartment from "../screen/compartment.js";
import AddField from "../screen/addField.js";
import AddFieldData from "../screen/addFieldData.js";
import AddTitleField from "../components/AddTitleField.js";
import UnlinkedDevice from "../components/UnlinkedDevice.js";
import { useSelector } from "react-redux";
import { getApiCall } from "../auth/Api.js";
import AnimationComponent from "../components/LottieLoader.js";
import SmartPanel_DeviceComponent from "../screen/SmartPanel_DeviceScreen.js";
import { InitialRoute } from "./InitialRouter.js";
import SwitchesComponent from "../screen/SwitchesComponent.js";
import DeviceAnalytics from "../screen/DeviceAnalytics.js";

const LoggedStack = ({ applicationState, render }) => {
	const [titleExists, setTitleExists] = useState(null);

	const user_id = useSelector((state) => state.user_state.user_id);
	const [reloadChecked, setReloadChecked] = useState(false);
	const navigate = useNavigate();
	const location = useLocation();
	useEffect(() => {
		const navType =
			performance?.getEntriesByType("navigation")?.[0]?.type ||
			(performance?.navigation?.type === 1 ? "reload" : "navigate");

		if (navType === "reload" && location.pathname !== "/") {
			navigate("/home", { replace: true });
		}

		setReloadChecked(true);
	}, []);

	useEffect(() => {
		const fetchTitle = async () => {
			try {
				const response = await getApiCall({}, `/web/users/getTitle?userId=${user_id}&name=Title`);

				console.log("response..........titlelogin", response);

				const locations = response?.locations || response?.body?.locations;

				if (Array.isArray(locations) && locations.length > 0) {
					setTitleExists(true); // Go to Home
				}
				if (response.statusCode === 404) {
					console.warn("No title locations found or malformed response.", response);
					setTitleExists(false); // Go to AddField
				}
			} catch (error) {
				console.error("Error fetching title:", error);
				setTitleExists(null);
			}
		};

		if (user_id) fetchTitle();
	}, [user_id]);
	if (!reloadChecked) {
		return <AnimationComponent data={1} />;
	}

	return (
		<Routes>
			<Route
				path="/"
				element={
					<InitialRoute
						applicationState={applicationState}
						render={render}
						titleExists={titleExists}
					/>
				}
			/>

			<Route
				path="/addTitle"
				element={<AddTitleField applicationState={applicationState} render={render} />}
			/>
			<Route
				path="/addData"
				element={<AddFieldData applicationState={applicationState} render={render} />}
			/>
			<Route
				path="/home"
				element={<Home applicationState={applicationState} render={render} />}
			/>
			<Route
				path="/unlinked"
				element={<UnlinkedDevice applicationState={applicationState} render={render} />}
			/>
			<Route
				path="/statistics"
				element={<Statistics applicationState={applicationState} render={render} />}
			/>
			<Route
				path="/compartment"
				element={<Compartment applicationState={applicationState} render={render} />}
			/>
			<Route
				path="/smartDeviceComp"
				element={
					<SmartPanel_DeviceComponent applicationState={applicationState} render={render} />
				}
			/>
			<Route
				path="/Switches"
				element={<SwitchesComponent applicationState={applicationState} render={render} />}
			/>
			<Route
				path="/DeviceAnalytics"
				element={<DeviceAnalytics applicationState={applicationState} render={render} />}
			/>
		</Routes>
	);
};

export default LoggedStack;
