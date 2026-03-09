import { BrowserRouter, HashRouter } from "react-router-dom";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import OpenStack from "./OpenStack";
import LoggedInStack from "./LoggedInStack";
import LoadingScreen from "../components/common/LoadingScreen";
import { setUserId, setUserToken, storage } from "@packages/shared";
import { ToastProvider } from "../components/common/Toast";

// Electron loads production builds via file:// protocol where BrowserRouter
// (HTML5 pushState) cannot work.  HashRouter keeps the route in the URL hash
// which works everywhere.
const isElectron = typeof window !== "undefined" && window.electronAPI?.isElectron;
const Router = isElectron ? HashRouter : BrowserRouter;

const RouterStack = () => {
	const [isLoading, setIsLoading] = useState(true);
	const [isAuthenticated, setIsAuthenticated] = useState(false);
	const dispatch = useDispatch();

	// Get auth state from Redux
	const token = useSelector((state) => state.user_state.user_token);

	// const user_id = useSelector((state) => state.user_state.user_id);

	useEffect(() => {
		// Check authentication status
		const checkAuth = async () => {
			const authToken = await storage.getItem("userToken");
			const userId = await storage.getItem("user_id");
			dispatch(setUserId(userId));
			// const userId = localStorage.getItem("user_id");
			// console.log("Checking authentication status:", { authToken, userId, token });
			// console.log("Checking authentication status:", authToken, token);
			dispatch(setUserToken(authToken));
			setIsAuthenticated(
				authToken != null && authToken !== undefined && authToken !== "" ? true : false,
			);
		};

		checkAuth();

		// Simulate initial loading (splash screen)
		const timer = setTimeout(() => {
			setIsLoading(false);
		}, 2800); // Adjust the duration as needed

		return () => clearTimeout(timer);
	}, [token, isAuthenticated]);

	console.log("Authentication status:", isAuthenticated);

	return (
		<Router>
			<ToastProvider>
				{/* Main Content */}
				{isLoading ? (
					<LoadingScreen />
				) : isAuthenticated ? (
					<div className="app-container authenticated">
						<LoggedInStack />
					</div>
				) : (
					<div className="w-full h-full  overflow-hidden">
						<OpenStack />
					</div>
				)}
			</ToastProvider>
		</Router>
	);
};

export default RouterStack;
