import * as React from "react";
const IncreaseIcon = (props) => (
 <svg
  width={12}
  height={12}
  viewBox="0 0 12 12"
  fill="none"
  xmlns="http://www.w3.org/2000/svg"
  {...props}
 >
  <g clipPath="url(#clip0_190_587)">
   <path
    d="M11 3.5L6.75 7.75L4.25 5.25L1 8.5"
    stroke="#4CAF50"
    strokeLinecap="round"
    strokeLinejoin="round"
   />
   <path d="M8 3.5H11V6.5" stroke="#4CAF50" strokeLinecap="round" strokeLinejoin="round" />
  </g>
  <defs>
   <clipPath id="clip0_190_587">
    <rect width={12} height={12} fill="white" />
   </clipPath>
  </defs>
 </svg>
);
export default IncreaseIcon;
