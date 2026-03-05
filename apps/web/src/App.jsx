/**
 * App Component
 * Main application wrapper with routing
 */

import { useEffect } from "react";
import CONFIG from "./constant";
import { storage, appEventEmitter } from "@packages/shared";
import RouterStack from "./routes/RouterStack";
import { socketIntialize_Func } from "./InstantSocket/InstantSocketIntialize";
import EventEmitter from "./InstantSocket/eventEmitterStore";
import { saveConsole } from "@packages/shared/src/commonService/applicationLog";

function App() {
	useEffect(() => {
		// Initialize socket connection when home loads

		// Listen for multi-session termination event to force logout
		const handleMultiSessionTermination = (data) => {
			console.log("Multi-session termination triggered, logging out...", data);

			// Clear all stored auth data
			storage.multiRemove(["userToken", "session_id", "user_id", "socket_id"]);

			const message = data?.message || "Your session has been terminated.";
			window.alert(`Session Terminated\n${message}`);
			window.location.href = "/login";
		};

		socketIntialize_Func();

		const handleForceLogout = () => {
			storage.multiRemove(["userToken", "session_id", "user_id", "socket_id"]);

			window.alert("Session expired. Please log in again.");
			window.location.href = "/login";
		};

		EventEmitter.on("multi_session_termination", handleMultiSessionTermination);
		appEventEmitter.on("fore_logout_out", handleForceLogout);

		return () => {
			EventEmitter.off("multi_session_termination", handleMultiSessionTermination);
			appEventEmitter.off("fore_logout_out", handleForceLogout);
		};
	}, []);

	// useEffect(() => {
	// 	// socketInitialize_Func();
	// 	console.log(CONFIG);
	// 	// console.error(getSocketInfo());
	// 	storage.setItem("app", "innomate");
	// 	storage.getItem("app").then((value) => {
	// 		console.warn("storage value", value);
	// 	});
	// }, []);

	return <RouterStack />;
}

export default App;
