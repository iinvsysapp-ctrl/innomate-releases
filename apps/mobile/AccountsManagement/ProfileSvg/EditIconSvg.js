import * as React from "react";
import Svg, { Path } from "react-native-svg";
import { hpFromPx, useResponsive, wpFromPx } from "../../config/responsiveConvert";
import { useSelector } from "react-redux";

function EditIcon(props) {
  const { isTablet } = useSelector((state) => state.SystemInfo);
  const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();
  return (
    <Svg
      width={wpFromPx(20)}
      height={hpFromPx(18)}
      viewBox="0 0 12 13"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <Path
        d="M4.522 10.371l-3.326.932.932-3.326 6.089-6.06a.74.74 0 011.056 0l1.308 1.316a.74.74 0 010 1.05l-6.06 6.088z"
        stroke="#797979"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export default EditIcon;
