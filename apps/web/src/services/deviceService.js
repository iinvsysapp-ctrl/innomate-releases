/**
 * Device Service
 * Device related API calls
 */

import { get, post, put, del } from './api';

export const deviceService = {
	/**
	 * Get all devices
	 */
	getDevices: async () => {
		// TODO: Update endpoint
		return get('/devices');
	},

	/**
	 * Get device by ID
	 */
	getDevice: async (deviceId) => {
		// TODO: Update endpoint
		return get(`/devices/${deviceId}`);
	},

	/**
	 * Add new device
	 */
	addDevice: async (deviceData) => {
		// TODO: Update endpoint
		return post('/devices', deviceData);
	},

	/**
	 * Update device
	 */
	updateDevice: async (deviceId, deviceData) => {
		// TODO: Update endpoint
		return put(`/devices/${deviceId}`, deviceData);
	},

	/**
	 * Delete device
	 */
	deleteDevice: async (deviceId) => {
		// TODO: Update endpoint
		return del(`/devices/${deviceId}`);
	},

	/**
	 * Get device analytics
	 */
	getDeviceAnalytics: async (deviceId, params = {}) => {
		// TODO: Update endpoint
		const queryString = new URLSearchParams(params).toString();
		return get(`/devices/${deviceId}/analytics?${queryString}`);
	},

	/**
	 * Control device (on/off, etc.)
	 */
	controlDevice: async (deviceId, action) => {
		// TODO: Update endpoint
		return post(`/devices/${deviceId}/control`, action);
	},
};

export default deviceService;
