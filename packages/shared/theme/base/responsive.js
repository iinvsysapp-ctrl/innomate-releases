let currentWidth = 360; // default
let currentHeight = 640;

export const setDimensions = (width, height) => {
	currentWidth = width;
	currentHeight = height;
};

export const getDimensions = () => ({ width: currentWidth, height: currentHeight });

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

/**
 * Pick a value from a map keyed by breakpoint.
 * Falls back: current → md → first value.
 */
const responsive = (values) => {
	const bp = getBreakpoint();
	return values[bp] ?? values.md ?? Object.values(values)[0];
};

/**
 * Scale a base number using a scale map keyed by breakpoint.
 * e.g. scaleValue(16, { xs: 0.85, sm: 0.92, md: 1, lg: 1.08, xl: 1.15 })
 */
const scaleValue = (base, scaleMap) => {
	const bp = getBreakpoint();
	const factor = scaleMap?.[bp] ?? scaleMap?.md ?? 1;
	return Math.round(base * factor);
};

/**
 * Scale a full fontSize object using a responsive scale map.
 * Returns a new object with every value scaled.
 */
const scaleFontSizes = (fontSizes, scaleMap) => {
	const result = {};
	for (const key of Object.keys(fontSizes)) {
		result[key] = scaleValue(fontSizes[key], scaleMap);
	}
	return result;
};

/**
 * Scale button size tokens using a responsive scale map.
 * Only numeric values (height, padding, iconSize) are scaled; fontSize uses typography scale.
 */
const scaleButtonSize = (sizeConfig, scaleMap) => {
	const bp = getBreakpoint();
	const factor = scaleMap?.[bp] ?? scaleMap?.md ?? 1;
	return {
		height: Math.round(sizeConfig.height * factor),
		fontSize: sizeConfig.fontSize, // font scaling handled separately
		paddingHorizontal: Math.round(sizeConfig.paddingHorizontal * factor),
		paddingVertical: Math.round(sizeConfig.paddingVertical * factor),
		iconSize: Math.round(sizeConfig.iconSize * factor),
	};
};

export default {
	setDimensions,
	getDimensions,
	breakpoints,
	getBreakpoint,
	responsive,
	scaleValue,
	scaleFontSizes,
	scaleButtonSize,
};
