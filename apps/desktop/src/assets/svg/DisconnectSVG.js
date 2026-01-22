import * as React from "react";
const DisconnectSVG = (props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 30 30"
    width="100%"
    height="100%"
    fill="none"
    {...props}
  >
    <path
      stroke="#fff"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.5}
      d="m1.071 1.071 27.857 27.857M12.857 6.428l3.138-3.138a7.576 7.576 0 0 1 10.714 10.715l-3.138 3.138M17.142 23.571l-3.137 3.138A7.576 7.576 0 1 1 3.29 15.995l3.138-3.138M19.286 10.714 15 15M10.714 19.286l1.072-1.072"
    />
  </svg>
);
export default DisconnectSVG;
