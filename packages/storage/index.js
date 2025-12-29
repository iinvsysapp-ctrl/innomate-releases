let adapter;

export const setStorageAdapter = (a) => {
	adapter = a;
};

export const storage = {
	getItem: (key) => adapter.getItem(key),
	setItem: (key, value) => adapter.setItem(key, value),
	removeItem: (key) => adapter.removeItem(key),
};
