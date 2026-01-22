import React from "react";
import { useEffect, useState } from "react";

const CameraFillIcon = ({ color = "white" }) => {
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
   <path d="M20 5h-3.2l-1.4-2.8A2 2 0 0 0 13.7 1H10.3c-.8 0-1.5.4-1.9 1.2L7 5H4a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h16a3 3 0 0 0 3-3V8a3 3 0 0 0-3-3zM12 17a5 5 0 1 1 0-10 5 5 0 0 1 0 10zm0-2a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" />
  </svg>
 );
};

export default CameraFillIcon;
