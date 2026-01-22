import * as React from "react";
import Svg, { G, Path, Defs, ClipPath } from "react-native-svg";
import { hpFromPx, wpFromPx } from "../../config/responsiveConvert";
import { useSelector } from "react-redux";

function DownloadIconSVG(props) {
  const { app_theme } = useSelector((state) => state.App_Theme);
  return (
    <Svg
      width={wpFromPx(30)}
      height={hpFromPx(30)}
      viewBox="0 0 18 18"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <G
        clipPath="url(#clip0_5339_5015)"
        stroke={app_theme.helpPageArrowIcon}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <Path d="M5.785 10.285L9 13.5l3.215-3.214M9 13.5v-9" />
        <Path d="M9 17.357A8.357 8.357 0 109 .643a8.357 8.357 0 000 16.714z" />
      </G>
      <Defs>
        <ClipPath id="clip0_5339_5015">
          <Path fill="#fff" d="M0 0H18V18H0z" />
        </ClipPath>
      </Defs>
    </Svg>
  );
}

export default DownloadIconSVG;
