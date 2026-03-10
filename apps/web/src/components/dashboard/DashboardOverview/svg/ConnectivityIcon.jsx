import * as React from "react";
const ConnectivityIcon = (props) => (
 <svg
  width={40}
  height={40}
  viewBox="0 0 40 40"
  fill="none"
  xmlns="http://www.w3.org/2000/svg"
  {...props}
 >
  <path
   d="M0 14C0 6.26801 6.26801 0 14 0H26C33.732 0 40 6.26801 40 14V26C40 33.732 33.732 40 26 40H14C6.26801 40 0 33.732 0 26V14Z"
   fill="#4CAF50"
   fillOpacity={0.12}
  />
  <g clipPath="url(#clip0_190_222)">
   <path
    d="M12.5 26H12.5075"
    stroke="#4CAF50"
    strokeWidth={1.5}
    strokeLinecap="round"
    strokeLinejoin="round"
   />
   <path
    d="M16.25 26V23"
    stroke="#4CAF50"
    strokeWidth={1.5}
    strokeLinecap="round"
    strokeLinejoin="round"
   />
   <path
    d="M20 26V20"
    stroke="#4CAF50"
    strokeWidth={1.5}
    strokeLinecap="round"
    strokeLinejoin="round"
   />
   <path
    d="M23.75 26V17"
    stroke="#4CAF50"
    strokeWidth={1.5}
    strokeLinecap="round"
    strokeLinejoin="round"
   />
   <path
    d="M27.5 14V26"
    stroke="#4CAF50"
    strokeWidth={1.5}
    strokeLinecap="round"
    strokeLinejoin="round"
   />
  </g>
  <defs>
   <clipPath id="clip0_190_222">
    <rect width={18} height={18} fill="white" transform="translate(11 11)" />
   </clipPath>
  </defs>
 </svg>
);
export default ConnectivityIcon;
