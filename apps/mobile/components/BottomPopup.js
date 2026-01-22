import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableWithoutFeedback,
  Animated,
} from "react-native";
import { BlurView } from "@react-native-community/blur"; // or 'expo-blur' for Expo
import PairingPopup from "./PairingPopup";
import { useSelector } from "react-redux";
import { elementProps } from "../helper/elementid";

const { height } = Dimensions.get("window");

const BottomPopup = ({ theme, onClose, Component }) => {
  const slideAnim = useRef(new Animated.Value(height)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const { app_theme } = useSelector((state) => state.App_Theme);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handleClose = () => {
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: height,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onClose();
    });
  };

  const styles = StyleSheet.create({
    overlay: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      justifyContent: "flex-end",
      zIndex: 100,
      //   backgroundColor: "rgba(0, 0, 0, 0.5)",
    },
    backdrop: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      //   backgroundColor: "rgba(0, 0, 0, 0.5)",
    },

    popup: {
      backgroundColor: "rgba(242, 242, 242, 1)",
      //   paddingHorizontal: 20,
      //   paddingTop: 20,
      //   paddingBottom: 30,
      borderTopLeftRadius: 30,
      borderTopRightRadius: 30,
      elevation: 10,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: -2 },
      shadowOpacity: 0.2,
      shadowRadius: 6,
      zIndex: 10,
      // No borderBottomLeftRadius or borderBottomRightRadius
    },
  });

  return (
    <Animated.View style={[styles.overlay, { opacity: fadeAnim }]}>
      <BlurView
        style={StyleSheet.absoluteFill}
        blurType="dark"
        blurAmount={1}
        reducedTransparencyFallbackColor="white"
      />

      <TouchableWithoutFeedback onPress={handleClose}>
        <View {...elementProps("Bottom_popup")} style={styles.backdrop} />
      </TouchableWithoutFeedback>

      <Animated.View
        style={[
          styles.popup,
          { transform: [{ translateY: slideAnim }], backgroundColor: app_theme.background },
        ]}
      >
        <Component />
      </Animated.View>
    </Animated.View>
  );
};

export default BottomPopup;
