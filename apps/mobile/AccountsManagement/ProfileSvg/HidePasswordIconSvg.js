import * as React from "react";
import Svg, { Path } from "react-native-svg";
import { useResponsive } from "../../config/responsiveConvert";

function HidePasswordIcon(props) {
  const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();

  return (
    <Svg
      //    width={16}
      //    height={17}
      width={wpFromPx(25)}
      height={hpFromPx(35)}
      viewBox="0 0 16 17"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <Path
        d="M2.667 3.167l10.666 10.666M11 11.671c-.902.486-1.921.83-3 .83-2.353 0-4.423-1.636-5.609-2.815-.313-.311-.47-.467-.569-.773a1.623 1.623 0 010-.826c.1-.306.257-.462.57-.774.598-.594 1.42-1.304 2.39-1.862M13 10.256c.222-.195.425-.388.608-.57l.002-.001c.312-.31.469-.467.568-.77.071-.219.071-.61 0-.828-.1-.306-.256-.462-.57-.773C12.423 6.134 10.355 4.5 8 4.5c-.225 0-.448.014-.667.043M8.882 9.5a1.333 1.333 0 01-1.841-1.926"
        stroke="#797979"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export default HidePasswordIcon;
