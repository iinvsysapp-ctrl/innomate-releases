import * as React from "react";
import Svg, { Path } from "react-native-svg";
import { useSelector } from "react-redux";
import { useResponsive } from "../../Scheduler_Module/scheduler_component/config";

function CloseIconSVG(props) {
  const { isTablet } = useSelector((state) => state.SystemInfo);
  const { wpFromPx, hpFromPx } = useResponsive();
  return (
    <Svg
      width={wpFromPx(isTablet ? 25 : 20)}
      height={hpFromPx(isTablet ? 25 : 20)}
      viewBox="0 0 14 14"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <Path
        d="M13.5.5l-13 13M.5.5l13 13"
        stroke={props?.color}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export default CloseIconSVG;
