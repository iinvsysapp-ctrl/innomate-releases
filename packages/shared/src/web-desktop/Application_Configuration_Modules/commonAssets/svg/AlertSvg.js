import * as React from "react";
import Svg, { Path } from "react-native-svg";

function AlertSvg(props) {
 return (
  <Svg
   width={14}
   height={14}
   viewBox="0 0 14 14"
   fill="none"
   xmlns="http://www.w3.org/2000/svg"
   {...props}
  >
   <Path
    d="M7.89 1.05a1 1 0 00-1.78 0l-5.5 11a1 1 0 00.89 1.45h11a1 1 0 00.89-1.45l-5.5-11zM7 5v3.25M7 11a.25.25 0 110-.5M7 11a.25.25 0 100-.5"
    stroke="#000"
    strokeLinecap="round"
    strokeLinejoin="round"
   />
  </Svg>
 );
}

export default AlertSvg;
