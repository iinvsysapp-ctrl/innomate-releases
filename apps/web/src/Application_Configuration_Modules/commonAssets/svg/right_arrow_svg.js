import * as React from "react";
import Svg, { Path } from "react-native-svg";
import { useSelector } from "react-redux";
import { useResponsive } from "../../../config/responsiveConvert";

function RightArrowSVG(props) {
  const { isTablet } = useSelector((state) => state.SystemInfo);
  const { wpFromPx, hpFromPx } = useResponsive();

  return (
    <Svg
      width={wpFromPx(isTablet ? 9 : 9)}
      height={hpFromPx(isTablet ? 20 : 20)}
      viewBox="0 0 8 14"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <Path
        d="M1 1l5.293 5.293a1 1 0 010 1.414L1 13"
        stroke={props.color ? props.color : "#797979"}
        strokeWidth={2}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export default RightArrowSVG;
