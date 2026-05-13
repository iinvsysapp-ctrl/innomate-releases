import { elementProps } from "@packages/shared";
import * as React from "react";
import Svg, { Circle, Text, TSpan, G, Path, Defs } from "react-native-svg";
import { height } from "../config/theme";
/* SVGR has dropped some elements not supported by react-native-svg: filter */

function Switch_SVG_Component(props) {
  return (
    <Svg
      width={height * 0.2}
      height={height * 0.2}
      viewBox="0 0 143 143"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
      // {...this.props.elementProps(`PairedGeyser_Img_svg_${this.props.index}`)}
      {...(typeof props.elementProps === "function"
        ? props.elementProps("device_on_switch_component")
        : {})}
    >
      <Circle cx={71.5} cy={71.5} r={71.5} fill="#343434" />
      <Circle cx={71.1029} cy={71.1027} r={55.6111} fill="#2B2B2B" />
      <Path
        d="M80.823 17.886c.268-1.46 1.67-2.432 3.115-2.098a57.798 57.798 0 0144.526 61.527 57.793 57.793 0 01-57.553 52.576 57.794 57.794 0 01-46.035-92.75 57.796 57.796 0 0132.984-21.35c1.445-.335 2.847.638 3.115 2.098.267 1.459-.702 2.852-2.146 3.194a52.423 52.423 0 1024.14-.003c-1.444-.341-2.413-1.734-2.146-3.194z"
        fill="#8FFF00"
        {...(typeof props.elementProps === "function"
          ? props.elementProps("Device_on_off_circle")
          : {})}
      />
      <Path
        stroke="#8FFF00"
        strokeWidth={5}
        strokeLinecap="round"
        d="M70.2334 8.45837L70.2334 28.4584"
        {...(typeof props.elementProps === "function"
          ? props.elementProps("Device_on_off_line")
          : {})}
      />
      <Text
        {...(typeof props.elementProps === "function"
          ? props.elementProps("Device_on_off_tempWithDegree")
          : {})}
        fill="#fff"
        xmlSpace="preserve"
        style={{
          whiteSpace: "pre",
        }}
        fontFamily="TickingTimebombBB"
        fontSize={30}
        letterSpacing="0.07em"
        x={75}
        y={80}
        textAnchor="middle"
        dominantBaseline="middle"
      >
        {/* <TSpan x={34} y={79.5}>
          {"17.00\xB0"}
        </TSpan> */}
        {props.temperQueryStatus == true ? (
          <>
            {props.temp !== undefined && props.temp !== "" && props.temp != "255" ? (
              <TSpan
                {...(typeof props.elementProps === "function"
                  ? props.elementProps("Device_on_off_btn_temp_degree")
                  : {})}
              >
                {props.temp + "°"}
              </TSpan>
            ) : (
              <TSpan
                {...(typeof props.elementProps === "function"
                  ? props.elementProps("Device_on_off_btn_temp_degree1")
                  : {})}
              >
                {"-"}
              </TSpan>
            )}
          </>
        ) : (
          <TSpan
            {...(typeof props.elementProps === "function"
              ? props.elementProps("Device_on_off_btn_temp_WithoutData")
              : {})}
          >
            {"~"}
          </TSpan>
        )}
      </Text>
      <Text
        fill="#fff"
        xmlSpace="preserve"
        style={{
          whiteSpace: "pre",
        }}
        fontFamily="TickingTimebombBB"
        fontSize={14}
        letterSpacing="0em"
      >
        <TSpan x={51} y={103.5}>
          {"Celsius"}
        </TSpan>
      </Text>
    </Svg>
  );
}

export default Switch_SVG_Component;
