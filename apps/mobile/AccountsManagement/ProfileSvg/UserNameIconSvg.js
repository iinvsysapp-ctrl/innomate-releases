import * as React from "react";
import Svg, { Path } from "react-native-svg";
import { hpFromPx, useResponsive, wpFromPx } from "../../config/responsiveConvert";
import { useSelector } from "react-redux";

function UserNameIcon(props) {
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
      <Path
        d="M16.254 2.914H1.746c-.61 0-1.103.494-1.103 1.103v9.967c0 .61.494 1.103 1.103 1.103h14.508c.61 0 1.103-.494 1.103-1.103V4.017c0-.609-.494-1.103-1.103-1.103zM12.034 7.56h2.554M12.034 10.092h2.554"
        stroke={app_theme.text}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M4.51 7.983a2.11 2.11 0 104.218 0 2.11 2.11 0 00-4.219 0z"
        stroke={app_theme.text}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M3.412 12.18a4.075 4.075 0 011.368-1.53 3.364 3.364 0 011.84-.558c.644 0 1.277.192 1.84.557a4.075 4.075 0 011.367 1.53"
        stroke={app_theme.text}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export default UserNameIcon;
