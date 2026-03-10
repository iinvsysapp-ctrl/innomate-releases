import * as React from "react";
const ActiveDevice = (props) => (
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
  <g clipPath="url(#clip0_190_188)">
   <path
    d="M20 12.5V20"
    stroke="#4CAF50"
    strokeWidth={1.5}
    strokeLinecap="round"
    strokeLinejoin="round"
   />
   <path
    d="M24.8002 15.95C25.7427 16.8928 26.3849 18.0936 26.6458 19.401C26.9067 20.7083 26.7747 22.0636 26.2664 23.296C25.758 24.5284 24.8961 25.5827 23.7894 26.3259C22.6826 27.0691 21.3806 27.4679 20.0475 27.4721C18.7144 27.4762 17.4099 27.0856 16.2985 26.3493C15.1872 25.6131 14.3187 24.5642 13.8026 23.3351C13.2866 22.1059 13.146 20.7514 13.3988 19.4425C13.6515 18.1335 14.2862 16.9287 15.2227 15.98"
    stroke="#4CAF50"
    strokeWidth={1.5}
    strokeLinecap="round"
    strokeLinejoin="round"
   />
  </g>
  <defs>
   <clipPath id="clip0_190_188">
    <rect width={18} height={18} fill="white" transform="translate(11 11)" />
   </clipPath>
  </defs>
 </svg>
);
export default ActiveDevice;
