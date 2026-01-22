import * as React from "react";
const LinkedDeviceSVG = (props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 61 59"
    width="100%"
    height="100%"
    fill="none"
    {...props}
  >
    <rect width={56} height={56} y={3} fill="#D0D3D9" opacity={0.1} rx={10} />
    <path
      fill="#FFC107"
      d="M34.429 28.187a6.428 6.428 0 1 0-9.286 5.715v2.142a.714.714 0 0 0 .714.715h4.286a.714.714 0 0 0 .714-.715v-2.142a6.4 6.4 0 0 0 3.572-5.715ZM25.143 40.286h5.714-5.714Z"
    />
    <path
      stroke="#fff"
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M25.143 40.286h5.714"
    />
    {props?.count && (
      <>
        <rect width={23} height={22} x={38} fill="#FFC107" rx={5} />
        <text
          x="49" // adjust X position
          y="13" // adjust Y position
          textAnchor="middle"
          alignmentBaseline="middle"
          fontSize="12"
          fontWeight="bold"
          fill="#15171F"
        >
          {props?.count}
        </text>
      </>
    )}
  </svg>
);
export default LinkedDeviceSVG;
