// src/utils/storageAdapter.web.js
export const getStorageItem = (key) => {
	const value = localStorage.getItem(key);
	return value ? JSON.parse(value) : null;
};

export const setStorageItem = (key, value) => {
	localStorage.setItem(key, JSON.stringify(value));
};

export const removeStorageItem = (key) => {
	localStorage.removeItem(key);
};

export const updateStorageItem = (key, partial) => {
	const existing = getStorageItem(key) || {};
	const updated = { ...existing, ...partial };
	setStorageItem(key, updated);
	return updated;
};
