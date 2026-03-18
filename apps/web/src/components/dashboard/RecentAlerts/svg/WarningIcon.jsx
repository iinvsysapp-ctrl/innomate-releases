import * as React from "react";
const WarningIcon = ({ color }) => (
 <svg
  width={38}
  height={38}
  viewBox="0 0 48 48"
  fill="none"
  xmlns="http://www.w3.org/2000/svg"
  //   {...props}
 >
  <path
   d="M0 14C0 6.26801 6.26801 0 14 0H34C41.732 0 48 6.26801 48 14V34C48 41.732 41.732 48 34 48H14C6.26801 48 0 41.732 0 34V14Z"
   fill="white"
   fillOpacity={0.5}
  />
  <path
   d="M32.1083 29L25.4417 17.3333C25.2963 17.0768 25.0855 16.8635 24.8308 16.715C24.576 16.5666 24.2865 16.4884 23.9917 16.4884C23.6968 16.4884 23.4073 16.5666 23.1526 16.715C22.8978 16.8635 22.687 17.0768 22.5417 17.3333L15.875 29C15.7281 29.2544 15.651 29.5432 15.6517 29.8371C15.6523 30.1309 15.7307 30.4194 15.8787 30.6732C16.0268 30.927 16.2393 31.1371 16.4947 31.2823C16.7502 31.4275 17.0395 31.5026 17.3333 31.5H30.6667C30.9591 31.4997 31.2463 31.4225 31.4994 31.2761C31.7525 31.1297 31.9627 30.9192 32.1088 30.6659C32.2548 30.4126 32.3317 30.1253 32.3316 29.8329C32.3316 29.5405 32.2545 29.2532 32.1083 29Z"
   stroke={color}
   strokeWidth={1.66667}
   strokeLinecap="round"
   strokeLinejoin="round"
  />
  <path
   d="M24 21.5V24.8333"
   stroke={color}
   strokeWidth={1.66667}
   strokeLinecap="round"
   strokeLinejoin="round"
  />
  <path
   d="M24 28.1667H24.0083"
   stroke={color}
   strokeWidth={1.66667}
   strokeLinecap="round"
   strokeLinejoin="round"
  />
 </svg>
);
export default WarningIcon;
