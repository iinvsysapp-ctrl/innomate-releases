import { BrowserRouter } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import OpenStack from "./OpenStack";
import LoggedInStack from "./LoggedInStack";
import LoadingScreen from "../components/common/LoadingScreen";
import { storage } from "@packages/shared";

const RouterStack = () => {
	const [isLoading, setIsLoading] = useState(true);
	const [isAuthenticated, setIsAuthenticated] = useState(false);

	// Get auth state from Redux
	const token = useSelector((state) => state.user_state.user_token);
	// const user_id = useSelector((state) => state.user_state.user_id);

	useEffect(() => {
		// Check authentication status
		const checkAuth = async () => {
			const authToken = await storage.getItem("userToken");
			// const userId = localStorage.getItem("user_id");
			// const userId = localStorage.getItem("user_id");
			// console.log("Checking authentication status:", { authToken, userId, token });
			console.log("Checking authentication status:", authToken, token);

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
		<BrowserRouter>
			{/* Toast Notifications */}
			<Toaster
				position="top-center"
				reverseOrder={false}
				gutter={12}
				toastOptions={{
					// Default options
					duration: 3000,
					style: {
						background: "#363636",
						color: "#fff",
					},

					// Default options for specific types
					success: {
						duration: 3000,
						theme: {
							primary: "#4CAF50",
							secondary: "#fff",
						},
						style: {
							background: "#4CAF50",
							color: "#fff",
							border: "none",
							borderRadius: "8px",
							boxShadow: "0 4px 12px rgba(76, 175, 80, 0.15)",
						},
						iconTheme: {
							primary: "#fff",
							secondary: "#4CAF50",
						},
					},

					error: {
						duration: 3000,
						theme: {
							primary: "#F44336",
							secondary: "#fff",
						},
						style: {
							background: "#F44336",
							color: "#fff",
							border: "none",
							borderRadius: "8px",
							boxShadow: "0 4px 12px rgba(244, 67, 54, 0.15)",
						},
						iconTheme: {
							primary: "#fff",
							secondary: "#F44336",
						},
					},

					loading: {
						duration: Infinity,
						style: {
							background: "#2196F3",
							color: "#fff",
							border: "none",
							borderRadius: "8px",
							boxShadow: "0 4px 12px rgba(33, 150, 243, 0.15)",
						},
					},
				}}
			/>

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
		</BrowserRouter>
	);
};

export default RouterStack;
