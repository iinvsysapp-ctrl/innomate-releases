import * as React from "react";
import Svg, { G, Path, Defs, ClipPath } from "react-native-svg";
import { hpFromPx, useResponsive, wpFromPx } from "../../config/responsiveConvert";
import { useSelector } from "react-redux";

function DateOfBirthIcon(props) {
  const { app_theme } = useSelector((state) => state.App_Theme);
  const { isTablet } = useSelector((state) => state.SystemInfo);
  const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();
  return (
    <Svg
      width={wpFromPx(24)}
      height={hpFromPx(24)}
      viewBox="0 0 18 18"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <G
        clipPath="url(#clip0_1551_6123)"
        stroke={app_theme.text}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <Path d="M5.143 4.5V.643M9 4.5V.643M12.857 4.5V.643M16.071 2.57H1.93c-.71 0-1.286.576-1.286 1.286V16.07c0 .71.575 1.286 1.286 1.286H16.07c.71 0 1.286-.576 1.286-1.286V3.856c0-.71-.575-1.286-1.286-1.286z" />
        <G clipPath="url(#clip1_1551_6123)">
          <Path d="M13.54 16.918c-.308-.872-.914-1.632-1.73-2.172-.816-.54-1.8-.83-2.81-.83s-1.994.29-2.81.83c-.816.54-1.422 1.3-1.73 2.172h9.08z" />
          <Path d="M9 13.922c1.717 0 3.11-1.262 3.11-2.819 0-1.556-1.393-2.818-3.11-2.818-1.717 0-3.11 1.262-3.11 2.818 0 1.557 1.393 2.819 3.11 2.819z" />
          <Path d="M10.015 12.195s-.258.46-1.015.46c-.757 0-1.015-.46-1.015-.46M12.053 10.567h-.02c-.905 0-1.716-.358-2.272-.927-.555.569-1.366.927-2.27.927-.525 0-1.019-.12-1.45-.334C6.447 9.103 7.619 8.285 9 8.285c1.515 0 2.777.982 3.053 2.282z" />
        </G>
      </G>
      <Defs>
        <ClipPath id="clip0_1551_6123">
          <Path fill="#fff" d="M0 0H18V18H0z" />
        </ClipPath>
        <ClipPath id="clip1_1551_6123">
          <Path fill="#fff" transform="translate(3.857 7)" d="M0 0H10.2857V10.2857H0z" />
        </ClipPath>
      </Defs>
    </Svg>
  );
}

export default DateOfBirthIcon;
