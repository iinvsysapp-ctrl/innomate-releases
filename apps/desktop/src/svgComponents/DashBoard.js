import * as React from "react";
import { useEffect, useState } from "react";
const Dashboard = (props) => {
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
   viewBox="0 0 180 158"
   fill="none"
   //    {...props}
  >
   <path
    fill={props.color}
    d="M109.26 140.975v-46.25c0-1.735-.506-3.108-1.518-4.12-1.012-1.011-2.385-1.517-4.119-1.517H76.596c-1.687 0-3.06.506-4.12 1.518-1.06 1.011-1.59 2.384-1.59 4.119v46.25h38.374Zm-84.84-1.084V86.486l61.137-51.308c3.035-2.554 6.07-2.554 9.105 0l61.065 51.308v53.405c0 5.347-1.59 9.539-4.77 12.574-3.18 3.083-7.54 4.625-13.08 4.625H42.342c-5.54 0-9.925-1.542-13.152-4.625-3.18-3.035-4.77-7.227-4.77-12.574ZM.428 74.563c0-2.506 1.084-4.65 3.252-6.432l75.3-63.233C82.402 2.056 86.136.635 90.183.635c4.046 0 7.78 1.421 11.201 4.263l75.156 63.233c2.12 1.734 3.18 3.926 3.18 6.576 0 2.36-.795 4.24-2.385 5.637-1.542 1.349-3.469 2.023-5.781 2.023a8.102 8.102 0 0 1-3.541-.795 19.143 19.143 0 0 1-3.108-2.023L93.65 19.64c-1.108-.964-2.264-1.446-3.468-1.446-1.205 0-2.361.482-3.47 1.446L15.315 79.549c-.963.77-1.999 1.445-3.107 2.023a8.104 8.104 0 0 1-3.541.795c-2.505 0-4.505-.747-5.998-2.24-1.494-1.542-2.24-3.396-2.24-5.564Zm133.619-36.784V20.363c0-1.686.506-3.01 1.517-3.974 1.012-.964 2.337-1.446 3.975-1.446h11.201c1.686 0 3.011.482 3.975 1.446.963.963 1.445 2.288 1.445 3.974v35.989l-22.113-18.573Z"
   />
  </svg>
 );
};
export default Dashboard;
