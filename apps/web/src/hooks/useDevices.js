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
		// Optimistic: add a placeholder; roll back on error
		const tempId = `temp_${Date.now()}`;
		const optimistic = { ...deviceData, id: tempId };
		setDevices((prev) => [...prev, optimistic]);
		try {
			const newDevice = await deviceService.addDevice(deviceData);
			setDevices((prev) => prev.map((d) => (d.id === tempId ? newDevice : d)));
			return newDevice;
		} catch (err) {
			setDevices((prev) => prev.filter((d) => d.id !== tempId));
			setError(err.message);
			throw err;
		}
	};

	const updateDevice = async (deviceId, deviceData) => {
		const previous = devices.find((d) => d.id === deviceId);
		setDevices((prev) => prev.map((d) => (d.id === deviceId ? { ...d, ...deviceData } : d)));
		try {
			const updated = await deviceService.updateDevice(deviceId, deviceData);
			setDevices((prev) => prev.map((d) => (d.id === deviceId ? updated : d)));
			return updated;
		} catch (err) {
			// Roll back to previous state
			if (previous) {
				setDevices((prev) => prev.map((d) => (d.id === deviceId ? previous : d)));
			}
			setError(err.message);
			throw err;
		}
	};

	const deleteDevice = async (deviceId) => {
		const previous = devices.find((d) => d.id === deviceId);
		setDevices((prev) => prev.filter((d) => d.id !== deviceId));
		try {
			await deviceService.deleteDevice(deviceId);
		} catch (err) {
			// Roll back
			if (previous) {
				setDevices((prev) => [...prev, previous]);
			}
			setError(err.message);
			throw err;
		}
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
