import * as React from "react";
import Svg, { Path } from "react-native-svg";

function BackIcon(props) {
 return (
  <Svg
   width={8}
   height={14}
   viewBox="0 0 8 14"
   fill="none"
   xmlns="http://www.w3.org/2000/svg"
   {...props}
  >
   <Path
    d="M7 1L1.707 6.293a1 1 0 000 1.414L7 13"
    stroke={props.color ? props.color : "#323232"}
    strokeWidth={2}
    strokeLinecap="round"
   />
  </Svg>
 );
}

export default BackIcon;
