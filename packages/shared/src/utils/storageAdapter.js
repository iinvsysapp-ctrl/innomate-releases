// src/utils/storageAdapter.js
let memoryStore = {};

export const getStorageItem = (key) => {
	return memoryStore[key] || null;
};

export const setStorageItem = (key, value) => {
	memoryStore[key] = value;
};

export const removeStorageItem = (key) => {
	delete memoryStore[key];
};

export const updateStorageItem = (key, partial) => {
	const existing = memoryStore[key] || {};
	const updated = { ...existing, ...partial };
	memoryStore[key] = updated;
	return updated;
};
