import * as React from "react";
const BatterySVG = (props) => (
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
      d="M12.5 16.652v9.13c0 .673.545 1.218 1.217 1.218H27.11c.672 0 1.217-.545 1.217-1.218v-9.13c0-.672-.545-1.217-1.217-1.217H13.717c-.672 0-1.217.545-1.217 1.217ZM14.326 15.435V13h3.652v2.435M22.848 15.435V13H26.5v2.435"
    />
    <path
      stroke="#fff"
      strokeLinecap="round"
      strokeLinejoin="round"
      d="m21.022 17.87-2.435 3.043h3.652l-2.435 3.652"
    />
  </svg>
);
export default BatterySVG;
