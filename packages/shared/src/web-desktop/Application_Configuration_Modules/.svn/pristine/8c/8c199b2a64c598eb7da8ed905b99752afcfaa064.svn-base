import * as React from "react";
import Svg, { G, Path, Defs, ClipPath } from "react-native-svg";
import { useResponsive } from "../../Scheduler_Module/scheduler_component/config";

function Timer(props) {
  const { wpFromPx, hpFromPx } = useResponsive();
  return (
    <Svg
      width={wpFromPx(17)}
      height={hpFromPx(17)}
      viewBox="0 0 14 14"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <G
        clipPath="url(#clip0_1222_36844)"
        stroke={"rgba(121, 121, 121, 1)"}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <Path d="M7 13.5a6.5 6.5 0 100-13 6.5 6.5 0 000 13z" />
        <Path d="M7 4.5V7l2.54 2.96" />
      </G>
      <Defs>
        <ClipPath id="clip0_1222_36844">
          <Path fill="#fff" d="M0 0H14V14H0z" />
        </ClipPath>
      </Defs>
    </Svg>
  );
}

export default Timer;
