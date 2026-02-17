/**
 * Auth Service
 * Authentication related API calls
 */

import { post, get } from './api';

export const authService = {
	/**
	 * Login user
	 */
	login: async (credentials) => {
		// TODO: Update endpoint
		return post('/auth/login', credentials);
	},

	/**
	 * Register user
	 */
	register: async (userData) => {
		// TODO: Update endpoint
		return post('/auth/register', userData);
	},

	/**
	 * Forgot password
	 */
	forgotPassword: async (email) => {
		// TODO: Update endpoint
		return post('/auth/forgot-password', { email });
	},

	/**
	 * Reset password
	 */
	resetPassword: async (token, password) => {
		// TODO: Update endpoint
		return post('/auth/reset-password', { token, password });
	},

	/**
	 * Verify OTP
	 */
	verifyOTP: async (otp) => {
		// TODO: Update endpoint
		return post('/auth/verify-otp', { otp });
	},

	/**
	 * Logout user
	 */
	logout: async () => {
		localStorage.removeItem('auth_token');
		localStorage.removeItem('user_id');
	},

	/**
	 * Get current user
	 */
	getCurrentUser: async () => {
		// TODO: Update endpoint
		return get('/auth/me');
	},
};

export default authService;
