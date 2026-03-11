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
import GlobalCustomDialog from "./components/PopUpComponent/popupComponent.jsx";

function App() {
	useEffect(() => {
		// Initialize socket connection when home loads

		saveConsole("info", "web", "App.jsx", "Initializing socket connection for common uses");
		socketIntialize_Func();

		// Listen for multi-session termination event to force logout
		const handleMultiSessionTermination = (data) => {
			console.log("Multi-session termination triggered, logging out...", data);

			// Clear all stored auth data
			localStorage.removeItem("user_token");
			localStorage.removeItem("session_id");
			localStorage.removeItem("user_id");
			localStorage.removeItem("socket_id");

			// Redirect to login page
			alert(
				data?.message ||
					"Your session has been terminated because you logged in from another device.",
			);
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
