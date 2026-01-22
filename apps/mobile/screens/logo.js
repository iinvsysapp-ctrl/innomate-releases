import * as React from "react";
import { Dimensions } from "react-native";
import Svg, { Circle, ClipPath, Image } from "react-native-svg";
const { width } = Dimensions.get("window");
import { elementProps } from "../helper/elementid";

const Logo = (props) => {
 return (
  <Svg {...elementProps("AppLogo")} height={160} width={width}>
   <Image
    href={require("../assets/images/logo.png")}
    y={10}
    width={width}
    height={200}
    preserveAspectRatio="xMidYMid"
    clipPath="url(#clip)"
   ></Image>
  </Svg>
 );
};
export default Logo;
