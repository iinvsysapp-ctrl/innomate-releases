/**
 * useDevices Hook
 * Device data fetching and management
 */

import { useState, useEffect, useCallback } from 'react';
import { deviceService } from '../services';

export const useDevices = () => {
	const [devices, setDevices] = useState([]);
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState(null);

	const fetchDevices = useCallback(async () => {
		setIsLoading(true);
		setError(null);
		try {
			const data = await deviceService.getDevices();
			setDevices(data);
		} catch (err) {
			setError(err.message);
		} finally {
			setIsLoading(false);
		}
	}, []);

	const addDevice = async (deviceData) => {
		const newDevice = await deviceService.addDevice(deviceData);
		setDevices((prev) => [...prev, newDevice]);
		return newDevice;
	};

	const updateDevice = async (deviceId, deviceData) => {
		const updated = await deviceService.updateDevice(deviceId, deviceData);
		setDevices((prev) =>
			prev.map((d) => (d.id === deviceId ? updated : d))
		);
		return updated;
	};

	const deleteDevice = async (deviceId) => {
		await deviceService.deleteDevice(deviceId);
		setDevices((prev) => prev.filter((d) => d.id !== deviceId));
	};

	const controlDevice = async (deviceId, action) => {
		return deviceService.controlDevice(deviceId, action);
	};

	useEffect(() => {
		fetchDevices();
	}, [fetchDevices]);

	return {
		devices,
		isLoading,
		error,
		fetchDevices,
		addDevice,
		updateDevice,
		deleteDevice,
		controlDevice,
	};
};

export default useDevices;
