import * as React from "react";
import { Image } from "react-native";
import Svg, { Path, Circle } from "react-native-svg";

const Alexa_svg = (props) => {
 return (
  <Svg
   xmlns="http://www.w3.org/2000/svg"
   x="0px"
   y="0px"
   width={75}
   height={75}
   viewBox="0 1 48 48"
   //    {...props}
  >
   <Path
    fill="#29b6f6"
    fillRule="evenodd"
    d="M24 4C12.96 4 4.01 12.954 4.01 24c0 10.141 7.545 18.519 17.325 19.823v-4.03a2.65 2.65 0 00-1.793-2.519c-5.643-1.897-9.68-7.293-9.531-13.611a13.946 13.946 0 0114.133-13.662c7.662.078 13.849 6.316 13.849 14 0 .72-.056 1.44-.164 2.151-1.713 11.291-16.412 17.637-16.492 17.672.871.115 1.76.176 2.663.176 11.04 0 19.99-8.954 19.99-20S35.04 4 24 4"
    clipRule="evenodd"
   />
  </Svg>
 );
};

const Siri_image = () => {
 return (
  <Image source={require("../images/siri_logo.png")} style={{ width: 75, height: 75 }} />
 );
};

const Google_assistant_svg = () => {
 return (
  <Svg
   xmlns="http://www.w3.org/2000/svg"
   x="0px"
   y="0px"
   width={75}
   height={75}
   viewBox="0 0 48 48"
  >
   <Circle cx={15.5} cy={16.5} r={12.5} fill="#1976d2" />
   <Path fill="#4caf50" d="M44 17.5a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
   <Path fill="#ff3d00" d="M39 25a5 5 0 11-10 0 5 5 0 0110 0z" />
   <Path fill="#ffc107" d="M40 38a6 6 0 11-12 0 6 6 0 0112 0z" />
  </Svg>
 );
};
export { Siri_image, Alexa_svg, Google_assistant_svg };
