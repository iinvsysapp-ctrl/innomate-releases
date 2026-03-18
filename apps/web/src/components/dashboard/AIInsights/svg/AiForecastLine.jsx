import * as React from "react";
const AiForecastLine = (props) => (
 <svg
  width={80}
  height={36}
  viewBox="0 0 80 36"
  fill="none"
  xmlns="http://www.w3.org/2000/svg"
  {...props}
 >
  <g clipPath="url(#clip0_190_721)">
   <path
    opacity={0.8}
    d="M0 28L14 22L28 18L42 14"
    stroke="#2E96FD"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
   />
   <path
    opacity={0.7}
    d="M42 14L56 9L70 6L80 4"
    stroke="#7C3AED"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeDasharray="4 3"
   />
   <path
    opacity={0.9}
    d="M42 17C43.6569 17 45 15.6569 45 14C45 12.3431 43.6569 11 42 11C40.3431 11 39 12.3431 39 14C39 15.6569 40.3431 17 42 17Z"
    fill="#2E96FD"
   />
   <path
    opacity={0.15}
    d="M42 20C45.3137 20 48 17.3137 48 14C48 10.6863 45.3137 8 42 8C38.6863 8 36 10.6863 36 14C36 17.3137 38.6863 20 42 20Z"
    fill="#2E96FD"
   />
  </g>
  <defs>
   <clipPath id="clip0_190_721">
    <rect width={80} height={36} fill="white" />
   </clipPath>
  </defs>
 </svg>
);
export default AiForecastLine;
