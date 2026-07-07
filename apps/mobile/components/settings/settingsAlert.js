import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  SafeAreaView,
  TextInput,
  Animated,
} from "react-native";
import LinearGradient from "react-native-linear-gradient";
import { PRIMARY, FONT_FAMILY_SEMIBOLD } from "../../config/theme";
import { elementProps } from "@packages/shared";

const SettingsAlert = (props) => {
  
  const [inputText, onChangeText] = React.useState(null);
  const opacity = useRef(new Animated.Value(0)).current;
  const [showInputbox, setShowInputbox] = useState(
    props.alertData.showInputBox
  );
  const [numberOfButtons, setNumberOfButtons] = useState(
    props.alertData.noOfButtons
  );

  useEffect(() => {
    const fadeInAnimation = () => {
      Animated.timing(opacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
    };
    fadeInAnimation();
  }, []);

  const fadeOutAnimation = () => {
    Animated.timing(opacity, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start(({ finished }) => {
      props.showInputAlert(false);
    });
  };

  return (
    <SafeAreaView
          {...elementProps("settingsAlert_Container")}>
      {/* overall view */}
      <Animated.View style={{ zIndex: -1, opacity: opacity }}>
        <LinearGradient
          style={{
            borderRadius: 5,
            padding: "5%",
            marginHorizontal: "3%",
            backgroundGradient: "vertical",
            backgroundGradientTop: "#02aab0",
            backgroundGradientBottom: "#00cdac",
            zIndex: 2,
          }}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          colors={["#00cdac", "#02aab0"]}
        >
          <SafeAreaView style={{ flexDirection: "column" }}>
            <Text
              style={{
                fontFamily: FONT_FAMILY_SEMIBOLD,
                fontSize: 30,
                paddingHorizontal: 10,
                color: "black",
              }}
            >
              {props.alertData.title}
            </Text>
            <Text
              style={{
                fontFamily: FONT_FAMILY_SEMIBOLD,
                fontSize: 15,
                paddingHorizontal: 10,
                color: "black",
                marginVertical: "2%",
              }}
            >
              {props.alertData.description}
            </Text>
            {showInputbox && (
              <TextInput
              	{...elementProps("SettingsAlert_Input")}
                style={styles.input}
                onChangeText={onChangeText}
                value={inputText}
                placeholder="Enter router password here"
              />
            )}
            {numberOfButtons == "2" ? (
              <View
                style={{
                  paddingVertical: 10,
                  flexDirection: "row",
                  justifyContent: "space-around",
                  color: "white",
                }}
              >
                <Pressable
                	{...elementProps("SettingsAlert_Button1")}
                  style={styles.secondaryButton}
                  onPress={() => fadeOutAnimation()}
                >
                  <Text
                    style={{
                      fontFamily: FONT_FAMILY_SEMIBOLD,
                      fontSize: 15,
                      color: PRIMARY,
                    }}
                  >
                    {props.alertData.buttonTwo}
                  </Text>
                </Pressable>
                <Pressable {...elementProps("SettingsAlert_Button2")} style={styles.primaryButton}>
                  <Text
                    style={{
                      fontFamily: FONT_FAMILY_SEMIBOLD,
                      fontSize: 15,
                      color: "black",
                    }}
                    onPress={() => fadeOutAnimation()}
                  >
                    {props.alertData.buttonOne}
                  </Text>
                </Pressable>
              </View>
            ) : (
              <View
                style={{
                  paddingVertical: 10,
                  flexDirection: "row",
                  justifyContent: "space-around",
                  color: "white",
                }}
              >
                <Pressable {...elementProps("SettingsAlert_Button3")} style={styles.primaryButton}>
                  <Text
                    style={{
                      fontFamily: FONT_FAMILY_SEMIBOLD,
                      fontSize: 15,
                      color: "black",
                    }}
                    onPress={() => fadeOutAnimation()}
                  >
                    {props.alertData.buttonOne}
                  </Text>
                </Pressable>
              </View>
            )}
          </SafeAreaView>
        </LinearGradient>
      </Animated.View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  input: {
    height: 50,
    marginVertical: "5%",
    // borderWidth: 1,
    backgroundColor: "#dae3de",
    padding: 10,
    borderRadius: 10,
  },
  primaryButton: {
    backgroundColor: PRIMARY,
    height: 45,
    color: "#fff",
    borderRadius: 35,
    alignItems: "center",
    justifyContent: "center",
    elevation: 5,
    paddingHorizontal: 40,
  },
  secondaryButton: {
    height: 45,
    color: PRIMARY,
    borderRadius: 35,
    borderColor: PRIMARY,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    shadowOffset: { width: 2, height: 2 },
    shadowColor: "black",
    shadowOpacity: 0.2,
    elevation: 2,
    paddingHorizontal: 40,
  },
});

export default SettingsAlert;
