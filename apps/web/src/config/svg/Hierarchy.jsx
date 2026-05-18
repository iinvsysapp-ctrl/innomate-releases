import * as React from "react";
const HierarchyIcon = ({ size = 18, color = "currentColor",...props }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 18 18"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <g stroke={color}  strokeLinecap="round" strokeLinejoin="round">
      <path
        d="M4.821 7.071V1.928c0-.71.576-1.285 1.286-1.285h5.786c.71 0 1.286.575 1.286 1.285v5.143c0 .71-.576 1.286-1.286 1.286H6.107c-.71 0-1.286-.576-1.286-1.286z"
        strokeWidth={1.5}
      />
      <path d="M9 8.357V13.5" strokeWidth={1.5} />
      <path
        d="M2.571 13.5v-1.287c0-.71.576-1.285 1.286-1.285h10.286c.71 0 1.286.575 1.286 1.285V13.5"
        strokeWidth={1.5}
      />
      <path
        d="M.643 16.071v-1.285c0-.71.575-1.286 1.286-1.286h1.285c.71 0 1.286.576 1.286 1.286v1.285c0 .71-.576 1.286-1.286 1.286H1.93c-.71 0-1.286-.575-1.286-1.286z"
        strokeWidth={1.5}
      />
      <path
        d="M7.071 16.071v-1.285c0-.71.576-1.286 1.286-1.286h1.286c.71 0 1.286.576 1.286 1.286v1.285c0 .71-.576 1.286-1.286 1.286H8.357c-.71 0-1.286-.575-1.286-1.286z"
        strokeWidth={1.5}
      />
      <path
        d="M13.5 16.071v-1.285c0-.71.576-1.286 1.286-1.286h1.285c.71 0 1.286.576 1.286 1.286v1.285c0 .71-.575 1.286-1.286 1.286h-1.285c-.71 0-1.286-.575-1.286-1.286z"
        strokeWidth={1.5}
      />
    </g>
  </svg>
);

export default HierarchyIcon;