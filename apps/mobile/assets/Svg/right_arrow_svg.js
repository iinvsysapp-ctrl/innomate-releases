import * as React from "react";
import Svg, { Path } from "react-native-svg";
import { useResponsive } from "../../config/responsiveConvert";

function RightArrowSVG(props) {
  const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();
  return (
    <Svg
      width={wpFromPx(8)}
      height={hpFromPx(14)}
      viewBox="0 0 8 14"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <Path
        d="M1 1l5.293 5.293a1 1 0 010 1.414L1 13"
        stroke={props?.color || "#323232"}
        strokeWidth={2}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export default RightArrowSVG;
