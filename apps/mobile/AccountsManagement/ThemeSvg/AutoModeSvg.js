import React, { memo } from "react";
import Svg, { G, Path, Defs, ClipPath, Rect } from "react-native-svg";
import { responsiveWidth, responsiveHeight } from "react-native-responsive-dimensions";
import { useResponsive } from "../../config/responsiveConvert";
import { useSelector } from "react-redux";
const AutoModeSvg = ({ selected, app_theme }) => {
  const { isTablet } = useSelector((state) => state.SystemInfo);
  const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();
  return (
    <Svg
      //    width={31}
      //    height={30}
      width={wpFromPx(isTablet ? 60 : 35)} // 2% of screen width
      height={hpFromPx(isTablet ? 60 : 35)} // 3% of screen height
      viewBox="0 0 31 30"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      //   {...props}
    >
      <G clipPath="url(#clip0_754_14011)">
        <Path
          d="M15.5 28.9284C23.4491 28.9284 29.8929 22.6925 29.8929 14.9999C29.8929 7.30732 23.4491 1.07129 15.5 1.07129C7.55104 1.07129 1.10714 7.30732 1.10714 14.9999C1.10714 22.6925 7.55104 28.9284 15.5 28.9284Z"
          stroke={
            selected == "auto"
              ? app_theme.themeAutoIconSelectedColor
              : app_theme.themeAutoIconUnSelectedColor
          }
          //  stroke={"red"}
          strokeWidth={selected == "auto" ? 2 : 1}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <G clipPath="url(#clip1_754_14011)">
          <Path
            d="M11.6619 14.9994C11.6619 17.0508 13.3803 18.7137 15.5 18.7137V11.2852C13.3803 11.2852 11.6619 12.9481 11.6619 14.9994Z"
            stroke={
              selected == "auto"
                ? app_theme.themeAutoIconSelectedColor
                : app_theme.themeAutoIconUnSelectedColor
            }
            //   stroke={"red"}
            strokeWidth={selected == "auto" ? 2 : 1}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M15.5 7.57129V8.71415"
            stroke={
              selected == "auto"
                ? app_theme.themeAutoIconSelectedColor
                : app_theme.themeAutoIconUnSelectedColor
            }
            //   stroke={"red"}
            strokeWidth={selected == "auto" ? 2 : 1}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M15.5 21.2852V22.428"
            stroke={
              selected == "auto"
                ? app_theme.themeAutoIconSelectedColor
                : app_theme.themeAutoIconUnSelectedColor
            }
            //   stroke={"red"}
            strokeWidth={selected == "auto" ? 2 : 1}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M23.1762 15H21.9952"
            stroke={
              selected == "auto"
                ? app_theme.themeAutoIconSelectedColor
                : app_theme.themeAutoIconUnSelectedColor
            }
            //   stroke={"red"}
            strokeWidth={selected == "auto" ? 2 : 1}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M9.00477 15H7.82381"
            stroke={
              selected == "auto"
                ? app_theme.themeAutoIconSelectedColor
                : app_theme.themeAutoIconUnSelectedColor
            }
            //   stroke={"red"}
            strokeWidth={selected == "auto" ? 2 : 1}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M20.9324 9.74219L20.0939 10.5536"
            stroke={
              selected == "auto"
                ? app_theme.themeAutoIconSelectedColor
                : app_theme.themeAutoIconUnSelectedColor
            }
            //   stroke={"red"}
            strokeWidth={selected == "auto" ? 2 : 1}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M10.9061 19.4453L10.0676 20.2567"
            stroke={
              selected == "auto"
                ? app_theme.themeAutoIconSelectedColor
                : app_theme.themeAutoIconUnSelectedColor
            }
            //   stroke={"red"}
            strokeWidth={selected == "auto" ? 2 : 1}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M20.9324 20.2567L20.0939 19.4453"
            stroke={
              selected == "auto"
                ? app_theme.themeAutoIconSelectedColor
                : app_theme.themeAutoIconUnSelectedColor
            }
            //   stroke={"red"}
            strokeWidth={selected == "auto" ? 2 : 1}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M10.9061 10.5536L10.0676 9.74219"
            stroke={
              selected == "auto"
                ? app_theme.themeAutoIconSelectedColor
                : app_theme.themeAutoIconUnSelectedColor
            }
            //   stroke={"red"}
            strokeWidth={selected == "auto" ? 2 : 1}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </G>
      </G>
      <Defs>
        <ClipPath id="clip0_754_14011">
          <Rect width={31} height={30} fill="white" />
        </ClipPath>
        <ClipPath id="clip1_754_14011">
          <Rect width={16.5333} height={16} fill="white" transform="translate(7.23334 7)" />
        </ClipPath>
      </Defs>
    </Svg>
  );
};
export default memo(AutoModeSvg);
