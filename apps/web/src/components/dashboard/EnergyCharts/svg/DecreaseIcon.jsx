import * as React from "react";
const DecreaseIcon = (props) => (
 <svg
  width={12}
  height={12}
  viewBox="0 0 12 12"
  fill="none"
  xmlns="http://www.w3.org/2000/svg"
  {...props}
 >
  <g clipPath="url(#clip0_190_622)">
   <path
    d="M1 8.5L5.25 4.25L7.75 6.75L11 3.5"
    stroke="#D92D20"
    strokeLinecap="round"
    strokeLinejoin="round"
   />
   <path d="M4 8.5H1V5.5" stroke="#D92D20" strokeLinecap="round" strokeLinejoin="round" />
  </g>
  <defs>
   <clipPath id="clip0_190_622">
    <rect width={12} height={12} fill="white" transform="matrix(-1 0 0 -1 12 12)" />
   </clipPath>
  </defs>
 </svg>
);
export default DecreaseIcon;
