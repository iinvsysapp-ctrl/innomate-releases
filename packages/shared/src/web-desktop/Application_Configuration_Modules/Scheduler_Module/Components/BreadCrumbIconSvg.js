import * as React from "react";
import Svg, { Circle } from "react-native-svg";
import { useResponsive } from "../scheduler_component/config";

function BreadCrumbIcon(props) {
  const { wpFromPx, rfFromPx, hpFromPx } = useResponsive();
  return (
    <Svg
      width={wpFromPx(20)}
      height={hpFromPx(5)}
      viewBox="0 0 12 2"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <Circle cx={1} cy={1} r={1} transform="rotate(-90 1 1)" fill="#797979" />
      <Circle cx={6} cy={1} r={1} transform="rotate(-90 6 1)" fill="#797979" />
      <Circle cx={11} cy={1} r={1} transform="rotate(-90 11 1)" fill="#797979" />
    </Svg>
  );
}

export default BreadCrumbIcon;
