/**
 * API Configuration
 * Base API setup and interceptors
 */

import CONFIG from '../constant';

const API_BASE_URL = CONFIG.BASEURL;

/**
 * Generic fetch wrapper with authentication
 */
export const apiCall = async (endpoint, options = {}) => {
	const token = localStorage.getItem('auth_token');

	const config = {
		...options,
		headers: {
			'Content-Type': 'application/json',
			...(token && { Authorization: `Bearer ${token}` }),
			...options.headers,
		},
	};

	const response = await fetch(`${API_BASE_URL}${endpoint}`, config);

	if (!response.ok) {
		const error = await response.json().catch(() => ({}));
		throw new Error(error.message || 'API request failed');
	}

	return response.json();
};

/**
 * GET request
 */
export const get = (endpoint, options = {}) => {
	return apiCall(endpoint, { ...options, method: 'GET' });
};

/**
 * POST request
 */
export const post = (endpoint, data, options = {}) => {
	return apiCall(endpoint, {
		...options,
		method: 'POST',
		body: JSON.stringify(data),
	});
};

/**
 * PUT request
 */
export const put = (endpoint, data, options = {}) => {
	return apiCall(endpoint, {
		...options,
		method: 'PUT',
		body: JSON.stringify(data),
	});
};

/**
 * DELETE request
 */
export const del = (endpoint, options = {}) => {
	return apiCall(endpoint, { ...options, method: 'DELETE' });
};

export default { get, post, put, del };
