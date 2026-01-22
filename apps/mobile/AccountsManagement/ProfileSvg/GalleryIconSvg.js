import * as React from "react";
import Svg, { G, Path, Defs, ClipPath } from "react-native-svg";
import { hpFromPx, useResponsive, wpFromPx } from "../../config/responsiveConvert";
import { useSelector } from "react-redux";

function GalleryIcon(props) {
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
        clipPath="url(#clip0_3350_4447)"
        stroke={app_theme.text}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <Path d="M2.214 14.214h12.572c.63 0 1.142-.512 1.142-1.143V3.928c0-.631-.511-1.143-1.142-1.143H2.214c-.631 0-1.143.512-1.143 1.143v9.143c0 .631.512 1.143 1.143 1.143z" />
        <Path d="M11.36 7.598a1.423 1.423 0 100-2.846 1.423 1.423 0 000 2.846zM10.88 14.214a8.112 8.112 0 00-8.156-6.612 8.686 8.686 0 00-1.653.154" />
        <Path d="M15.928 10.718a8.716 8.716 0 00-2.794-.458 8.819 8.819 0 00-3.498.715" />
      </G>
      <Defs>
        <ClipPath id="clip0_3350_4447">
          <Path fill="#fff" transform="translate(.5 .5)" d="M0 0H16V16H0z" />
        </ClipPath>
      </Defs>
    </Svg>
  );
}

export default GalleryIcon;
