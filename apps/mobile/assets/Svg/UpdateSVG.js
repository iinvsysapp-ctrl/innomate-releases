import * as React from "react";
import Svg, { Rect, Path } from "react-native-svg";

function UpdateSVG(props) {
  return (
    <Svg
      width={36}
      height={36}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <Rect width={36} height={36} rx={18} fill="#2196F3" />
      <Path
        d="M11.667 18a6.333 6.333 0 0111.82-3.167M24.333 18a6.334 6.334 0 01-11.82 3.167"
        stroke="#F2F2F2"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M19.583 14.833h3.958v-3.958M16.416 21.167h-3.958v3.958"
        stroke="#F2F2F2"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export default UpdateSVG;
