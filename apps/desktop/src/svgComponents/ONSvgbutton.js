import * as React from "react";
import { useEffect, useState } from "react";
import ONOFFLoader from "../components/ONOFFLoader.js";

const ONSvg = ({ loaderState }) => {
  const [dimensions, setDimensions] = useState({ width: 40, height: 40 });

  useEffect(() => {
    const updateDimensions = () => {
      const screenWidth = window.innerWidth;
      const newSize = Math.max(40, screenWidth * 0.042); // Ensures a minimum size
      setDimensions({ width: newSize, height: newSize });
    };

    updateDimensions();
    window.addEventListener("resize", updateDimensions);
    return () => {
      window.removeEventListener("resize", updateDimensions);
    };
  }, []);

  return (
    <div
      style={{
        position: "relative",
        width: dimensions.width,
        height: dimensions.height,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <svg
        width={dimensions.width}
        height={dimensions.height}
        viewBox="0 0 300 300"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <g filter="url(#filter0_i_530_553)">
          <path
            d="M149.75 299.5C232.455 299.5 299.5 232.455 299.5 149.75C299.5 67.0454 232.455 0 149.75 0C67.0454 0 0 67.0454 0 149.75C0 232.455 67.0454 299.5 149.75 299.5Z"
            fill="url(#paint0_linear_530_553)"
          />
        </g>
        <path
          d="M191.068 90.0399C188.634 92.4784 187.267 95.7829 187.267 99.2281C187.267 102.673 188.634 105.978 191.068 108.416C199.245 116.593 204.814 127.011 207.07 138.352C209.326 149.694 208.168 161.449 203.743 172.133C199.318 182.816 191.824 191.948 182.209 198.372C172.594 204.797 161.29 208.226 149.726 208.226C138.163 208.226 126.859 204.797 117.244 198.372C107.629 191.948 100.135 182.816 95.7101 172.133C91.285 161.449 90.1272 149.694 92.3833 138.352C94.6393 127.011 100.208 116.593 108.385 108.416C110.751 105.965 112.06 102.683 112.029 99.2758C111.999 95.869 110.632 92.6102 108.223 90.2012C105.814 87.7921 102.556 86.4254 99.1488 86.3952C95.742 86.365 92.4596 87.6739 90.0083 90.0399C78.181 101.854 70.1235 116.91 66.8553 133.305C63.5871 149.699 65.2549 166.694 71.6479 182.141C78.0408 197.587 88.8716 210.79 102.77 220.079C116.668 229.369 133.009 234.327 149.726 234.327C166.443 234.327 182.785 229.369 196.683 220.079C210.581 210.79 221.412 197.587 227.805 182.141C234.198 166.694 235.866 149.699 232.598 133.305C229.329 116.91 221.272 101.854 209.445 90.0399C207.006 87.6061 203.702 86.2393 200.256 86.2393C196.811 86.2393 193.507 87.6061 191.068 90.0399Z"
          fill="#231F20"
        />
        <path
          d="M149.709 148.456C153.149 148.439 156.443 147.066 158.876 144.634C161.31 142.203 162.686 138.91 162.705 135.47V78.2979C162.705 74.8511 161.336 71.5455 158.899 69.1082C156.461 66.671 153.156 65.3018 149.709 65.3018C146.262 65.3018 142.957 66.671 140.519 69.1082C138.082 71.5455 136.713 74.8511 136.713 78.2979V135.47C136.733 138.91 138.108 142.203 140.542 144.634C142.975 147.066 146.269 148.439 149.709 148.456Z"
          fill="#231F20"
        />
        <defs>
          <filter
            id="filter0_i_530_553"
            x="0"
            y="0"
            width="303.5"
            height="303.5"
            filterUnits="userSpaceOnUse"
            colorInterpolationFilters="sRGB"
          >
            <feFlood floodOpacity="0" result="BackgroundImageFix" />
            <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
            <feColorMatrix
              in="SourceAlpha"
              type="matrix"
              values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
              result="hardAlpha"
            />
            <feOffset dx="6" dy="4" />
            <feGaussianBlur stdDeviation="2" />
            <feComposite in2="hardAlpha" operator="arithmetic" k2="-1" k3="1" />
            <feColorMatrix
              type="matrix"
              values="0 0 0 0 0.269542 0 0 0 0 1 0 0 0 0 0.00392157 0 0 0 1 0"
            />
            <feBlend mode="normal" in2="shape" result="effect1_innerShadow_530_553" />
          </filter>
          <linearGradient
            id="paint0_linear_530_553"
            x1="255.288"
            y1="48.2052"
            x2="54.4805"
            y2="258.711"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#5DDF00" />
            <stop offset="1" stopColor="#287900" />
          </linearGradient>
        </defs>
      </svg>
      <ONOFFLoader loadingOnOff={loaderState} />
    </div>
  );
};

export default ONSvg;
