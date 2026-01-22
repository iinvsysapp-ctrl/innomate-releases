import * as React from "react";
import { useEffect, useState } from "react";
const CurentSvg = (props) => {
 const [dimensions, setDimensions] = useState({ width: 40, height: 40 });

 useEffect(() => {
  const updateDimensions = () => {
   const screenWidth = window.innerWidth;
   const newSize = screenWidth * 0.01;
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
   viewBox="4 4 60 50"
   fill="none"
   {...props}
  >
   <path
    fill="#fff"
    d="M33.725 55.649c-3.476 0-6.747-.664-9.813-1.992a25.623 25.623 0 0 1-8.116-5.485 26.178 26.178 0 0 1-5.485-8.116C8.983 36.99 8.32 33.719 8.32 30.243c0-3.476.664-6.747 1.992-9.814a25.88 25.88 0 0 1 5.485-8.091 26.052 26.052 0 0 1 8.091-5.51c3.067-1.328 6.338-1.992 9.814-1.992 3.492 0 6.772.664 9.838 1.992a25.971 25.971 0 0 1 8.116 5.51 25.676 25.676 0 0 1 5.51 8.091c1.327 3.067 1.991 6.338 1.991 9.814s-.664 6.747-1.992 9.813a25.97 25.97 0 0 1-5.509 8.116 25.625 25.625 0 0 1-8.116 5.485c-3.066 1.328-6.337 1.992-9.814 1.992Zm-8.091-13.552c.574 0 1.05-.147 1.426-.442.394-.312.689-.828.886-1.55l1.574-4.6h8.387l1.574 4.6c.213.705.508 1.213.885 1.525.394.311.877.467 1.451.467.672 0 1.213-.197 1.623-.59.41-.393.615-.902.615-1.525 0-.213-.024-.443-.074-.688a4.359 4.359 0 0 0-.22-.886l-6.519-17.757c-.623-1.755-1.811-2.632-3.566-2.632-1.705 0-2.87.877-3.492 2.632L23.69 38.408a4.808 4.808 0 0 0-.27.886c-.034.245-.05.475-.05.688 0 .623.197 1.132.59 1.525.41.394.968.59 1.673.59Zm4.919-10.084 3.025-9.247h.27l3.026 9.247h-6.321Z"
   />
  </svg>
 );
};

export default CurentSvg;
