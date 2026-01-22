import * as React from "react";
import { useEffect, useState } from "react";
const VoltageSvg = (props) => {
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
    d="M33.836 55.649c-3.476 0-6.747-.664-9.814-1.992a25.625 25.625 0 0 1-8.116-5.485 26.18 26.18 0 0 1-5.485-8.116C9.094 36.99 8.43 33.719 8.43 30.243c0-3.476.664-6.747 1.992-9.814a25.88 25.88 0 0 1 5.485-8.091 26.053 26.053 0 0 1 8.092-5.51c3.066-1.328 6.337-1.992 9.813-1.992 3.493 0 6.772.664 9.838 1.992a25.971 25.971 0 0 1 8.116 5.51 25.676 25.676 0 0 1 5.51 8.091c1.328 3.067 1.992 6.338 1.992 9.814s-.664 6.747-1.992 9.813a25.97 25.97 0 0 1-5.51 8.116 25.625 25.625 0 0 1-8.116 5.485c-3.066 1.328-6.337 1.992-9.813 1.992Zm-.025-13.478c.984 0 1.77-.238 2.361-.713.59-.492 1.066-1.246 1.427-2.263l6.542-17.388c.066-.246.115-.468.148-.664.049-.197.073-.402.073-.615 0-.705-.238-1.271-.713-1.697-.46-.443-1.066-.664-1.82-.664-.689 0-1.23.172-1.623.516-.394.344-.705.902-.935 1.672L33.91 36.76h-.173l-5.386-16.404c-.213-.771-.525-1.329-.934-1.673-.394-.344-.935-.516-1.624-.516-.738 0-1.344.22-1.82.664-.459.426-.688.992-.688 1.697 0 .393.081.82.245 1.279l6.543 17.462c.36 1.033.828 1.779 1.402 2.238.573.443 1.352.664 2.336.664Z"
   />
  </svg>
 );
};

export default VoltageSvg;
