import { useEffect, useState } from "react";

const LogoSvg = (props) => {
 const [dimensions, setDimensions] = useState({ width: 40, height: 40 });

 useEffect(() => {
  const updateDimensions = () => {
   const screenWidth = window.innerWidth;
   const newSize = screenWidth * props.width;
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
   viewBox="0 0 252 263"
   fill="none"
   //    {...props}
  >
   <path
    stroke="#fff"
    strokeOpacity={0.93}
    strokeWidth={70}
    d="M35 81.604v85.074a8 8 0 0 0 2.4 5.713l53.47 52.415a8 8 0 0 0 5.6 2.287h61.572a8 8 0 0 0 5.731-2.417l50.957-52.308a7.994 7.994 0 0 0 2.27-5.582V85.497a8 8 0 0 0-3.064-6.296L148.635 28"
   />
  </svg>
 );
};
export default LogoSvg;
