import { Dimensions, Appearance } from "react-native";
export const { width, height } = Dimensions.get("window");
const colorScheme = Appearance.getColorScheme();
let color = "#AE8E64";

export const ITEM_WIDTH = width * 0.6;
export const isDarkMode = colorScheme === "dark";
export const textColor = "rgba(0, 0, 0, 1)";
export const descriptionColor = "rgba(0, 0, 0, 0.8)";
export const infoColor = "black";
export const SPACING = 12;
export const ICON_SIZE = 40;
export const FONT_LARGE = 20;
export const PRIMARY = color;
export const SECONDARY = "rgba(203, 175, 135, 1)";
export const PADDING = 15;
export const MARGIN = 15;
export const APP_NAME = "innomate";
export const DEVICE_NAME = "innomate";
export const DEVICE_NAME1 = "AC";
export const SECONDARY_COLOR = "#202020";
export const COLORED_TEXT = color;
export const BUTTON_BACKGROUND_COLOR = "#AE8E64";
export const BUTTON_BORDER_COLOR = color;
export const BUTTON_TEXT_COLOR = "#fff";
const FONT_FAMILY_REGULAR = "OpenSans-Regular";
const FONT_FAMILY_BOLD = "OpenSans-Bold";
const FONT_FAMILY_SEMIBOLD = "OpenSans-SemiBold";
const FONT_FAMILY_LIGHT = "OpenSans-Light";
export const text_color = "#fff";
export const ASHCOLOR = "#9f9fa1";
export const COLOR_1 = "#AE8E64";
export const COLOR_2 = "#AE8E64";
export const COLOR_3 = "#AE8E64";

const PRIMARY_COLOR = "#CBAF87";
const TITLE_FONT_SIZE = 28;
const TEXT_FONT_SIZE = 14;
const CHILD_FONT_SIZE = 12;
const lightTheme = {
	mode: "light",
	background: "#F2F2F2",
	text: "#08100C",
	button: "#333",
	profileBoxColor: "rgba(255, 255, 255, 1)",
	themeAutoIconSelectedColor: "rgba(50, 50, 50, 1)",
	themeAutoIconUnSelectedColor: "rgba(121, 121, 121, 1)",
	secondaryColor: "#797979",
	alertTextColor: "#FFFFFF",
	alertButtonColor: "rgba(203, 175, 135, 1)",
	secondaryButtonColor: "rgba(121, 121, 121, 1)",
	alertButtonTextColor: "rgba(255, 255, 255, 1)",
	reportTextInputBackgroundColor: "#DDDDDD",
	helpPageArrowIcon: "#797979",
	tabBarSelectColor: "#F2F2F2",
	tabBarBorderColor: "rgba(242, 242, 242, 0.7)",
};

const darkTheme = {
	mode: "dark",
	background: "#08100C",
	text: "#F2F2F2",
	button: "#888",
	profileBoxColor: "rgba(35, 38, 42, 1)",
	themeAutoIconSelectedColor: "rgba(242, 242, 242, 1)",
	themeAutoIconUnSelectedColor: "rgba(121, 121, 121, 1)",
	secondaryColor: "#797979",
	alertTextColor: "#000",
	alertButtonColor: "rgba(203, 175, 135, 1)",
	alertButtonTextColor: "#23262A",
	reportTextInputBackgroundColor: "#23262A",
	helpPageArrowIcon: "#F2F2F2",
	tabBarSelectColor: "#000000",
	tabBarBorderColor: "rgba(0, 0, 0, 0.7)",
};
const AVATARS_BG = [
	"#A3B18A", // muted olive
	"#C9ADA7", // dusty rose
	"#9A8C98", // soft mauve
	"#A5A58D", // gray olive
	"#B5C0D0", // light steel blue
	"#DDBEA9", // warm beige
	"#C7D2FE", // soft blue
	"#B7B7A4", // muted moss
	"#D3C0CD", // pastel lavender
	"#BFD8AF", // light sage
	"#E8DFF5", // gentle lilac
	"#CAD2C5", // sage gray
	"#F4E1D2", // creamy peach
	"#C1D3C9", // seafoam gray
	"#D6CCC2", // light taupe
	"#CED4DA", // light gray-blue
	"#D9E4DD", // foggy green
	"#E3D5CA", // blush beige
	"#B8B8FF", // soft periwinkle
	"#AFCBFF", // pale sky blue
];

export {
	lightTheme,
	darkTheme,
	FONT_FAMILY_REGULAR,
	PRIMARY_COLOR,
	FONT_FAMILY_BOLD,
	AVATARS_BG,
	TITLE_FONT_SIZE,
	TEXT_FONT_SIZE,
	CHILD_FONT_SIZE,
	FONT_FAMILY_SEMIBOLD,
	FONT_FAMILY_LIGHT,
};
