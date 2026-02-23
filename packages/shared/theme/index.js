import mobileTheme from "./mobile";
import webTheme from "./web";
import desktopTheme from "./desktop";
import baseTheme from "./base";

let theme = {
	mobile: mobileTheme,
	web: webTheme,
	desktop: desktopTheme,
	default: baseTheme,
};

export default theme;

export * from "./constants";
