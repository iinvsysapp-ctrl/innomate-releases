import debounce from "lodash.debounce";
export const navigateToScreen = (navigateTo, screen) => {
	navigateTo(screen);
};

export const withPreventDoubleClickFunc = (func, delay = 300) => {
	// //console.error("getting into navigate helper");
	return debounce(
		(...args) => {
			func(...args);
		},
		delay,
		{ leading: true, trailing: false },
	);
};

// export const withPreventDoubleClickFunc = (func, delay = 250) => {
// 	let callCount = 0;

// 	return debounce(
// 		(...args) => {
// 			callCount++;
// 			console.log(`ACTUAL FUNCTION CALLED (Call #${callCount}) at`, Date.now());
// 			func(...args);
// 		},
// 		delay,
// 		{ leading: true, trailing: false }
// 	);
// };
