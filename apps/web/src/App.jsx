/**
 * App Component
 * Main application wrapper with routing
 */

import { useEffect } from "react";
import CONFIG from "./constant";
import RouterStack from "@routes/RouterStack";
// import { socketIntialize_Func } from "@socket/InstantSocketIntialize";

function App() {
	useEffect(() => {
		// socketIntialize_Func();
	}, []);

	return <RouterStack />;
}

export default App;
