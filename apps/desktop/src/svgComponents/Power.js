import * as React from "react";
import { useEffect, useState } from "react";
const PowerSvg = (props) => {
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
   //    {...props}
  >
   <path
    fill="#fff"
    d="M33.836 55.649c-3.476 0-6.747-.664-9.814-1.992a25.625 25.625 0 0 1-8.116-5.485 26.18 26.18 0 0 1-5.485-8.116C9.094 36.99 8.43 33.719 8.43 30.243c0-3.476.664-6.747 1.992-9.814a25.88 25.88 0 0 1 5.485-8.091 26.053 26.053 0 0 1 8.092-5.51c3.066-1.328 6.337-1.992 9.813-1.992 3.493 0 6.772.664 9.838 1.992a25.971 25.971 0 0 1 8.116 5.51 25.676 25.676 0 0 1 5.51 8.091c1.328 3.067 1.992 6.338 1.992 9.814s-.664 6.747-1.992 9.813a25.97 25.97 0 0 1-5.51 8.116 25.625 25.625 0 0 1-8.116 5.485c-3.066 1.328-6.337 1.992-9.813 1.992ZM27.12 42.171c1.607 0 2.583-.779 2.927-2.336l3.665-14.659h.197l3.689 14.659c.344 1.557 1.303 2.336 2.877 2.336 1.558 0 2.525-.779 2.903-2.336l4.648-18.692c.049-.132.074-.263.074-.394.016-.131.024-.262.024-.393 0-.64-.197-1.165-.59-1.575-.394-.41-.926-.614-1.599-.614-.672 0-1.188.18-1.55.54-.36.361-.622.935-.786 1.722l-3.345 15.298h-.172L36.22 20.183c-.295-1.262-1.098-1.893-2.41-1.893-1.328 0-2.131.63-2.41 1.893l-3.837 15.544h-.197L24.022 20.43c-.13-.787-.385-1.36-.762-1.721-.36-.361-.877-.541-1.55-.541-.655 0-1.188.205-1.598.614-.394.41-.59.935-.59 1.575a3.168 3.168 0 0 0 .098.787l4.648 18.692c.361 1.557 1.312 2.336 2.853 2.336Z"
   />
  </svg>
 );
};

export default PowerSvg;
