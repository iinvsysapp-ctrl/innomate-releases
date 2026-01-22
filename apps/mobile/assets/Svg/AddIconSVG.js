import * as React from "react";
import Svg, { G, Path, Defs, ClipPath } from "react-native-svg";

function AddIconSVg(props) {
  return (
    <Svg
      width={19}
      height={20}
      viewBox="0 0 14 15"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <Path
        d="M7 1v13M.5 7.46h13"
        stroke={props?.color || "#797979"}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export default AddIconSVg;
