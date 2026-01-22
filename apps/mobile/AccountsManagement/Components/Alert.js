import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Animated,
  Image,
  TouchableWithoutFeedback,
} from "react-native";
import Icon from "react-native-vector-icons/Entypo";
import ThemedButton from "./ThemedButton";
import { useSelector } from "react-redux";
import { FONT_FAMILY_BOLD, FONT_FAMILY_REGULAR } from "../../config/theme";
import { rfFromPx, useResponsive } from "../../config/responsiveConvert";
import { elementProps } from "../../helper/elementid";

const Alert = ({
  visible,
  onClose,
  title,
  description,
  primaryButtonTitle,
  primaryButtonIcon,
  onPrimaryPress,
  secondaryButtonTitle,
  message,
}) => {
  const slideAnim = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const { app_theme } = useSelector((state) => state.App_Theme);
  const { isTablet } = useSelector((state) => state.SystemInfo);
  const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  const translateY = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [300, 0],
  });

  const styles = StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: "rgba(0, 0, 0, 0.5)",
      justifyContent: "flex-end",
    },
    modalContainer: {
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      paddingHorizontal: wpFromPx(isTablet ? 60 : 20),
      paddingTop: hpFromPx(isTablet ? 46 : 28),
      // padding: 30,
      // margin: 16,
      alignItems: "center",
    },
    title: {
      color: "#FFFFFF",
      marginBottom: hpFromPx(isTablet ? 24 : 14),
      textAlign: "center",
    },
    description: {
      color: "#FFFFFF",
      marginBottom: hpFromPx(isTablet ? 46 : 36),
      textAlign: "center",
      lineHeight: 20,
    },
    secondaryButton: {
      marginVertical: hpFromPx(isTablet ? 25 : 20),
    },
    secondaryButtonText: {
      color: "#FFFFFF",
      fontSize: rfFromPx(isTablet ? 18 : 14),
      fontFamily: FONT_FAMILY_BOLD,
    },
  });

  return (
    <Modal  {...elementProps("Alert_Modal")}
      visible={visible}
      transparent={true}
      animationType="none"
      onRequestClose={onClose}
      style={
        {
          // backgroundColor: "red",
        }
      }
    >
      {/* {visible && ( */}
      <TouchableWithoutFeedback {...elementProps("Alert_Backdrop")}  onPress={onClose}>
        <Animated.View {...elementProps("Alert_AnimatedContainer")} style={[styles.overlay, { opacity: opacityAnim }]}>
          <TouchableWithoutFeedback>
            <Animated.View  {...elementProps("Alert_ContentContainer")}
              style={[
                styles.modalContainer,
                {
                  transform: [{ translateY }],
                  backgroundColor: app_theme.profileBoxColor,
                },
              ]}
            >
              <Text  {...elementProps("Alert_Title")}
                style={[
                  styles.title,
                  {
                    color: app_theme.text,
                    fontFamily: FONT_FAMILY_BOLD,
                    fontSize: rfFromPx(isTablet ? 22 : 16),
                  },
                ]}
              >
                {title}
              </Text>
              {message &&
                (typeof message === "string" ? (
                  <Text {...elementProps("Alert_Message")}
                    style={[
                      styles.description,
                      {
                        color: "#797979",
                        fontFamily: FONT_FAMILY_REGULAR,
                        fontSize: rfFromPx(isTablet ? 18 : 14),
                      },
                    ]}
                  >
                    {message}
                  </Text>
                ) : (
                  // if message is JSX (like <View><Entypo/><Text/></View>)
                  message
                ))}
              {description && (
                <Text {...elementProps("Alert_Description")}
                  style={[
                    styles.description,
                    {
                      color: app_theme.text,
                      fontFamily: FONT_FAMILY_REGULAR,
                      fontSize: rfFromPx(isTablet ? 16 : 12),
                      // fontWeight: "400",
                    },
                  ]}
                >
                  {description}
                </Text>
              )}

              <ThemedButton {...elementProps("Alert_PrimaryButton")}
                title={primaryButtonTitle}
                titleColor={"#FFFFFF"}
                buttonColor={app_theme.alertButtonColor}
                buttonWidth="60%"
                onPress={onPrimaryPress}
                iconSource={primaryButtonIcon}
                // iconPosition="left"
                iconPosition={null}
                iconSize={app_theme.text}
                buttonType="active" //inactive
              />

              <TouchableOpacity   {...elementProps("Alert_SecondaryButton")} style={styles.secondaryButton} onPress={onClose}>
                <Text {...elementProps("Alert_SecondaryButtonText")} style={[styles.secondaryButtonText, { color: "#797979" }]}>
                  {secondaryButtonTitle}
                </Text>
              </TouchableOpacity>
            </Animated.View>
          </TouchableWithoutFeedback>
        </Animated.View>
      </TouchableWithoutFeedback>
      {/* )} */}
    </Modal>
  );
};

export default Alert;
