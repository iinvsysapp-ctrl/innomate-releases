import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { authService } from "../services";
import { ROUTE_PATHS } from "../routes/routePaths";
import { storage } from "@packages/shared";

export const useAuth = () => {
	const navigate = useNavigate();
	const dispatch = useDispatch();
	const [isLoading, setIsLoading] = useState(true);
	const [user, setUser] = useState(null);
	const [isAuthenticated, setIsAuthenticated] = useState(false);
	const userState = useSelector((state) => state.application_state);

	useEffect(() => {
		checkAuth();
	}, []);

	const checkAuth = async () => {
		setIsLoading(true);
		try {
			const token = await storage.getItem("user_token");
			const userId = await storage.getItem("user_id");
			setIsAuthenticated(token != null && token !== "" && userId != null && userId !== "");
			if (token) {
				// Optionally, fetch user details: const userData = await authService.getCurrentUser();
				// setUser(userData);
			}
		} catch (error) {
			await logout();
		} finally {
			setIsLoading(false);
		}
	};

	const login = async (credentials) => {
		const response = await authService.login(credentials);
		await storage.setItem("user_token", response.token || response.jwt_token || response);
		if (response.userId) await storage.setItem("user_id", response.userId);
		setUser(response.user || null);
		setIsAuthenticated(true);
		navigate(ROUTE_PATHS.HOME);
		return response;
	};

	const logout = async () => {
		try {
			await authService.logout();
		} catch (e) {
			// ignore service errors during logout
		}
		await storage.removeItem("user_token");
		await storage.removeItem("user_id");
		setUser(null);
		setIsAuthenticated(false);
		navigate(ROUTE_PATHS.LOGIN);
		window.location.reload();
	};

	return {
		user,
		isAuthenticated,
		isLoading,
		login,
		logout,
		checkAuth,
	};
};

export default useAuth;
