import React from "react";
import { useEffect, useState } from "react";

const DownArrowFillIcon = ({ width = 24, height = 24, color = "white" }) => {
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
   viewBox="0 0 24 24"
   fill={color}
  >
   <path d="M12 16.5L4.5 9h15L12 16.5z" />
  </svg>
 );
};

export default DownArrowFillIcon;
