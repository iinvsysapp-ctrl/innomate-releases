// shared/src/dashboard/utils/visibilityListener.js

export const isVisible = () => {
	return document.visibilityState === "visible";
};

export const addVisibilityListener = (callback) => {
	const handler = () => callback(document.visibilityState === "visible");
	document.addEventListener("visibilitychange", handler);
	return () => document.removeEventListener("visibilitychange", handler);
};
