import { PRIMARY, SECONDARY } from "../../../config/theme";
import { PRODUCT_TYPE } from "../../../constants";
export const ADDDEVICE_ANIMATION_PATH = {
	car_searching:
		PRODUCT_TYPE === "5"
			? require("../../commonAssets/lottie/searching.json")
			: require("../../commonAssets/lottie/car-searching.json"),
	search_icon:
		PRODUCT_TYPE === "5"
			? require("../../commonAssets/lottie/search.json")
			: require("../../commonAssets/lottie/search-icon.json"),
	mobile_search: require("../../commonAssets/lottie/search-animation.json"),
	waitingTime_red:
		PRODUCT_TYPE === "5"
			? require("../../commonAssets/lottie/waitingTime.json")
			: require("../../commonAssets/lottie/waitingTime-red.json"),
	dataTransfer:
		PRODUCT_TYPE === "5"
			? require("../../commonAssets/lottie/dataTransfering.json")
			: require("../../commonAssets/lottie/dataTransfer.json"),
};

export const ADDDEVICE_ANIMATION_FILTERS = {
	car_searching: [
		{
			keypath: "Shape Layer 1",
			color: PRIMARY,
		},
		{
			keypath: "Shape Layer 2",
			color: PRIMARY,
		},
		{
			keypath: "Shape Layer 3",
			color: PRIMARY,
		},
		{
			keypath: "Shape Layer 4",
			color: PRIMARY,
		},
	],
	search_icon: [
		{
			keypath: "Layer 1/search Outlines",
			color: PRIMARY,
		},
		{
			keypath: "Layer 2/search Outlines",
			color: SECONDARY,
		},
	],
	mobile_search: [
		{
			keypath: "Shape Layer 1",
			color: PRIMARY,
		},
		{
			keypath: "Shape Layer 2",
			color: SECONDARY,
		},
	],
};

export const ADDEVICE_ANIMATION = {};
