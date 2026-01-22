import * as React from "react";
const PowerSVG = (props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 41 40"
    width="100%"
    height="100%"
    fill="none"
    {...props}
  >
    <circle cx={20.5} cy={20} r={19.5} stroke="#D9D9D9" opacity={0.1} />
    <path
      stroke="#fff"
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M18.25 13.5 16 18.81a.5.5 0 0 0 .46.69h2.79l-2 7 8.59-8.14a.5.5 0 0 0-.34-.86h-3.75l2-4h-5.5Z"
    />
  </svg>
);
export default PowerSVG;
