import mobileTheme from "./mobile";
import webTheme from "./web";
import desktopTheme from "./desktop";
import baseTheme from "./base";

const theme = {
	mobile: mobileTheme,
	web: webTheme,
	desktop: desktopTheme,
	default: baseTheme,
};

export default theme;

// Re-export everything consumers might need
export * from "./constants";
export { light, dark } from "./base/colors";
export { setDimensions, getDimensions } from "./base/responsive";
