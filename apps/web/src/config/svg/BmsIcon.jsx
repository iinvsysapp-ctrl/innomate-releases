import * as React from "react";

const BMSIcon = (props) => (
  <svg
    width={18}
    height={18}
    viewBox="0 0 18 18"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <g clipPath="url(#clip0_bms)">
      {/* Building outline */}
      <path
        d="M4.5 15V3H13.5V15"
        stroke="#6B6B6B"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Door */}
      <path
        d="M7.5 15V10.5H10.5V15"
        stroke="#6B6B6B"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Windows */}
      <path
        d="M6 6H6.01M9 6H9.01M12 6H12.01
           M6 8.5H6.01M9 8.5H9.01M12 8.5H12.01"
        stroke="#6B6B6B"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>

    <defs>
      <clipPath id="clip0_bms">
        <rect width={18} height={18} fill="white" />
      </clipPath>
    </defs>
  </svg>
);

export default BMSIcon;