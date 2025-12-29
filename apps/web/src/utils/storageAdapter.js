import { setStorageAdapter } from "@repo/storage";

setStorageAdapter({
	getItem: (key) => Promise.resolve(localStorage.getItem(key)),
	setItem: (key, value) => {
		localStorage.setItem(key, value);
		return Promise.resolve();
	},
	removeItem: (key) => {
		localStorage.removeItem(key);
		return Promise.resolve();
	},
});
