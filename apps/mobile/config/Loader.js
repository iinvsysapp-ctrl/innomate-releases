import React, { useState, useRef, useEffect } from "react";
import { usePromiseTracker } from "react-promise-tracker";
import { Animated, Easing } from "react-native";
import { width } from "./theme";
import LottieView from "lottie-react-native";

export const LoadingSpinnerComponent = (props) => {
  const { promiseInProgress } = usePromiseTracker();
  const animatedValue = useRef(new Animated.Value(-200)).current;

  const [loader, setLoader] = useState(null);

  const animation = (toValue) => {
    return Animated.timing(animatedValue, {
      delay: 0,
      toValue,
      useNativeDriver: true,
      easing: Easing.out(Easing.ease),
    }).start(({ finished }) => {
      if (finished && !promiseInProgress) setLoader(false);
    });
  };

  useEffect(() => {
    if (promiseInProgress) {
      setLoader(true);
      animation(0);
    } else animation(-200);
  }, [promiseInProgress]);

  return loader ? (
    <>
      <Animated.View
        style={{
          position: "absolute",
          transform: [
            {
              translateY: animatedValue,
            },
          ],
          width: width - 20,
          height: "15%",
          flex: 1,
          top: 10,
          left: 10,
          zIndex: 5,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        {/* <LinearGradient
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          colors={[
            "rgba(0,0,0,1)",
            "rgba(0,0,0,1)",
            "rgba(0,0,0,1)",
            "rgba(80,80,80,0.8)",
            "rgba(0,0,0,1)",
          ]}
          style={{ borderRadius: 50 }}
        > */}
        <LottieView
          style={{ width: 60, height: 60 }}
          source={require("../assets/lotte/loader.json")}
          autoPlay
          loop
        />
        {/* </LinearGradient> */}
      </Animated.View>
      {/* <View style={{position:'absolute',height, width, zIndex: 1}}></View> */}
    </>
  ) : null;
};
