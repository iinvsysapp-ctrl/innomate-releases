import * as React from "react";
import Svg, { Path } from "react-native-svg";
import { useResponsive } from "../config/responsiveConvert";
import { useSelector } from "react-redux";
const RightArrowSvg = (props) => {
  const { app_theme } = useSelector((state) => state.App_Theme);
  const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();
  return (
    <Svg
      //   width={8}
      //   height={13}
      width={wpFromPx(8)} // 2% of screen width
      height={hpFromPx(13)} // 3% of screen height
      viewBox="0 0 8 13"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <Path
        d="M1.22969 1.06594C1.075 0.925315 0.835935 0.939377 0.69531 1.09406C0.554685 1.24875 0.568748 1.48781 0.723435 1.62844L6.16562 6.55031C6.30625 6.67688 6.30625 6.85969 6.16562 6.98625L0.723435 11.7394C0.568748 11.88 0.554686 12.1191 0.681248 12.2738C0.821873 12.4284 1.06094 12.4425 1.21562 12.3159L6.65781 7.54875C7.13594 7.12688 7.15 6.42375 6.67187 5.98781L1.22969 1.06594Z"
        fill={app_theme.text}
      />
    </Svg>
  );
};
export default RightArrowSvg;
