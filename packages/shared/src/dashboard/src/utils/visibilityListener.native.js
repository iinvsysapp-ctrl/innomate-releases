// shared/src/dashboard/utils/visibilityListener.native.js

import { AppState } from "react-native";

export const isVisible = () => true;

export const addVisibilityListener = (callback) => {
	const sub = AppState.addEventListener("change", (nextState) => {
		callback(nextState === "active");
	});
	return () => sub.remove();
};
