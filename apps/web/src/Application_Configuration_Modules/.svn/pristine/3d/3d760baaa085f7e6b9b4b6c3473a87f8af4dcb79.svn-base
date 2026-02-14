import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";
import { RFValue as rf } from "react-native-responsive-fontsize";
import { height } from "../../common_constants";
import { store } from "../../../Redux_Architecture/store";
import { useSelector } from "react-redux";

// Figma base size
const FIGMA_WIDTH = 430;
const FIGMA_HEIGHT = 932;

const wpFromPx = (px) => wp((px / FIGMA_WIDTH) * 100);
const hpFromPx = (px) => hp((px / FIGMA_HEIGHT) * 100);
const rfFromPx = (px) => rf(px, height);

export { wp, hp, rf, wpFromPx, hpFromPx, rfFromPx };

const mobile = {
  figma_width: 430,
  figma_height: 932,
};

const tablet = {
  figma_width: 834,
  figma_height: 1194,
};

export const useResponsive = (type) => {
  let isTablet = false;
  if (type == "class") {
    isTablet = isTablet = store.getState().SystemInfo.isTablet;
  } else {
    isTablet = useSelector((state) => state.SystemInfo.isTablet);
  }
  const final = isTablet ? tablet : mobile;

  const wpFromPx = (px) => wp((px / final.figma_width) * 100);
  const hpFromPx = (px) => hp((px / final.figma_height) * 100);
  const rfFromPx = (px) => rf(px, height);

  return {
    wp,
    hp,
    rf,
    wpFromPx,
    hpFromPx,
    rfFromPx,
  };
};
