import * as React from "react";
import Svg, { Path, Defs, ClipPath } from "react-native-svg";
import { useResponsive } from "../../config/responsiveConvert";

function Room_SVG(props) {
  const { wpFromPx, hpFromPx } = useResponsive();

  return (
    <Svg
      xmlns="http://www.w3.org/2000/svg"
      width={wpFromPx(26)}
      height={hpFromPx(26)}
      fill="none"
      viewBox="0 0 24 24"
      {...props}
    >
      <Path
        d="M23.143 1.714h-9.429m9.429 5.142h-9.429M23.143 12h-9.429m9.429 10.285h-9.429m9.429-5.142h-9.429M.857 2.571v6.857c0 .474.384.857.857.857h6.857a.857.857 0 00.858-.857V2.571a.857.857 0 00-.858-.857H1.714a.857.857 0 00-.857.857m0 12v6.857c0 .473.384.857.857.857h6.857a.857.857 0 00.858-.857v-6.857a.857.857 0 00-.858-.857H1.714a.857.857 0 00-.857.857"
        stroke={props.Colorvalue}
        strokeWidth={"2"}
      />
      <Defs>
        <ClipPath id="clip0_424_1091">
          <Path fill={props.Colorvalue} d="M0 0h24v24H0z" />
        </ClipPath>
      </Defs>
    </Svg>
  );
}

export default Room_SVG;
