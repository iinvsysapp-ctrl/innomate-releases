import * as React from "react";
const CancelIconSVG = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={14} height={14} fill="none" {...props}>
    <g stroke="#FF4C4C" strokeLinecap="round" strokeLinejoin="round" clipPath="url(#a)">
      <path d="m13.5.5-13 13M.5.5l13 13" />
    </g>
    <defs>
      <clipPath id="a">
        <path fill="#fff" d="M0 0h14v14H0z" />
      </clipPath>
    </defs>
  </svg>
);
export default CancelIconSVG;
