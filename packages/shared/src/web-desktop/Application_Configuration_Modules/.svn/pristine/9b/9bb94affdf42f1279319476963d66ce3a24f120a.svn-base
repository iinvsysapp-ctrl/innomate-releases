import * as React from "react";
import Svg, { Path } from "react-native-svg";
import { useSelector } from "react-redux";
import { useResponsive } from "../scheduler_component/config";

function BreadCrumbRight(props) {
  const { wpFromPx, rfFromPx, hpFromPx } = useResponsive();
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
        d="M7.825 8.243a1.167 1.167 0 01-1.65 0L.342 2.41A1.167 1.167 0 011.992.76L7 5.768 12.008.76a1.167 1.167 0 111.65 1.65L7.825 8.243z"
        fill={"#797979"}
      />
    </Svg>
  );
}

export default BreadCrumbRight;
