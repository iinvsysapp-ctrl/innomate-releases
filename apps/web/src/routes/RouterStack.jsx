import { BrowserRouter, HashRouter } from "react-router-dom";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import OpenStack from "./OpenStack";
import LoggedInStack from "./LoggedInStack";
import LoadingScreen from "../components/common/LoadingScreen";
import { setShareScreen, setUserId, setUserToken, storage } from "@packages/shared";
import { ToastProvider } from "../components/common/Toast";
import SetupRedirect from "../pages/setup/SetupRedirect";

// The /setup deep link must be handled before the auth gate (which would
// otherwise bounce unknown routes to /login). It opens the native app or sends
// the user to the app store — it never loads the web app.
const isSetupLink =
	typeof window !== "undefined" && window.location.pathname.startsWith("/setup");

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
	const profileInfo = useSelector((state) => state.user_state.profileInfo);

	// const user_id = useSelector((state) => state.user_state.user_id);

	useEffect(() => {
		// Check authentication status
		const checkAuth = async () => {
			const authToken =
				(await storage.getItem("userToken")) ?? (await storage.getItem("user_token"));
			const userId = await storage.getItem("user_id");
			const sharedScreenRaw = await storage.getItem("SCREEN_SHARED");
			const hasToken =
				typeof authToken === "string" ? authToken.trim() !== "" : Boolean(authToken);
			const hasUserId = typeof userId === "string" ? userId.trim() !== "" : Boolean(userId);

			if (!hasToken || !hasUserId) {
				await storage.multiRemove([
					"userToken",
					"user_token",
					"user_id",
					"session_id",
					"socket_id",
					"SCREEN_SHARED",
				]);
			}

			dispatch(setUserId(hasUserId ? userId : null));
			dispatch(setUserToken(hasToken ? authToken : null));

			const isSharedPayloadObject =
				sharedScreenRaw &&
				typeof sharedScreenRaw === "object" &&
				!Array.isArray(sharedScreenRaw) &&
				Object.keys(sharedScreenRaw).length > 0;

			if (hasToken && hasUserId) {
				if (isSharedPayloadObject) {
					dispatch(setShareScreen(sharedScreenRaw));
				} else {
					const ownerPayload = {
						isSharedScreen: false,
						user_id: profileInfo?._id || userId,
						user_name: profileInfo?.username || profileInfo?.name || "",
						image: profileInfo?.profile_img || "",
					};
					dispatch(setShareScreen(ownerPayload));
					await storage.setItem("SCREEN_SHARED", ownerPayload);
					localStorage.setItem("SCREEN_SHARED", JSON.stringify(ownerPayload));
				}
			} else {
				dispatch(setShareScreen({}));
			}

			setIsAuthenticated(hasToken && hasUserId);
		};

		checkAuth();

		// Simulate initial loading (splash screen)
		const timer = setTimeout(() => {
			setIsLoading(false);
		}, 2800); // Adjust the duration as needed

		return () => clearTimeout(timer);
	}, [token, isAuthenticated, profileInfo, dispatch]);

	console.log("Authentication status:", isAuthenticated);

	// Setup deep link: short-circuit before auth/splash so it works whether or
	// not the user is logged in.
	if (isSetupLink) {
		return <SetupRedirect />;
	}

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
					<div className="w-full h-full">
						<OpenStack />
					</div>
				)}
			</ToastProvider>
		</Router>
	);
};

export default RouterStack;
