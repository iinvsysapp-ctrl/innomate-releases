import * as React from "react";
import Svg, { Path } from "react-native-svg";

function AddIcon(props) {
 return (
  <Svg
   width={props.width || 24}
   height={props.height || 24}
   viewBox="0 0 24 24"
   fill="none"
   xmlns="http://www.w3.org/2000/svg"
   {...props}
  >
   <Path
    d="M12 .857v22.286M.857 11.932h22.286"
    stroke={props.color}
    strokeWidth={2.5}
    strokeLinecap="round"
    strokeLinejoin="round"
   />
  </Svg>
 );
}

export default AddIcon;
