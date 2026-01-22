import * as React from "react";
const PowerSwitchSVG = (props) => (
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
      d="M20.5 13.5V19M24.5 14.877a6.5 6.5 0 1 1-8 0"
    />
  </svg>
);
export default PowerSwitchSVG;
