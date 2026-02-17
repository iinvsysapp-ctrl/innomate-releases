import * as React from "react";
import Svg, { G, Path, Defs, ClipPath } from "react-native-svg";

function Home_SVG(props) {
 return (
  <Svg
   xmlns="http://www.w3.org/2000/svg"
   width={24}
   height={24}
   fill="none"
   viewBox="0 0 24 24"
   {...props}
  >
   <G stroke={props.Colorvalue}>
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
