import * as React from "react";
import Svg, { Path } from "react-native-svg";
import { useSelector } from "react-redux";
import { hpFromPx, useResponsive, wpFromPx } from "../../config/responsiveConvert";

function UpArrowSvg(props) {
  const { app_theme } = useSelector((state) => state.App_Theme);
  const { isTablet } = useSelector((state) => state.SystemInfo);
  const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();
  return (
    <Svg
      width={wpFromPx(14)}
      height={hpFromPx(9)}
      viewBox="0 0 14 9"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <Path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M7.825.747a1.167 1.167 0 00-1.65 0L.342 6.581a1.167 1.167 0 001.65 1.65L7 3.222l5.008 5.009a1.167 1.167 0 101.65-1.65L7.825.747z"
        fill={app_theme.helpPageArrowIcon}
      />
    </Svg>
  );
}

export default UpArrowSvg;
