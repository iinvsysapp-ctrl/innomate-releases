import * as React from "react";
import Svg, { G, Path, Defs, ClipPath } from "react-native-svg";
import { hpFromPx, wpFromPx } from "../../config/responsiveConvert";
import { useSelector } from "react-redux";

function FilterResetIcon(props) {
  const { app_theme } = useSelector((state) => state.App_Theme);
  return (
    <Svg
      width={wpFromPx(24)}
      height={hpFromPx(16)}
      viewBox="0 0 14 15"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <G clipPath="url(#clip0_1724_11773)">
        <Path
          d="M13.5.5a.5.5 0 01.407.791L12.33 3.5H11.1l1.428-2H1.473l4.434 6.209c.06.085.093.187.093.291v5.065l2-1.333V10.5h1V12a.5.5 0 01-.223.416l-3 2A.5.5 0 015 14V8.161L.093 1.291A.5.5 0 01.5.5h13z"
          fill={app_theme.text}
        />
        <Path
          d="M7.196 4.895L6.998 6.69l1.795.198"
          stroke={app_theme.text}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M8.476 8.941a2.68 2.68 0 10.415-3.768L6.999 6.69"
          stroke={app_theme.text}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </G>
      <Defs>
        <ClipPath id="clip0_1724_11773">
          <Path fill="#fff" transform="translate(0 .5)" d="M0 0H14V14H0z" />
        </ClipPath>
      </Defs>
    </Svg>
  );
}

export default FilterResetIcon;
