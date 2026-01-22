import * as React from "react";
import Svg, { G, Path, Defs, ClipPath } from "react-native-svg";
import { hpFromPx, useResponsive, wpFromPx } from "../../config/responsiveConvert";
import { useSelector } from "react-redux";

function CameraIcon(props) {
  const { app_theme } = useSelector((state) => state.App_Theme);
  const { isTablet } = useSelector((state) => state.SystemInfo);
  const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();
  return (
    <Svg
      width={wpFromPx(24)}
      height={hpFromPx(24)}
      viewBox="0 0 17 17"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <G
        clipPath="url(#clip0_3322_4039)"
        stroke={"#FFFFFF"}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <Path d="M15.928 6.214a1.143 1.143 0 00-1.142-1.143H12.5l-1.714-2.286H6.214L4.5 5.071H2.214a1.143 1.143 0 00-1.143 1.143v6.857a1.143 1.143 0 001.143 1.143h12.572a1.143 1.143 0 001.142-1.143V6.214z" />
        <Path d="M8.5 11.643a2.571 2.571 0 100-5.143 2.571 2.571 0 000 5.143z" />
      </G>
      <Defs>
        <ClipPath id="clip0_3322_4039">
          <Path fill="#fff" transform="translate(.5 .5)" d="M0 0H16V16H0z" />
        </ClipPath>
      </Defs>
    </Svg>
  );
}

export default CameraIcon;
