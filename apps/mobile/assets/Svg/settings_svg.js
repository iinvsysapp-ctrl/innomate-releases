import * as React from "react";
import Svg, { Path, Defs, ClipPath } from "react-native-svg";
import { useResponsive } from "../../config/responsiveConvert";

function Settings_SVG(props) {
  const { wpFromPx, hpFromPx } = useResponsive();

  return (
    <Svg
      xmlns="http://www.w3.org/2000/svg"
      width={wpFromPx(34)}
      height={hpFromPx(34)}
      fill="none"
      viewBox="0 0 24 24"
      {...props}
    >
      <Path
        stroke={props.Colorvalue}
        strokeWidth={"2"}
        d="M8.966 3.857l.737-1.902A1.71 1.71 0 0111.297.857h1.406a1.71 1.71 0 011.594 1.098l.737 1.902 2.503 1.44 2.023-.308a1.715 1.715 0 011.714.84l.686 1.2a1.71 1.71 0 01-.137 1.937L20.57 10.56v2.88l1.286 1.595a1.71 1.71 0 01.137 1.937l-.686 1.2a1.715 1.715 0 01-1.714.84l-2.023-.309-2.502 1.44-.738 1.903a1.715 1.715 0 01-1.594 1.097h-1.44a1.71 1.71 0 01-1.594-1.097l-.737-1.903-2.503-1.44-2.023.309a1.715 1.715 0 01-1.714-.84l-.686-1.2a1.71 1.71 0 01.137-1.937L3.43 13.44v-2.88L2.143 8.966a1.71 1.71 0 01-.137-1.937l.685-1.2a1.71 1.71 0 011.715-.84l2.023.308zM8.57 12a3.429 3.429 0 106.858 0 3.429 3.429 0 00-6.858 0"
      />
      <Defs>
        <ClipPath id="clip0_424_1107">
          <Path fill={props.Colorvalue} d="M0 0h24v24H0z" />
        </ClipPath>
      </Defs>
    </Svg>
  );
}

export default Settings_SVG;
