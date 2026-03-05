import mobileTheme from "./mobile";
import baseTheme from "./base";

export { ThemeProvider } from "./constants/ThemeProvider.native";
const theme = {
	mobile: mobileTheme,
	default: baseTheme,
};

export default theme;

// Re-export everything consumers might need
export * from "./constants";
export { light, dark } from "./base/colors";
export { setDimensions, getDimensions } from "./base/responsive";
