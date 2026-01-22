import * as React from "react";
import Svg, { Rect, Path } from "react-native-svg";

function EmailSVG(props) {
 return (
  <Svg
   width={40}
   height={40}
   viewBox="0 0 32 32"
   fill="none"
   xmlns="http://www.w3.org/2000/svg"
   {...props}
  >
   <Rect width={32} height={32} rx={16} fill="#000" fillOpacity={0.05} />
   <Path
    d="M8 24c-.55 0-1.02-.196-1.412-.587A1.93 1.93 0 016 22V10c0-.55.196-1.02.588-1.412A1.93 1.93 0 018 8h16c.55 0 1.021.196 1.413.588.392.392.588.863.587 1.412v12c0 .55-.196 1.021-.587 1.413A1.92 1.92 0 0124 24H8zm8-7l-8-5v10h16V12l-8 5zm0-2l8-5H8l8 5zm-8-3v-2 12-10z"
    fill="#068188"
   />
  </Svg>
 );
}

export default EmailSVG;
