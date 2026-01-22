import * as React from "react";
import Svg, { Path } from "react-native-svg";
import { useResponsive } from "../../config/responsiveConvert";
import { useSelector } from "react-redux";

function ChangePasswordIconSvg(props) {
  const { app_theme } = useSelector((state) => state.App_Theme);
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
        d="M14.143 7.07H3.857c-.71 0-1.286.576-1.286 1.286v7.714c0 .71.576 1.286 1.286 1.286h10.286c.71 0 1.286-.576 1.286-1.286V8.356c0-.71-.576-1.286-1.286-1.286z"
        stroke={app_theme.text}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M13.5 7.071V5.143a4.5 4.5 0 10-9 0V7.07M9 12.856a.643.643 0 100-1.286.643.643 0 000 1.286z"
        stroke={app_theme.text}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export default ChangePasswordIconSvg;
