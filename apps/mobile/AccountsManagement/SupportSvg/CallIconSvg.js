import * as React from "react";
import Svg, { Path } from "react-native-svg";
import { hpFromPx, wpFromPx } from "../../config/responsiveConvert";

function SvgComponent(props) {
    
 return (
  <Svg
   width={wpFromPx(19)}
   height={hpFromPx(18)}
   viewBox="0 0 19 18"
   fill="none"
   xmlns="http://www.w3.org/2000/svg"
   {...props}
  >
   <Path
    d="M5.465 8.092a11.361 11.361 0 004.943 4.943l1.65-1.65a.746.746 0 01.764-.18c.84.277 1.748.428 2.678.428.412 0 .75.337.75.75V15c0 .412-.338.75-.75.75C8.457 15.75 2.75 10.043 2.75 3c0-.413.337-.75.75-.75h2.625c.412 0 .75.337.75.75 0 .938.15 1.838.428 2.678a.753.753 0 01-.188.764l-1.65 1.65z"
    fill="#CBAF87"
   />
  </Svg>
 );
}

export default SvgComponent;
