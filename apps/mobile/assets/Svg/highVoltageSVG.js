import * as React from "react";
import Svg, { Rect, Path } from "react-native-svg";

function HighVoltageSVG(props) {
  return (
    <Svg
      width={36}
      height={36}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <Rect width={36} height={36} rx={18} fill="red" />
      <Path
        d="M19.087 10.463l-5.775 8.253c-.154.22-.027.472.235.472h2.374c.208 0 .297.083.297.297v6.39c0 .422.511.606.754.267l5.711-7.616c.16-.22.031-.526-.23-.526h-2.078c-.297 0-.594-.297-.594-.593v-6.829c0-.296-.451-.46-.694-.115z"
        fill="#F2F2F2"
      />
    </Svg>
  );
}

export default HighVoltageSVG;
