import { Dimensions } from "react-native";

export const PRIMARY = "#AE8E64";
export const PRIMARY_COLOR = "#CBAF87";
export const { width, height } = Dimensions.get("window");
export const FONT_FAMILY_REGULAR = "OpenSans-Regular";
export const FONT_FAMILY_BOLD = "OpenSans-Bold";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");
const hpFromPx = (px) => (SCREEN_HEIGHT / 812) * px;
export const TAB_BAR_HEIGHT = hpFromPx(76) + 12 + hpFromPx(8);
export const IS_SMALL_SCREEN = width <= 325;
