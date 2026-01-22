import * as React from "react";
import Svg, { Path } from "react-native-svg";
import { useSelector } from "react-redux";
import { useResponsive } from "../../config/responsiveConvert";
import { elementProps } from "../../helper/elementid";

function EnergySavingIcon(props) {
  const { isTablet } = useSelector((state) => state.SystemInfo);
  const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();
  return (
    <Svg {...elementProps("Energy_Saving_Icon")}
      width={wpFromPx(16)}
      height={hpFromPx(22)}
      viewBox="0 0 14 21"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <Path
        d="M1.194 9.897l5.998-8.085c.47-.632 1.348-.24 1.348.603v6.258c0 .505.345.913.77.913h2.918c.663 0 1.016.927.578 1.518l-5.998 8.084c-.47.632-1.348.239-1.348-.603v-6.258c0-.505-.345-.913-.77-.913H1.771c-.663 0-1.015-.927-.577-1.517z"
        stroke="#49C240"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export default EnergySavingIcon;
