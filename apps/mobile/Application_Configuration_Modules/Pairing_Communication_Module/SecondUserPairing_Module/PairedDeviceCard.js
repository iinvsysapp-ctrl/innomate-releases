import React, { Component, useRef, useCallback } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { BUTTON_BACKGROUND_COLOR, BUTTON_TEXT_COLOR, COLOR_1, COLOR_2, COLORED_TEXT, height, PRIMARY, width, FONT_FAMILY_SEMIBOLD } from "../../../config/theme";
import LottieView from "lottie-react-native";
import debounce from "lodash/debounce";
import LinearGradient from "react-native-linear-gradient";
import withPreventDoubleClick from "../../screenComponents/withPreventDoubleClick";
import Globalstrings from "../../Localisation/Localisation";
import { elementProps } from "@packages/shared";

const PressableEx = withPreventDoubleClick(TouchableOpacity);

const PairedDeviceCard = (props) => {
  var count = 1;
  let btnRef = useRef();
  const callBack = () => {
    props.onchange(props.value);
  };
  //   var lottiPath = require(path.source);
  //   var lottiPath = require("../assets/lotte/qr-code-scanner.json");

  return (
    <View
      style={{
        // paddingVertical: "15%",
        // borderWidth: 2,
        // borderColor: "rgba(255,255, 255, 0.3)",
        borderBottomWidth: 2,
        width: width - width * 0.1,
        borderColor: "rgba(255,255, 255, 0.3)",
        // height: height - height * 0.8,
        borderRadius: 10,
      }}
      {...elementProps(`PairedDeviceCard_Wrapper_${props.name}`)}
    >
      <View {...elementProps(`PairedDeviceCard_TitleWrapper_${props.name}`)}>
        <Text
          style={{
            color: COLORED_TEXT,
            fontFamily: FONT_FAMILY_SEMIBOLD,
            alignSelf: "center",
            fontSize: 18,
            paddingTop: "1%",
          }}
          {...elementProps(`PairedDeviceCard_Title_${props.name}`)}
        >
          {props.name}
        </Text>
      </View>
      <View
        style={{ paddingLeft: 5 }}
        {...elementProps(`PairedDeviceCard_StepsWrapper_${props.name}`)}
      >
        <View>
          <Text
            style={{
              fontFamily: FONT_FAMILY_SEMIBOLD,
              fontSize: 15,
              color: COLORED_TEXT,
            }}
            {...elementProps(`PairedDeviceCard_StepsTitle_${props.name}`)}
          >
            {Globalstrings.steps}
          </Text>
        </View>
        <View style={{ paddingLeft: 10 }}>
          <Text
            style={{
              fontFamily: FONT_FAMILY_SEMIBOLD,
              fontSize: 15,
              color: "white",
            }}
            {...elementProps(`PairedDeviceCard_Step1_${props.name}`)}
          >
            {props.steptext[1]}
          </Text>
          <Text
            style={{
              fontFamily: FONT_FAMILY_SEMIBOLD,
              fontSize: 15,
              color: "white",
            }}
            {...elementProps(`PairedDeviceCard_Step2_${props.name}`)}
          >
            {props.steptext[2]}
          </Text>
          <Text
            style={{
              fontFamily: FONT_FAMILY_SEMIBOLD,
              fontSize: 15,
              color: "white",
            }}
            {...elementProps(`PairedDeviceCard_Step3_${props.name}`)}
          >
            {props.steptext[3]}
          </Text>
        </View>
        {/* <View style={{ width: width / 3, height: 100 }}>
          <Image
            source={require("../assets/images/HidedImage.png")}

            //   style={{ height: "20%" }}
          />
        </View> */}
        <LottieView
          style={{ width: 200, height: 200, alignSelf: "center" }}
          source={props.source}
          autoPlay={true}
          //   loop={false}
          speed={1}
          {...elementProps(`PairedDeviceCard_Lottie_${props.name}`)}
          //   colorFilters={[
          //     {
          //       keypath: "#Notif",
          //       color: PRIMARY,
          //     },
          //     {
          //       keypath: "#bell",
          //       color: SECONDARY,
          //     },
          //   ]}
        />
      </View>

      <View>
        <PressableEx
          {...elementProps(`PairedDeviceCard_Button_${props.buttonText}`)}
          ref={btnRef}
          onPress={debounce(callBack, 500)}
          // onPress={(e, v) => {
          //   // e.target.setAttribute("disabled", true);
          //
          //
          //   callBack;
          // }}
          // android_ripple={{ color: "rgba(0, 0, 0, 0.1)", borderless: false }}
        >
          <LinearGradient
            // start={{ x: 0, y: 0 }}
            // end={{ x: 1, y: 1 }}
            colors={[COLOR_1, COLOR_2]}
            style={styles.button}
            {...elementProps(`PairedDeviceCard_Gradient_${props.buttonText}`)}
          >
            <Text
              style={{
                fontFamily: FONT_FAMILY_SEMIBOLD,
                fontSize: 15,
                color: BUTTON_TEXT_COLOR,
              }}
              {...elementProps(`PairedDeviceCard_ButtonText_${props.buttonText}`)}
            >
              {props.buttonText}
            </Text>
          </LinearGradient>
        </PressableEx>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  button: {
    height: 50,
    color: "#fff",
    marginHorizontal: 20,
    borderRadius: 35,
    alignItems: "center",
    justifyContent: "center",
    shadowOffset: { width: 2, height: 2 },
    shadowColor: "black",
    shadowOpacity: 0.2,
    elevation: 5,
    paddingHorizontal: 40,
    marginVertical: 20,
    paddingVertical: 10,
  },
});

export default PairedDeviceCard;
