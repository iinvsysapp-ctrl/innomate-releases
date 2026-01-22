import * as React from "react";
import Svg, { G, Path, Defs, ClipPath } from "react-native-svg";
import { hpFromPx, useResponsive, wpFromPx } from "../../config/responsiveConvert";
import { useSelector } from "react-redux";

function DeleteAccountIcon(props) {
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
      <G
        clipPath="url(#clip0_1003_15858)"
        stroke={app_theme.text}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <Path d="M1.286 4.5h15.428M3.214 4.5h11.572v11.571a1.286 1.286 0 01-1.286 1.286h-9a1.286 1.286 0 01-1.286-1.286V4.5zM5.786 4.5v-.643a3.214 3.214 0 116.428 0V4.5M7.071 8.36v5.144M10.929 8.36v5.144" />
      </G>
      <Defs>
        <ClipPath id="clip0_1003_15858">
          <Path fill="#fff" d="M0 0H18V18H0z" />
        </ClipPath>
      </Defs>
    </Svg>
  );
}

export default DeleteAccountIcon;
