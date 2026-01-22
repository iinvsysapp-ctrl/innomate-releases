import React from "react";
import { useEffect, useState } from "react";

const ClearFilledIcon = ({ color = "black" }) => {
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
   <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM15.3 15.3a1 1 0 0 1-1.4 0L12 13.4l-1.9 1.9a1 1 0 0 1-1.4-1.4l1.9-1.9-1.9-1.9a1 1 0 0 1 1.4-1.4L12 10.6l1.9-1.9a1 1 0 0 1 1.4 1.4L13.4 12l1.9 1.9a1 1 0 0 1 0 1.4z" />
  </svg>
 );
};

export default ClearFilledIcon;
