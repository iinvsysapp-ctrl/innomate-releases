import * as React from "react";
import Svg, { Path } from "react-native-svg";
import { useSelector } from "react-redux";
import { useResponsive } from "../../config/responsiveConvert";

function MenuIconSVG(props) {
  const { isTablet } = useSelector((state) => state.SystemInfo);
  const { wpFromPx, hpFromPx } = useResponsive();

  return (
    <Svg
      width={isTablet ? wpFromPx(33) : wpFromPx(14)}
      height={isTablet ? hpFromPx(25) : hpFromPx(14)}
      viewBox="0 0 14 14"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <Path
        d="M1 3a.5.5 0 100-1 .5.5 0 000 1zM4.5 2.5h9M1 7.5a.5.5 0 100-1 .5.5 0 000 1zM4.5 7h9M1 12a.5.5 0 100-1 .5.5 0 000 1zM4.5 11.5h9"
        stroke={props?.color}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export default MenuIconSVG;
