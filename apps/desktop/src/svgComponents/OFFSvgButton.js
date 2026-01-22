import * as React from "react";
import { useEffect, useState } from "react";
import ONOFFLoader from "../components/ONOFFLoader.js";

const OFFSvgButton = ({ loaderState }) => {
  const [dimensions, setDimensions] = useState({ width: 48, height: 48 });

  useEffect(() => {
    const updateDimensions = () => {
      const screenWidth = window.innerWidth;
      const newSize = Math.max(screenWidth * 0.042, 32); // Ensuring a minimum size
      setDimensions({ width: newSize, height: newSize });
    };

    updateDimensions();
    window.addEventListener("resize", updateDimensions);
    return () => window.removeEventListener("resize", updateDimensions);
  }, []);

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <svg
        width={dimensions.width}
        height={dimensions.height}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <g filter="url(#filter0_i_1263_1690)">
          <path
            d="M24 48C37.2548 48 48 37.2548 48 24C48 10.7452 37.2548 0 24 0C10.7452 0 0 10.7452 0 24C0 37.2548 10.7452 48 24 48Z"
            fill="url(#paint0_linear_1263_1690)"
          />
        </g>
        <path
          d="M30.6241 14.4306C30.2341 14.8215 30.015 15.3511 30.015 15.9032C30.015 16.4554 30.2341 16.985 30.6241 17.3758C31.9346 18.6862 32.827 20.3559 33.1886 22.1735C33.5502 23.9912 33.3646 25.8752 32.6554 27.5874C31.9462 29.2997 30.7452 30.7631 29.2043 31.7927C27.6633 32.8224 25.8517 33.3719 23.9984 33.3719C22.1451 33.3719 20.3335 32.8224 18.7925 31.7927C17.2516 30.7631 16.0506 29.2997 15.3414 27.5874C14.6322 25.8752 14.4466 23.9912 14.8082 22.1735C15.1697 20.3559 16.0622 18.6862 17.3727 17.3758C17.7519 16.9829 17.9616 16.4569 17.9568 15.9109C17.952 15.3649 17.7329 14.8426 17.3468 14.4565C16.9607 14.0704 16.4385 13.8514 15.8925 13.8465C15.3465 13.8417 14.8204 14.0515 14.4275 14.4306C12.532 16.324 11.2407 18.7371 10.7169 21.3646C10.1931 23.9921 10.4604 26.7159 11.485 29.1914C12.5096 31.6669 14.2454 33.7829 16.4728 35.2717C18.7002 36.7605 21.3192 37.5551 23.9984 37.5551C26.6776 37.5551 29.2965 36.7605 31.524 35.2717C33.7514 33.7829 35.4872 31.6669 36.5118 29.1914C37.5364 26.7159 37.8037 23.9921 37.2799 21.3646C36.7561 18.7371 35.4648 16.324 33.5693 14.4306C33.1784 14.0406 32.6488 13.8215 32.0967 13.8215C31.5445 13.8215 31.0149 14.0406 30.6241 14.4306Z"
          fill="#231F20"
        />
        <path
          d="M23.9965 23.7924C24.5478 23.7897 25.0758 23.5696 25.4657 23.18C25.8557 22.7903 26.0762 22.2626 26.0794 21.7113V12.5484C26.0794 11.996 25.8599 11.4662 25.4693 11.0756C25.0787 10.685 24.5489 10.4656 23.9965 10.4656C23.4441 10.4656 22.9143 10.685 22.5237 11.0756C22.1331 11.4662 21.9137 11.996 21.9137 12.5484V21.7113C21.9168 22.2626 22.1373 22.7903 22.5273 23.18C22.9173 23.5696 23.4452 23.7897 23.9965 23.7924Z"
          fill="#231F20"
        />
        <defs>
          <linearGradient
            id="paint0_linear_1263_1690"
            x1={40.9143}
            y1={7.72572}
            x2={8.73143}
            y2={41.4629}
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#DF0000" />
            <stop offset={1} stopColor="#790000" />
          </linearGradient>
        </defs>
      </svg>
      <ONOFFLoader loadingOnOff={loaderState} />
    </div>
  );
};

export default OFFSvgButton;
