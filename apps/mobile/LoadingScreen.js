import React from "react";
import Svg, { Circle, ClipPath, Image } from "react-native-svg";
import { StyleSheet, View } from "react-native";
import { elementProps } from "@packages/shared";

export function LoadingScreen(props) {
  return (
    <View
      {...elementProps("LoadingScreen_Container")}
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#000",
      }}
    >
      <View
        style={[
          {
            ...StyleSheet.absoluteFill,
          },
        ]}
      >
        <Svg height={props.height + 50} width={props.width}>
          <ClipPath id="clip">
            <Circle r={props.height + 50} cx={props.width / 2} />
          </ClipPath>
          {/* <Image href={require("./assets/images/smartAC_Splash.png")} width={props.width} height={props.height + 50} preserveAspectRatio="xMidYMid slice" clipPath="url(#clip)"></Image> */}
        </Svg>
      </View>
    </View>
  );
}
