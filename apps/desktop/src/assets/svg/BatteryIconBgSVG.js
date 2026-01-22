import * as React from "react";
const BatteryIconBgSVG = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={40} height={40} fill="none" {...props}>
    <path
      fill="#F2F2F2"
      fillOpacity={0.1}
      d="M0 0h30c5.523 0 10 4.477 10 10v30H10C4.477 40 0 35.523 0 30V0Z"
    />
    <path
      stroke="#fff"
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M9 15.346v12.692c0 .935.758 1.693 1.692 1.693h18.616c.934 0 1.692-.758 1.692-1.693V15.346c0-.934-.758-1.692-1.692-1.692H10.692c-.934 0-1.692.758-1.692 1.692ZM11.539 13.654v-3.385h5.077v3.385M23.384 13.654v-3.385h5.077v3.385"
    />
    <path
      stroke="#fff"
      strokeLinecap="round"
      strokeLinejoin="round"
      d="m20.846 17.039-3.385 4.23h5.077l-3.384 5.077"
    />
  </svg>
);
export default BatteryIconBgSVG;
