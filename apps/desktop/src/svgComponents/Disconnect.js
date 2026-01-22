import * as React from "react";
import { useEffect, useState } from "react";
const DisconnectSvg = (props) => {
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
  <svg
   xmlns="http://www.w3.org/2000/svg"
   width={dimensions.width}
   height={dimensions.height}
   viewBox="0 0 226 226"
   fill="none"
   //    {...props}
  >
   <circle cx={113} cy={113} r={102.5} stroke="#fff" strokeWidth={21} />
   <path stroke="#fff" strokeWidth={19} d="m37.662 47.937 149.321 149.321" />
  </svg>
 );
};

export default DisconnectSvg;
