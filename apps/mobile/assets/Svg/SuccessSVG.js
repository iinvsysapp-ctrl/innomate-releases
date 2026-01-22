import * as React from "react";
import Svg, { Rect, Path } from "react-native-svg";

function SuccessSVG(props) {
  return (
    <Svg
      width={36}
      height={36}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <Rect width={36} height={36} rx={18} fill="#4CAF50" />
      <Path
        d="M12 19.895l4.374 3.485L24.307 13"
        stroke="#F2F2F2"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export default SuccessSVG;
