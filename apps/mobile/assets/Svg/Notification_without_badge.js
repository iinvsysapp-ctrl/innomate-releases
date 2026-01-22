import * as React from "react";
import Svg, { Path } from "react-native-svg";
import { useSelector } from "react-redux";
import { useResponsive } from "../../config/responsiveConvert";

function Notification_withOut_badge({ color }) {
  const { isTablet } = useSelector((state) => state.SystemInfo);
  const { wpFromPx, hpFromPx } = useResponsive();
  return (
    <Svg
      width={wpFromPx(isTablet ? 36 : 26)}
      height={hpFromPx(isTablet ? 36 : 26)}
      viewBox="0 0 26 26"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <Path
        d="M11.143 24.607h3.714M20.428 10.679a7.428 7.428 0 10-14.857 0v6.5a2.786 2.786 0 01-2.785 2.785h20.428a2.786 2.786 0 01-2.785-2.785v-6.5z"
        stroke={color}
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export default Notification_withOut_badge;
