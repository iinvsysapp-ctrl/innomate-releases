/**
 * App Component
 * Main application wrapper with routing
 */

import { useEffect } from "react";
import CONFIG from "./constant";
import { app, generateFCMToken, onMessageListener } from "./firebase";
import RouterStack from "@routes/RouterStack";
// import { socketIntialize_Func } from "@socket/InstantSocketIntialize";

function App() {
	// useEffect(() => {
	// 	console.log("Firebase app initialized:", app.name);
	// 	console.log("API URL:", CONFIG);

	// 	// socketIntialize_Func();
	// }, []);

	return <RouterStack />;
}

export default App;
