import * as React from "react";
import Svg, { Path } from "react-native-svg";
import { useResponsive } from "../scheduler_component/config";
import { useSelector } from "react-redux";

function ThunderIcon(props) {
  const { isTablet } = useSelector((state) => state.SystemInfo);
  const { wpFromPx, hpFromPx } = useResponsive();
  return (
    <Svg
      width={wpFromPx(isTablet ? 24 : 24)}
      height={hpFromPx(isTablet ? 36 : 21)}
      viewBox="0 0 14 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <Path
        d="M.971 9.937l5.223-8.606c.41-.673 1.32-.363 1.398.476l.58 6.23c.047.504.429.878.852.838l2.905-.27c.66-.062 1.098.829.716 1.458l-5.222 8.605c-.41.673-1.32.363-1.399-.476l-.58-6.23c-.046-.503-.428-.878-.851-.838l-2.906.27c-.66.062-1.097-.829-.716-1.457z"
        stroke="#49C240"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export default ThunderIcon;
