import * as React from "react";
import Svg, { Path } from "react-native-svg";
import { hpFromPx, useResponsive, wpFromPx } from "../../config/responsiveConvert";
import { useSelector } from "react-redux";

function GenderIconSvg(props) {
  const { app_theme } = useSelector((state) => state.App_Theme);
  const { isTablet } = useSelector((state) => state.SystemInfo);
  const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();
  return (
    <Svg
      width={wpFromPx(24)}
      height={hpFromPx(24)}
      viewBox="0 0 18 18"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <Path
        d="M11.717 1.105h3.457v3.458M15.174 1.105l-4.06 4.058M8.259 12.04v5.202M5.954 14.935h4.61M8.26 12.038a4.018 4.018 0 100-8.036 4.018 4.018 0 000 8.036zM6.828 6.947H9.69M6.828 9.094H9.69"
        stroke={app_theme.text}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export default GenderIconSvg;
