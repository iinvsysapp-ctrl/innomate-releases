import * as React from "react";
import Svg, { Rect, Circle } from "react-native-svg";
import { hpFromPx, useResponsive, wpFromPx } from "../../config/responsiveConvert";

function RadioButtonOnIcon(props) {
  const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();
  return (
    <Svg
      width={wpFromPx(20)}
      height={hpFromPx(20)}
      viewBox="0 0 12 12"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <Rect x={0.5} y={0.5} width={11} height={11} rx={5.5} stroke="#797979" />
      <Circle cx={6} cy={6} r={4} fill="#CBAF87" />
    </Svg>
  );
}

export default RadioButtonOnIcon;
