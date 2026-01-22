import * as React from "react";
import Svg, { Rect, Path } from "react-native-svg";

function HighCurrentSVG(props) {
  return (
    <Svg
      width={36}
      height={36}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <Rect width={36} height={36} rx={18} fill="#0059FF" />
      <Path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M18.734 10.292c.233.14.426.345.56.59l6.425 11.87c.411.76.161 1.73-.56 2.164a1.442 1.442 0 01-.745.209H11.563c-.83 0-1.503-.71-1.503-1.586 0-.276.069-.547.198-.787l6.426-11.87c.412-.76 1.33-1.024 2.05-.59zm-.745 1.377l-6.426 11.87h5.305L18 19.583h-1.583l.798-3.167h2.369l-.792 2.375h1.583L16.87 23.54h7.545l-6.425-11.87z"
        fill="#F2F2F2"
      />
    </Svg>
  );
}

export default HighCurrentSVG;
