import * as React from "react";
import Svg, { Path } from "react-native-svg";
import { hpFromPx, wpFromPx } from "../../config/responsiveConvert";
import { useSelector } from "react-redux";

function EmailSvgIcon(props) {
  const { app_theme } = useSelector((state) => state.App_Theme);
  return (
    <Svg
      width={wpFromPx(25)}
      height={hpFromPx(30)}
      viewBox="0 0 22 22"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <Path
        d="M5.958 12.375h6.417v-.917H5.958v.917zm0-2.75h10.084v-.917H5.958v.917zm0-2.75h10.084v-.917H5.958v.917zM2.75 18.404V4.23c0-.422.141-.774.424-1.057A1.438 1.438 0 014.23 2.75h13.54c.421 0 .773.141 1.056.424.282.283.423.636.424 1.057v9.872c0 .422-.142.774-.424 1.057a1.43 1.43 0 01-1.056.423H5.57l-2.82 2.82zm2.43-3.737h12.59a.54.54 0 00.387-.176.534.534 0 00.176-.388V4.23a.54.54 0 00-.176-.387.534.534 0 00-.387-.176H4.23a.54.54 0 00-.387.176.534.534 0 00-.176.387v11.945l1.512-1.508z"
        fill={"#FFFFFF"}
      />
    </Svg>
  );
}

export default EmailSvgIcon;
