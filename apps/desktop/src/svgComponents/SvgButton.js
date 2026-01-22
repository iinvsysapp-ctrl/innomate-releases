import * as React from "react";
import { useEffect, useState } from "react";
import ONOFFLoader from "../components/ONOFFLoader.js";

const SvgButton = ({ loaderState, onOffState, svgsize }) => {
	const [dimensions, setDimensions] = useState({ width: 102, height: 102 });

	const [isPressed, setIsPressed] = useState(false);

	return (
		<div
			style={{
				position: "relative",
				width: "100%",
				height: "100%",
				display: "flex",
				justifyContent: "center",
				alignItems: "center",
				cursor: "pointer",
			}}
			onMouseDown={() => setIsPressed(true)}
			onMouseUp={() => setIsPressed(false)}
			onMouseLeave={() => setIsPressed(false)} // Handle if mouse leaves before release
		>
			<svg
				width={dimensions.width}
				height={dimensions.height}
				viewBox="0 0 164 164"
				fill="none"
				xmlns="http://www.w3.org/2000/svg"
			>
				<circle cx={82} cy={82} r={82} fill={onOffState ? "#39A739" : "rgba(238, 62, 62, 1)"} />
				<g
					filter="url(#filter0_dddi_1455_6121)"
					style={{
						transformOrigin: "center",
						transform: isPressed ? "scale(0.95)" : "scale(1)",
						transition: "transform 0.1s ease",
					}}
				>
					<circle cx={82} cy={82} r={68} fill="url(#paint0_linear_1455_6121)" />
				</g>
				<g
					filter="url(#filter1_i_1455_6121)"
					style={{
						transformOrigin: "center",
						transform: isPressed ? "scale(0.95)" : "scale(1)",
						transition: "transform 0.1s ease",
					}}
				>
					<path
						d="M82 86.0013C80.9847 86.0013 80.1343 85.6573 79.4487 84.9693C78.7631 84.2813 78.4191 83.4309 78.4167 82.418V53.7513C78.4167 52.736 78.7607 51.8856 79.4487 51.2C80.1367 50.5144 80.9871 50.1704 82 50.168C83.0129 50.1656 83.8645 50.5096 84.5549 51.2C85.2453 51.8904 85.5881 52.7408 85.5833 53.7513V82.418C85.5833 83.4333 85.2393 84.2849 84.5513 84.9729C83.8633 85.6609 83.0129 86.0037 82 86.0013ZM82 118.251C77.5208 118.251 73.3259 117.401 69.4153 115.7C65.5047 113.999 62.1006 111.7 59.2028 108.802C56.3051 105.904 54.0058 102.5 52.3049 98.5896C50.604 94.679 49.7524 90.4829 49.75 86.0013C49.75 82.3583 50.3472 78.8191 51.5417 75.3839C52.7361 71.9487 54.4681 68.7989 56.7375 65.9346C57.3944 65.0985 58.2306 64.696 59.2458 64.7271C60.2611 64.7581 61.1569 65.1606 61.9333 65.9346C62.5903 66.5916 62.8889 67.3978 62.8292 68.3534C62.7694 69.309 62.441 70.2048 61.8438 71.0409C60.2313 73.1909 59.0069 75.5499 58.1708 78.118C57.3347 80.686 56.9167 83.3138 56.9167 86.0013C56.9167 92.9888 59.3509 98.9168 64.2195 103.785C69.0881 108.654 75.0149 111.087 82 111.085C88.9851 111.082 94.9131 108.649 99.7841 103.785C104.655 98.9216 107.088 92.9936 107.083 86.0013C107.083 83.2541 106.681 80.5809 105.876 77.9818C105.071 75.3827 103.801 73.0093 102.067 70.8617C101.469 70.0853 101.141 69.2349 101.081 68.3104C101.022 67.3859 101.32 66.594 101.977 65.9346C102.694 65.218 103.56 64.8453 104.575 64.8166C105.59 64.788 106.426 65.1606 107.083 65.9346C109.413 68.8013 111.19 71.9367 112.415 75.3409C113.641 78.7451 114.252 82.2985 114.25 86.0013C114.25 90.4805 113.4 94.6766 111.699 98.5896C109.998 102.503 107.698 105.907 104.801 108.802C101.903 111.697 98.4989 113.997 94.5882 115.7C90.6776 117.403 86.4816 118.254 82 118.251Z"
						fill={onOffState ? "#39A739" : "rgba(238, 62, 62, 1)"}
					/>
				</g>
				<defs>
					<filter
						id="filter0_dddi_1455_6121"
						x="0"
						y="0"
						width="200%"
						height="200%"
						filterUnits="userSpaceOnUse"
						colorInterpolationFilters="sRGB"
					>
						<feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="black" floodOpacity="0.5" />
					</filter>
					<filter
						id="filter1_i_1455_6121"
						x={49.75}
						y={50.168}
						width={64.5}
						height={70.082}
						filterUnits="userSpaceOnUse"
						colorInterpolationFilters="sRGB"
					>
						<feFlood floodOpacity={0} result="BackgroundImageFix" />
						<feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
						<feColorMatrix
							in="SourceAlpha"
							type="matrix"
							values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
							result="hardAlpha"
						/>
						<feOffset dy={2} />
						<feGaussianBlur stdDeviation={1} />
						<feComposite in2="hardAlpha" operator="arithmetic" k2={-1} k3={1} />
						<feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0" />
						<feBlend mode="normal" in2="shape" result="effect1_innerShadow_1455_6121" />
					</filter>
					<linearGradient
						id="paint0_linear_1455_6121"
						x1={142.253}
						y1={49.2911}
						x2={37.2405}
						y2={85.8734}
						gradientUnits="userSpaceOnUse"
					>
						<stop />
						<stop offset={1} stopColor="#0F0F10" />
					</linearGradient>
				</defs>
			</svg>
			{/* <svg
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
      </svg> */}
			<ONOFFLoader loadingOnOff={loaderState} />
		</div>
	);
};

export default SvgButton;
