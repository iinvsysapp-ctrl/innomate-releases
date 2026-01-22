import * as React from "react";
import Svg, { Path, Defs, ClipPath } from "react-native-svg";
import { useResponsive } from "../../config/responsiveConvert";

function Analytics_SVG(props) {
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
      <Path
        d="M2.126 11.212L21.84 2.246M18.154.857l3.686 1.389-1.371 3.686m2.245 17.211H18.43v-12a.857.857 0 01.857-.857h2.571a.857.857 0 01.857.857zm-8.571 0H9.857v-9.428a.857.857 0 01.857-.858h2.572a.857.857 0 01.857.858zm-8.572 0H1.286v-6.857a.857.857 0 01.857-.857h2.571a.857.857 0 01.857.857z"
        stroke={props.Colorvalue}
        strokeWidth={"2"}
      />
      <Defs>
        <ClipPath id="clip0_424_1100">
          <Path fill={props.Colorvalue} d="M0 0h24v24H0z" />
        </ClipPath>
      </Defs>
    </Svg>
  );
}

export default Analytics_SVG;
