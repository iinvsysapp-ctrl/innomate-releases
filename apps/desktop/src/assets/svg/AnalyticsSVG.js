import * as React from "react";
const AnalyticsSVG = (props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 56 56"
    width="100%"
    height="100%"
    fill="none"
    {...props}
  >
    <rect width={56} height={56} fill="#D0D3D9" opacity={0.1} rx={10} />
    <path
      stroke="#fff"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.5}
      d="M18.918 18.919v18.163h18.163"
    />
    <path
      stroke="#fff"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.5}
      d="M24.545 23.506a2.537 2.537 0 1 1 0 5.074 2.537 2.537 0 0 1 0-5.074ZM34.545 19.266a2.537 2.537 0 1 1 0 5.074 2.537 2.537 0 0 1 0-5.074ZM31.017 28.58a2.537 2.537 0 1 1 0 5.074 2.537 2.537 0 0 1 0-5.073ZM18.918 31.463l3.62-3.866M26.757 27.308l2.321 2.165M32.137 28.826l1.674-4.598"
    />
  </svg>
);
export default AnalyticsSVG;
