import React, { useState, useEffect, useRef } from "react";
import { StyleSheet, Text, View, Animated } from "react-native";
import { elementProps } from "@packages/shared";

const ProgressBar = ({ currentValue, height, color }) => {
  const [progressState, setProgressState] = useState(0);
  var animatedValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    onAnimate();
  }, [currentValue]);

  function onAnimate() {
    animatedValue.addListener(({ value }) => {
      setProgressState(parseInt(value, 10));
    });
    Animated.timing(animatedValue, {
      toValue: currentValue,
      duration: 100,
      useNativeDriver: true,
    }).start();
  }
  return (
    <View
          {...elementProps("progressBar_Container")} style={styles.container}>
      <Animated.View
        style={{
          width: progressState + "%",
          height: height,
          backgroundColor: color,
          borderRadius: 10,
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: "100%",
    backgroundColor: "rgba(0, 0, 0, 0.26)",
    borderRadius: 10,
    overflow: "hidden",
  },
});

export default ProgressBar;
