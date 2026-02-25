/**
 * App Component
 * Main application wrapper with routing
 */

import { useEffect } from "react";
import CONFIG from "./constant";
import { storage } from "@packages/shared/src/storage";
import RouterStack from "./routes/RouterStack";
import { socketIntialize_Func } from "./InstantSocket/InstantSocketIntialize";
import EventEmitter from "./InstantSocket/eventEmitterStore";
// import socket from "./InstantSocket/socket";

function App() {
	// const socketInitialize_Func = () => {
	// 	socket.connect();
	// 	// Check if currently connected
	// 	console.log("Is connected?", socket.connected);
	// 	console.log("Socket ID:", socket.id);
	// 	console.log("Socket active:", socket.active);
	// };

	const getSocketInfo = () => {
		return socket.id || "";
	};
	// const user_id = localStorage.getItem("user_id") || "";

	// const handleForceLogout = (reason) => {
	// 	// Clear Redux/Zustand auth state here
	// 	// Then redirect
	// 	alert(`You were logged out: ${reason}`);
	// 	window.location.href = "/login";
	// };

	// useSocket({
	// 	user_id,
	// 	onForceLogout: handleForceLogout,
	// 	// onSessionUpdated: handleSessionUpdated,
	// });
	useEffect(() => {
		// Initialize socket connection when home loads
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

		// Cleanup: remove listener when unmounting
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
			console.warn("storage value", value);
		});
	}, []);

	return <RouterStack />;
}

export default App;
