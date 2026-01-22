import React, { memo } from "react";
import Svg, { G, Path, Defs, ClipPath, Rect } from "react-native-svg";
import { useResponsive } from "../../config/responsiveConvert";
import { useSelector } from "react-redux";
const DarkModeSvg = ({ selected, app_theme }) => {
  const { isTablet } = useSelector((state) => state.SystemInfo);
  const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();
  return (
    <Svg
      width={wpFromPx(isTablet ? 60 : 35)} // 2% of screen width
      height={hpFromPx(isTablet ? 60 : 35)} // 3% of screen height
      viewBox="0 0 30 30"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      //    {...props}
    >
      <G clipPath="url(#clip0_754_14027)">
        <Path
          d="M15 28.9284C22.6926 28.9284 28.9286 22.6925 28.9286 14.9999C28.9286 7.30732 22.6926 1.07129 15 1.07129C7.30746 1.07129 1.07143 7.30732 1.07143 14.9999C1.07143 22.6925 7.30746 28.9284 15 28.9284Z"
          stroke={
            selected == "dark"
              ? app_theme.themeAutoIconSelectedColor
              : app_theme.themeAutoIconUnSelectedColor
          }
          strokeWidth={selected == "dark" ? 2 : 1}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M20.2713 9.69097C17.3609 9.69097 15.0016 12.0503 15.0016 14.9606C15.0016 17.8709 17.3609 20.2302 20.2713 20.2302C20.8076 20.2302 21.2172 20.875 20.824 21.2398C19.2961 22.6571 17.2501 23.5237 15.0016 23.5237C10.2723 23.5237 6.43851 19.6899 6.43851 14.9606C6.43851 10.2313 10.2723 6.39746 15.0016 6.39746C17.2501 6.39746 19.2961 7.26403 20.824 8.68143C21.2172 9.04618 20.8076 9.69097 20.2713 9.69097Z"
          stroke={
            selected == "dark"
              ? app_theme.themeAutoIconSelectedColor
              : app_theme.themeAutoIconUnSelectedColor
          }
          strokeWidth={selected == "dark" ? 2 : 1}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </G>
      <Defs>
        <ClipPath id="clip0_754_14027">
          <Rect width={30} height={30} fill="white" />
        </ClipPath>
      </Defs>
    </Svg>
  );
};
export default memo(DarkModeSvg);
