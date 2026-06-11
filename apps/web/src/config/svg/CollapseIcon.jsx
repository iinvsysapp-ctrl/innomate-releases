import * as React from "react";

const CollapseIcon = ({ collapsed, color = "currentColor", ...props }) => (
  <svg
    width={18}
    height={18}
    viewBox="0 0 18 18"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    {/* Outer border */}
    <rect
      x={2} y={2} width={14} height={14} rx={2}
      stroke={color} strokeWidth={1.5}
      strokeLinecap="round" strokeLinejoin="round"
    />

    {/* Divider — left (x=7) when expanded, right (x=11) when collapsed */}
    <path
      d={collapsed ? "M11 2V16" : "M7 2V16"}
      stroke={color} strokeWidth={1.5}
      strokeLinecap="round" strokeLinejoin="round"
    />

    {/* Arrow — points left when expanded, right when collapsed */}
    <path
      d={collapsed ? "M6.5 7L8.5 9L6.5 11" : "M11.5 7L9.5 9L11.5 11"}
      stroke={color} strokeWidth={1.5}
      strokeLinecap="round" strokeLinejoin="round"
    />
  </svg>
);

export default CollapseIcon;