import * as React from "react";
import Svg, { Path } from "react-native-svg";
import { useSelector } from "react-redux";
import { useResponsive } from "../../config/responsiveConvert";

function Default_Avatar(props) {
  const { isTablet } = useSelector((state) => state.SystemInfo);
  const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();
  return (
    <Svg
      width={wpFromPx(isTablet ? 51 : 36)}
      height={hpFromPx(isTablet ? 51 : 36)}
      viewBox="0 0 41 42"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <Path
        d="M20.5 38.084c9.435 0 17.083-7.649 17.083-17.084 0-9.434-7.648-17.083-17.083-17.083-9.435 0-17.083 7.649-17.083 17.083 0 9.435 7.648 17.084 17.083 17.084z"
        fill="#AEB9BB"
        stroke="#AEB9BB"
        strokeWidth={3.75}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        opacity={0.4}
        d="M20.706 22.332a1.643 1.643 0 00-.41 0 5.585 5.585 0 01-5.398-5.586 5.596 5.596 0 015.603-5.603 5.607 5.607 0 015.604 5.603c-.018 3.024-2.392 5.484-5.399 5.586z"
        fill="#fff"
        stroke="#fff"
        strokeWidth={3.75}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        opacity={0.34}
        d="M32.014 33.608A16.97 16.97 0 0120.5 38.083a16.97 16.97 0 01-11.515-4.475c.171-1.606 1.196-3.178 3.024-4.408 4.681-3.11 12.334-3.11 16.981 0 1.828 1.23 2.853 2.802 3.024 4.408z"
        fill="#fff"
        stroke="#fff"
        strokeWidth={3.75}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export default Default_Avatar;
