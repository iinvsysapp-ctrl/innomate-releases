import React from "react";
import Svg, { Path } from "react-native-svg";
import { useResponsive } from "../../config/responsiveConvert";

function Home_SVG({ Colorvalue, ...props }) {
  const { wpFromPx, hpFromPx } = useResponsive();
  const size = wpFromPx(28); 

  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      {...props}
    >
      <Path
        d="M3 10.5L12 3L21 10.5"
        stroke={Colorvalue}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M5 10V19C5 19.55 5.45 20 6 20H10V15H14V20H18C18.55 20 19 19.55 19 19V10"
        stroke={Colorvalue}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export default Home_SVG;