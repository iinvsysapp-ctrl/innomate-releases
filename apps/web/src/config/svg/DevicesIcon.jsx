import * as React from "react";
const DeviceIcon = ({ color = "currentColor", ...props })  => (
  <svg
    width={18}
    height={18}
    viewBox="0 0 18 18"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <path
      d="M17.357 1.286h-7.071m7.071 3.857h-7.071M17.357 9h-7.071m7.071 7.714h-7.071m7.071-3.857h-7.071M.643 1.929v5.142c0 .356.288.643.643.643h5.143a.643.643 0 00.642-.643V1.929a.643.643 0 00-.642-.643H1.286a.643.643 0 00-.643.643zm0 9v5.142c0 .356.288.643.643.643h5.143a.643.643 0 00.642-.643v-5.142a.643.643 0 00-.642-.643H1.286a.643.643 0 00-.643.643z"
      stroke={color}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);


export default DeviceIcon;
