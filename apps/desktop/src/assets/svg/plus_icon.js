import * as React from "react";
import { useState, useEffect } from "react";

const PlusIconSVG = (props) => {
 const [dimensions, setDimensions] = useState({ width: 40, height: 40 });

 useEffect(() => {
  const updateDimensions = () => {
   const screenWidth = window.innerWidth;
   const newSize = screenWidth * 0.015;
   setDimensions({ width: newSize, height: newSize });
  };

  updateDimensions();

  window.addEventListener("resize", updateDimensions);

  return () => {
   window.removeEventListener("resize", updateDimensions);
  };
 }, []);
 return (
  <svg
   xmlns="http://www.w3.org/2000/svg"
   width={dimensions.width}
   height={dimensions.height}
   fill="none"
   viewBox="0 0 25 25"
  >
   <path
    fill="#000"
    d="M9.903.805h5.292v9.016h9.016v5.292h-9.016v9.016H9.903v-9.016H.887V9.821h9.016z"
   ></path>
  </svg>
 );
};

export default PlusIconSVG;
