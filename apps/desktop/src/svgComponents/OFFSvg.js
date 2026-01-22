import * as React from "react";
import { useEffect, useState } from "react";
import ONOFFLoader from "../components/ONOFFLoader.js";

const OFFSvg = ({ loaderState }) => {
 const [dimensions, setDimensions] = useState({ width: 40, height: 40 });

 useEffect(() => {
  const updateDimensions = () => {
   const screenWidth = window.innerWidth;
   const newSize = screenWidth * 0.042;
   setDimensions({ width: newSize, height: newSize });
  };

  updateDimensions();

  window.addEventListener("resize", updateDimensions);

  return () => {
   window.removeEventListener("resize", updateDimensions);
  };
 }, []);
 return (
  <div
   style={{
    position: "relative",
    width: "100%",
    height: "100%",
    // background: "red",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
   }}
  >
   <svg
    xmlns="http://www.w3.org/2000/svg"
    width={dimensions.width}
    height={dimensions.height}
    viewBox="0 0 300 300"
    fill="none"
   >
    <g filter="url(#a)">
     <path
      fill="url(#b)"
      d="M149.75 299.5c82.705 0 149.75-67.045 149.75-149.75S232.455 0 149.75 0 0 67.045 0 149.75 67.045 299.5 149.75 299.5Z"
     />
    </g>
    <path
     fill="#231F20"
     d="M191.068 90.04a13.006 13.006 0 0 0 0 18.376 58.47 58.47 0 0 1 12.675 63.717 58.464 58.464 0 0 1-54.017 36.093 58.463 58.463 0 0 1-54.016-36.093 58.468 58.468 0 0 1 12.675-63.717A12.996 12.996 0 0 0 90.008 90.04a84.5 84.5 0 0 0 12.762 130.039 84.494 84.494 0 0 0 93.913 0 84.502 84.502 0 0 0 12.762-130.04 13.008 13.008 0 0 0-18.377 0Z"
    />
    <path
     fill="#231F20"
     d="M149.709 148.456a13.061 13.061 0 0 0 12.997-12.986V78.298a12.998 12.998 0 0 0-22.186-9.19 12.994 12.994 0 0 0-3.807 9.19v57.172a13.062 13.062 0 0 0 12.996 12.986Z"
    />
    <defs>
     <linearGradient
      id="b"
      x1={255.288}
      x2={54.48}
      y1={48.205}
      y2={258.711}
      gradientUnits="userSpaceOnUse"
     >
      <stop stopColor="#DF0000" />
      <stop offset={1} stopColor="#790000" />
     </linearGradient>
     <filter
      id="a"
      width={303.5}
      height={303.5}
      x={0}
      y={0}
      colorInterpolationFilters="sRGB"
      filterUnits="userSpaceOnUse"
     >
      <feFlood floodOpacity={0} result="BackgroundImageFix" />
      <feBlend in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
      <feColorMatrix
       in="SourceAlpha"
       result="hardAlpha"
       values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
      />
      <feOffset dx={6} dy={4} />
      <feGaussianBlur stdDeviation={2} />
      <feComposite in2="hardAlpha" k2={-1} k3={1} operator="arithmetic" />
      <feColorMatrix values="0 0 0 0 1 0 0 0 0 0.00392157 0 0 0 0 0.00392157 0 0 0 1 0" />
      <feBlend in2="shape" result="effect1_innerShadow_12_1197" />
     </filter>
    </defs>
   </svg>
   {/* <Loader loadingOnOff={loaderState} /> */}
   <ONOFFLoader loadingOnOff={loaderState} />
  </div>
 );
};

export default OFFSvg;
