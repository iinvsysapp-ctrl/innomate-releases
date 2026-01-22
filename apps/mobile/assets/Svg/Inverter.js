import * as React from "react";
import Svg, { Path } from "react-native-svg";

function InverterIcon(props) {
 return (
  <Svg
   width={15}
   height={13}
   viewBox="0 0 15 13"
   fill="none"
   xmlns="http://www.w3.org/2000/svg"
   {...props}
  >
   <Path
    d="M1 4v7.5a1 1 0 001 1h11a1 1 0 001-1V4a1 1 0 00-1-1H2a1 1 0 00-1 1zM2.5 3V1h3v2M9.5 3V1h3v2"
    stroke="#797979"
    strokeLinecap="round"
    strokeLinejoin="round"
   />
   <Path d="M8 5L6 7.5h3l-2 3" stroke="#797979" strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
 );
}

export default InverterIcon;
