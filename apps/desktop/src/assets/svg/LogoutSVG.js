import * as React from "react";
const LogoutSVG = (props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 68 60"
    width="100%"
    height="100%"
    fill="none"
    {...props}
  >
    <rect
      width={68}
      height={60}
      fill="#D9D9D9"
      rx={10}
      style={{
        mixBlendMode: "color-burn",
      }}
    />
    <g
      stroke="#fff"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.5}
      clipPath="url(#a)"
    >
      <path d="M42.929 35.5v3.143a1.571 1.571 0 0 1-1.571 1.571h-11a1.571 1.571 0 0 1-1.572-1.571V21.357a1.571 1.571 0 0 1 1.572-1.571h11a1.571 1.571 0 0 1 1.571 1.571V24.5M38.215 30h11M46.072 26.857 49.215 30l-3.143 3.143" />
    </g>
    <defs>
      <clipPath id="a">
        <path fill="#fff" d="M28 19h22v22H28z" />
      </clipPath>
    </defs>
  </svg>
);
export default LogoutSVG;
