/**
 * App Component
 * Main application wrapper with routing
 */

import { useEffect } from "react";
import CONFIG from "./constant";
import { storage, appEventEmitter, socketioIntialize_Func } from "@packages/shared";
import RouterStack from "./routes/RouterStack";
import EventEmitter from "./InstantSocket/eventEmitterStore";
import { saveConsole } from "@packages/shared/src/commonService/applicationLog";
import GlobalCustomDialog from "./components/PopUpComponent/popupComponent.jsx";

function App() {
	useEffect(() => {
		// Initialize socket connection when home loads

		saveConsole("info", "web", "App.jsx", "Initializing socket connection for common uses");

		// Listen for multi-session termination event to force logout
		const handleMultiSessionTermination = (data) => {
			console.log("Multi-session termination triggered, logging out...", data);

			// Clear all stored auth data
			localStorage.removeItem("user_token");
			localStorage.removeItem("session_id");
			localStorage.removeItem("user_id");
			localStorage.removeItem("socket_id");

			const message = data?.message || "Your session has been terminated.";
			window.alert(`Session Terminated\n${message}`);
			window.location.href = "/login";
		};

		socketioIntialize_Func();

		const handleForceLogout = () => {
			storage.multiRemove(["userToken", "session_id", "user_id", "socket_id"]);

			window.alert("Session expired. Please log in again.");
			window.location.href = "/login";
		};

		EventEmitter.on("multi_session_termination", handleMultiSessionTermination);

		return () => {
			EventEmitter.off("multi_session_termination", handleMultiSessionTermination);
		};
	}, []);

	useEffect(() => {
		// socketInitialize_Func();
		console.log(CONFIG);
		// console.error(getSocketInfo());
		storage.setItem("app", "innomate");
		storage.getItem("app").then((value) => {
			// console.warn("storage value", value);
		});
	}, []);

	return (
		<>
			<RouterStack />
			<GlobalCustomDialog />
		</>
	);
}

export default App;
