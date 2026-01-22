import * as React from "react";
import Svg, { G, Path, Defs, ClipPath } from "react-native-svg";
import { useResponsive } from "../../config/responsiveConvert";
import { useSelector } from "react-redux";

function Home_SVG(props) {
  const { wpFromPx, hpFromPx } = useResponsive();
  return (
    <Svg
      xmlns="http://www.w3.org/2000/svg"
      width={wpFromPx(34)}
      height={hpFromPx(34)}
      fill="none"
      viewBox="0 0 24 24"
      {...props}
    >
      <G stroke={props.Colorvalue} strokeWidth={"2"}>
        <Path d="M.857 13.714L12 2.571l11.143 11.143" />
        <Path d="M4.286 10.286v11.143h15.428V10.285" />
      </G>
      <Defs>
        <ClipPath id="clip0_424_1087">
          <Path fill={props.Colorvalue} d="M0 0h24v24H0z" />
        </ClipPath>
      </Defs>
    </Svg>
  );
}

export default Home_SVG;
