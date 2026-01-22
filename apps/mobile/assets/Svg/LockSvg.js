import * as React from "react";
import Svg, { Path } from "react-native-svg";

function LockSvg(props) {
 return (
  <Svg
   width={12}
   height={14}
   viewBox="0 0 12 14"
   fill="none"
   xmlns="http://www.w3.org/2000/svg"
   {...props}
  >
   <Path
    d="M10 5.5H2a1 1 0 00-1 1v6a1 1 0 001 1h8a1 1 0 001-1v-6a1 1 0 00-1-1zM9.5 5.5V4a3.5 3.5 0 10-7 0v1.5"
    stroke="#797979"
    strokeLinecap="round"
    strokeLinejoin="round"
   />
   <Path
    d="M6 10a.5.5 0 100-1 .5.5 0 000 1z"
    stroke="#797979"
    strokeLinecap="round"
    strokeLinejoin="round"
   />
  </Svg>
 );
}

export default LockSvg;
