import * as React from "react";
import Svg, { G, Path, Defs, ClipPath } from "react-native-svg";
import { hpFromPx, useResponsive, wpFromPx } from "../../config/responsiveConvert";
import { useSelector } from "react-redux";

function DateOfBirthRightIcon(props) {
  const { app_theme } = useSelector((state) => state.App_Theme);
  const { isTablet } = useSelector((state) => state.SystemInfo);
  const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();
  return (
    <Svg
      width={wpFromPx(isTablet ? 20 : 15)}
      height={hpFromPx(isTablet ? 20 : 15)}
      viewBox="0 0 12 12"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <G
        clipPath="url(#clip0_1003_16202)"
        stroke={app_theme.text}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <Path d="M1.286 1.713a.857.857 0 00-.857.857v8.143a.857.857 0 00.857.857h9.428a.857.857 0 00.857-.857V2.57a.857.857 0 00-.857-.857H9M3 .428v2.571M9 .428v2.571M3 1.713h4.286" />
        <Path d="M8.571 5.883l-3.54 3.542-1.602.218.225-1.602L7.188 4.5l1.383 1.383z" />
      </G>
      <Defs>
        <ClipPath id="clip0_1003_16202">
          <Path fill="#fff" d="M0 0H12V12H0z" />
        </ClipPath>
      </Defs>
    </Svg>
  );
}

export default DateOfBirthRightIcon;
