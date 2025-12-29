let currentWidth = 360; // default
let currentHeight = 640;

export const setDimensions = (width, height) => {
	currentWidth = width;
	currentHeight = height;
};

const breakpoints = {
	xs: 0,
	sm: 480,
	md: 768,
	lg: 1024,
	xl: 1280,
};

const getBreakpoint = () => {
	const w = currentWidth;
	if (w >= breakpoints.xl) return "xl";
	if (w >= breakpoints.lg) return "lg";
	if (w >= breakpoints.md) return "md";
	if (w >= breakpoints.sm) return "sm";
	return "xs";
};

const responsive = (values) => {
	const bp = getBreakpoint();
	return values[bp] ?? values.md ?? Object.values(values)[0];
};

export default {
	setDimensions,
	breakpoints,
	getBreakpoint,
	responsive,
};
