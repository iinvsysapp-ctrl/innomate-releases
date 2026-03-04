/**
 * App Component
 * Main application wrapper with routing
 */

import { useEffect } from "react";
import CONFIG from "./constant";
import { storage } from "@packages/shared";
import RouterStack from "./routes/RouterStack";
import { socketIntialize_Func } from "./InstantSocket/InstantSocketIntialize";
import EventEmitter from "./InstantSocket/eventEmitterStore";
import { saveConsole } from "@packages/shared/src/commonService/applicationLog";
// import { storage } from "@packages/shared";

function App() {
	useEffect(() => {
		// Initialize socket connection when home loads

		saveConsole("info", "web", "App.jsx", "Initializing socket connection for common uses");
		socketIntialize_Func();

		// Listen for multi-session termination event to force logout
		const handleMultiSessionTermination = (data) => {
			console.log("Multi-session termination triggered, logging out...", data);

			// Clear all stored auth data

			storage.multiRemove(["userToken", "session_id", "user_id", "socket_id"]);

			// Redirect to login page
			alert(
				data?.message ||
					"Your session has been terminated because you logged in from another device.",
			);
			// Use hash-based navigation in Electron (file:// protocol)
			if (window.electronAPI?.isElectron) {
				window.location.hash = "#/login";
			} else {
				window.location.href = "/login";
			}
		};

		EventEmitter.on("multi_session_termination", handleMultiSessionTermination);

		return () => {
			EventEmitter.off("multi_session_termination", handleMultiSessionTermination);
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
