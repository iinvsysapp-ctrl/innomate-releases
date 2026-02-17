import * as React from "react";
import Svg, { G, Path, Circle, Defs, ClipPath, Rect } from "react-native-svg";

function DisconnectedSVG(props) {
 return (
  <Svg
   width={27}
   height={27}
   viewBox="0 0 24 24"
   fill="none"
   xmlns="http://www.w3.org/2000/svg"
   {...props}
  >
   <Rect width="24" height="24" rx="12" fill="rgba(255, 255, 255, 1)" />
   <G
    clipPath="url(#clip0_252_3176)"
    stroke="red"
    strokeLinecap="round"
    strokeLinejoin="round"
   >
    <Path d="M8 8l8 8M11.387 9.539l.9-.902a2.176 2.176 0 013.078 3.077l-.901.902M12.616 14.462l-.902.901a2.176 2.176 0 01-3.077-3.077l.902-.901M13.23 10.77L12 12M10.77 13.23l.307-.307" />
   </G>
   <Circle cx={12} cy={12} r={11.5} stroke="red" />
   <Defs>
    <ClipPath id="clip0_252_3176">
     <Path fill="#fff" transform="translate(7 7)" d="M0 0H10V10H0z" />
    </ClipPath>
   </Defs>
  </Svg>
 );
}

export default DisconnectedSVG;
