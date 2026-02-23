/**
 * App Component
 * Main application wrapper with routing
 */

import { useEffect } from "react";
import CONFIG from "./constant";
import RouterStack from "@routes/RouterStack";
import useSocket from "@packages/shared/src/web-desktop/hooks/useSocket";
import socket from "@packages/shared/src/web-desktop/instantSocket/socket";
import { storage } from "@packages/shared/src/storage";

function App() {
	socket.connect();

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
		// socketInitialize_Func();
		console.log(CONFIG);
		console.error(getSocketInfo());
		storage.setItem("app", "innomate");
		storage.getItem("app").then((value) => {
			console.warn("storage value", value);
		});
	}, []);

	return <RouterStack />;
}

export default App;
