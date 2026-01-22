import * as React from "react";
import Svg, { Path } from "react-native-svg";
import { hpFromPx, wpFromPx } from "../../config/responsiveConvert";
import { elementProps } from "../../helper/elementid";

function Pass_Hide_SVG(props) {
  return (
    <Svg {...elementProps("PassHideSvg")}
      width={wpFromPx(22)}
      height={hpFromPx(22)}
      viewBox="0 0 14 13"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <Path
        d="M1.667 1.167l10.666 10.667M10 9.67c-.902.486-1.921.83-3 .83-2.353 0-4.423-1.635-5.609-2.815-.313-.311-.47-.466-.569-.772a1.623 1.623 0 010-.827c.1-.306.257-.462.57-.773.598-.595 1.42-1.304 2.39-1.862M12 8.256c.222-.195.425-.388.608-.569l.002-.002c.312-.31.469-.467.568-.77.071-.219.071-.61 0-.828-.1-.305-.256-.461-.57-.773C11.423 4.135 9.355 2.5 7 2.5c-.225 0-.447.015-.667.043M7.882 7.5a1.333 1.333 0 01-1.841-1.926"
        stroke="#797979"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export default Pass_Hide_SVG;
