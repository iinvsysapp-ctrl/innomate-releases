/**
 * App Component
 * Main application wrapper with routing
 */

import { useEffect } from "react";
import CONFIG from "./constant";
import { app } from "./firebase";
import RouterStack from "./routes/RouterStack";

function App() {
	useEffect(() => {
		console.log("Firebase app initialized:", app.name);
		console.log("API URL:", CONFIG.BASEURL);
	}, []);

	return <RouterStack />;
}

export default App;
