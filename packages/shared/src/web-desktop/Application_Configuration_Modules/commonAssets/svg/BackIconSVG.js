import * as React from "react";
import Svg, { Path } from "react-native-svg";
import { useSelector } from "react-redux";
import { hpFromPx, wpFromPx } from "../../Scheduler_Module/scheduler_component/config";
const BackIconSvg = (props) => {
  const { app_theme } = useSelector((state) => state.App_Theme);

  return (
    <Svg
      width={wpFromPx(21)}
      height={hpFromPx(21)}
      viewBox="0 0 15 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <Path
        d="M14.13 2.807L12.028.62.582 12.54c-.184.19-.33.417-.43.668a2.129 2.129 0 000 1.578c.1.25.246.478.43.669L12.028 27.38l2.1-2.187L3.385 14 14.13 2.807z"
        fill={app_theme.text}
      />
    </Svg>
  );
};
export default BackIconSvg;
