import * as React from "react";
import Svg, { Path } from "react-native-svg";
import { useResponsive } from "../../config/responsiveConvert";
const NoUser_SVG = (props) => {
  const { wpFromPx, hpFromPx } = useResponsive();
  return (
    <Svg
      width={wpFromPx(53)}
      height={hpFromPx(47)}
      viewBox="0 0 53 47"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <Path
        d="M26.5 1C19.5964 1 14 6.14873 14 12.5C14 18.8513 19.5964 24 26.5 24C33.4036 24 39 18.8513 39 12.5C39 6.14873 33.4036 1 26.5 1Z"
        fill="#D9D9D9"
        stroke="#D9D9D9"
        strokeWidth={2}
      />
      <Path
        d="M17.875 26C9.93591 26 3.5 31.0368 3.5 37.25C3.5 40.9779 7.36155 44 12.125 44H40.875C45.6385 44 49.5 40.9779 49.5 37.25C49.5 31.0368 43.0641 26 35.125 26H17.875Z"
        fill="#D9D9D9"
        stroke="#D9D9D9"
        strokeWidth={2}
        strokeLinecap="round"
      />
    </Svg>
  );
};
export default NoUser_SVG;
