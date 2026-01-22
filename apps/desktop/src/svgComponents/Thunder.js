import React from "react";
import { useEffect, useState } from "react";

function Thunder() {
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
   fill="yellow"
  >
   <path d="M13 2l-8 13h6v7l8-13h-6z" />
  </svg>
 );
}

export default Thunder;
