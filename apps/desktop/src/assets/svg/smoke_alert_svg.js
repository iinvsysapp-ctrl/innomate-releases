import React from "react";
import { useState, useEffect } from "react";

const SmokeAlertSVG = (props) => {
 const [dimensions, setDimensions] = useState({ width: 40, height: 40 });

 useEffect(() => {
  const updateDimensions = () => {
   const screenWidth = window.innerWidth;
   const newSize = screenWidth * 0.024;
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
   viewBox="0 0 49 50"
  >
   <path
    fill={props?.color}
    d="M27.958 25.363c-.679-1.626-1.747-3.25-2.69-4.684l-.088-.133C20.106 13.776 18.703 6.87 21.014 0c-4.99 4.726-5.39 12.864-2.532 18.71.675 1.62 1.736 3.239 2.672 4.667l.1.153c2.691 3.695 4.337 7.275 5.004 10.908.513 3.126.205 6.426-.89 9.698 5.068-4.709 5.48-12.895 2.59-18.773m18.294 5.863c-.674-1.617-1.736-3.235-2.674-4.661l-.102-.156c-5.075-6.768-6.477-13.675-4.166-20.545-4.989 4.727-5.39 12.864-2.532 18.71.676 1.623 1.74 3.247 2.68 4.679l.092.14c2.691 3.694 4.337 7.274 5.005 10.909.513 3.126.205 6.425-.89 9.698 5.068-4.71 5.476-12.894 2.587-18.774m-34.998 0c-.675-1.617-1.736-3.235-2.674-4.661l-.102-.156C3.403 19.64 2 12.734 4.312 5.864c-4.99 4.727-5.389 12.865-2.532 18.71.673 1.616 1.733 3.233 2.668 4.66l.104.16c2.69 3.694 4.337 7.275 5.004 10.908.514 3.125.205 6.424-.89 9.698 5.067-4.71 5.477-12.894 2.588-18.774"
   ></path>
  </svg>
 );
};

export default SmokeAlertSVG;
