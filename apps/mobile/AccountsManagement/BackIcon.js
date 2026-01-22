import * as React from "react";
import { StyleSheet } from "react-native";
import Svg, { Path } from "react-native-svg";
import { useSelector } from "react-redux";
import { responsiveWidth, responsiveHeight } from "react-native-responsive-dimensions";
import { hpFromPx, wpFromPx } from "../config/responsiveConvert";
const BackIconSvg = (props) => {
 const { app_theme } = useSelector((state) => state.App_Theme);

 return (
  <Svg
   width={wpFromPx(21)}
   height={hpFromPx(21)}
   viewBox="0 0 8 14"
   fill="none"
   xmlns="http://www.w3.org/2000/svg"
   {...props}
  >
   <Path
    d="M7 1L1.70711 6.29289C1.31658 6.68342 1.31658 7.31658 1.70711 7.70711L7 13"
    stroke={app_theme.text}
    strokeWidth={2}
    strokeLinecap="round"
   />
  </Svg>
 );
};
export default BackIconSvg;
