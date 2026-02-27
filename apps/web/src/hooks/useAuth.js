/**
 * useAuth Hook
 * Authentication state and methods
 */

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
	const userState = useSelector((state) => state.application_state);

	const isAuthenticated = !!(storage.getItem("auth_token") && storage.getItem("user_id"));

	useEffect(() => {
		checkAuth();
	}, []);

	const checkAuth = async () => {
		setIsLoading(true);
		try {
			if (isAuthenticated) {
				// const userData = await authService.getCurrentUser();
				// setUser(userData);
			}
		} catch (error) {
			logout();
		} finally {
			setIsLoading(false);
		}
	};

	const login = async (credentials) => {
		const response = await authService.login(credentials);
		storage.setItem("auth_token", response.token);
		storage.setItem("user_id", response.userId);
		setUser(response.user);
		navigate(ROUTE_PATHS.HOME);
		return response;
	};

	const logout = async () => {
		await authService.logout();
		storage.removeItem("auth_token");
		storage.removeItem("user_id");
		setUser(null);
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
