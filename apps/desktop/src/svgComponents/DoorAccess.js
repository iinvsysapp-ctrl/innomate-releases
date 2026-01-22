import React from "react";
import { useEffect, useState } from "react";

const DoorAccessFillIcon = ({ color = "black" }) => {
 const [dimensions, setDimensions] = useState({ width: 40, height: 40 });
 useEffect(() => {
  const updateDimensions = () => {
   const screenWidth = window.innerWidth;
   const newSize = screenWidth * 0.018;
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
   <path d="M5 3a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2H5zm8 7h3a1 1 0 1 1 0 2h-3a1 1 0 1 1 0-2z" />
  </svg>
 );
};

export default DoorAccessFillIcon;
