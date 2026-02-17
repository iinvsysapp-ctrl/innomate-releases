import React from "react";
import Svg, { Path, Circle } from "react-native-svg";

const ScheduleInfo = (props) => (
 <Svg
  xmlns="http://www.w3.org/2000/svg"
  width="30"
  height="28"
  fill="none"
  viewBox="0 0 20 22"
  {...props}
 >
  <Circle cx="10" cy="10" r="9.5" stroke="#AAA"></Circle>
  <Path
   fill="#AAA"
   d="M10.5 11.564a.46.46 0 0 1-.36-.144.73.73 0 0 1-.144-.408l-.36-4.584q-.036-.444.192-.708.228-.276.672-.276.432 0 .648.276.228.264.192.708l-.36 4.584q-.012.264-.144.408a.41.41 0 0 1-.336.144m0 2.496q-.408 0-.66-.252a.9.9 0 0 1-.24-.648q0-.384.24-.624.252-.252.66-.252.42 0 .648.252.24.24.24.624 0 .396-.24.648-.228.252-.648.252"
  ></Path>
 </Svg>
);

export default ScheduleInfo;
