import * as React from "react";
import { useState, useEffect } from "react";

const High_voltage = (props) => {
 const [dimensions, setDimensions] = useState({ width: 40, height: 40 });

 useEffect(() => {
  const updateDimensions = () => {
   const screenWidth = window.innerWidth;
   const newSize = Math.min(screenWidth * 0.024, 25); 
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
   viewBox="0 0 55 50"
  >
   <path
    fill={props?.color}
    d="M53.953 42.953 31.572 2.451A4.75 4.75 0 0 0 27.415 0h-.284a4.75 4.75 0 0 0-4.157 2.453L.593 42.953A4.76 4.76 0 0 0 0 45.25C0 47.87 2.13 50 4.75 50h45.046c2.619 0 4.75-2.13 4.75-4.75 0-.803-.205-1.593-.593-2.297M36.091 29.148l-13.637 15.91a1.14 1.14 0 0 1-1.451.232 1.14 1.14 0 0 1-.466-1.394l3.922-9.805h-5.14a1.137 1.137 0 0 1-1.07-1.518l5.681-15.91A1.14 1.14 0 0 1 25 15.91h7.955a1.136 1.136 0 0 1 1.054 1.558l-3.922 9.806h5.14a1.135 1.135 0 0 1 .864 1.875"
   ></path>
  </svg>
 );
};

export default High_voltage;
