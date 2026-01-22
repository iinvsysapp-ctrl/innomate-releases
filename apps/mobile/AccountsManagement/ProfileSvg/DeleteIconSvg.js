import * as React from "react";
import Svg, { G, Path, Defs, ClipPath } from "react-native-svg";
import { useResponsive } from "../../config/responsiveConvert";
import { useSelector } from "react-redux";

function DeleteIcon(props) {
  const { isTablet } = useSelector((state) => state.SystemInfo);
  const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();
  return (
    <Svg
      width={wpFromPx(20)}
      height={hpFromPx(20)}
      viewBox="0 0 14 14"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <G
        clipPath="url(#clip0_3324_4056)"
        stroke={props.color || "#797979"}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <Path d="M1 3.5h12M2.5 3.5h9v9a1 1 0 01-1 1h-7a1 1 0 01-1-1v-9zM4.5 3.5V3a2.5 2.5 0 115 0v.5M5.5 6.502v4.002M8.5 6.502v4.002" />
      </G>
      <Defs>
        <ClipPath id="clip0_3324_4056">
          <Path fill="#fff" d="M0 0H14V14H0z" />
        </ClipPath>
      </Defs>
    </Svg>
  );
}

export default DeleteIcon;
