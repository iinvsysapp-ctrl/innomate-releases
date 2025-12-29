// src/utils/storageAdapter.native.js
import AsyncStorage from "@react-native-async-storage/async-storage";

export const getStorageItem = async (key) => {
	const value = await AsyncStorage.getItem(key);
	return value ? JSON.parse(value) : null;
};

export const setStorageItem = async (key, value) => {
	await AsyncStorage.setItem(key, JSON.stringify(value));
};

export const removeStorageItem = async (key) => {
	await AsyncStorage.removeItem(key);
};

export const updateStorageItem = async (key, partial) => {
	const existing = (await getStorageItem(key)) || {};
	const updated = { ...existing, ...partial };
	await setStorageItem(key, updated);
	return updated;
};
