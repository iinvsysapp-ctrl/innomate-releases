import * as React from "react";
import Svg, { G, Path, Defs, ClipPath } from "react-native-svg";
import { useResponsive } from "../../config/responsiveConvert";

function ShowPasswordIcon(props) {
  const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();

  return (
    <Svg
      //    width={14}
      //    height={15}
      width={wpFromPx(25)}
      height={hpFromPx(35)}
      viewBox="0 0 14 15"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <G
        clipPath="url(#clip0_1503_27229)"
        stroke="#797979"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <Path d="M13.23 6.746c.166.207.258.476.258.754 0 .279-.092.547-.258.754C12.18 9.525 9.79 12 7 12 4.21 12 1.82 9.525.77 8.254A1.208 1.208 0 01.512 7.5c0-.278.092-.547.258-.754C1.82 5.475 4.21 3 7 3c2.79 0 5.18 2.475 6.23 3.746z" />
        <Path d="M7 9.5a2 2 0 100-4 2 2 0 000 4z" />
        <Path d="M13.23 6.746c.166.207.258.476.258.754 0 .279-.092.547-.258.754C12.18 9.525 9.79 12 7 12 4.21 12 1.82 9.525.77 8.254A1.208 1.208 0 01.512 7.5c0-.278.092-.547.258-.754C1.82 5.475 4.21 3 7 3c2.79 0 5.18 2.475 6.23 3.746z" />
        <Path d="M7 9.5a2 2 0 100-4 2 2 0 000 4z" />
      </G>
      <Defs>
        <ClipPath id="clip0_1503_27229">
          <Path fill="#fff" transform="translate(0 .5)" d="M0 0H14V14H0z" />
        </ClipPath>
      </Defs>
    </Svg>
  );
}

export default ShowPasswordIcon;
