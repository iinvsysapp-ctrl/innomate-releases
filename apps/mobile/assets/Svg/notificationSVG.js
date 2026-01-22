import * as React from "react";
import Svg, { Rect, G, Path, Defs, ClipPath } from "react-native-svg";
import { useResponsive } from "../../config/responsiveConvert";

function NotificationSVG(props) {
  const { wpFromPx, hpFromPx } = useResponsive();
  return (
    <Svg 
      width={wpFromPx(40)}
      height={hpFromPx(40)}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <Rect width={36} height={36} rx={18} fill="#FF9F43" />
      <G clipPath="url(#clip0_1839_7222)">
        <Path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M12.458 14.907a5.542 5.542 0 0111.083 0v2.98l1.443 2.885a.87.87 0 01-.779 1.26h-3.138a3.168 3.168 0 01-6.134 0h-3.138a.87.87 0 01-.78-1.26l1.443-2.885v-2.98zm4.17 7.125a1.584 1.584 0 002.743 0h-2.742zM18 10.949a3.958 3.958 0 00-3.959 3.958v2.98c0 .245-.057.488-.167.707l-.926 1.855h10.104l-.926-1.855a1.584 1.584 0 01-.168-.707v-2.98A3.958 3.958 0 0018 10.949z"
          fill="#F2F2F2"
        />
      </G>
      <Defs>
        <ClipPath id="clip0_1839_7222">
          <Path fill="#fff" transform="translate(10.924 9.365)" d="M0 0H14.1521V17.2696H0z" />
        </ClipPath>
      </Defs>
    </Svg>
  );
}

export default NotificationSVG;
