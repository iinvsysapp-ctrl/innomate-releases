import React from "react";
import { TouchableOpacity, Text, View, Image, StyleSheet } from "react-native";
import { useResponsive } from "../../config/responsiveConvert";
import { FONT_FAMILY_BOLD, FONT_FAMILY_REGULAR } from "../../config/theme";
import { useSelector } from "react-redux";
import { elementProps } from "../../helper/elementid";

export default function ThemedButton({
  title,
  titleColor,
  buttonColor,
  buttonWidth,
  onPress,
  iconSource,
  iconPosition,
  iconSize,
  buttonType,
}) {
  const { isTablet } = useSelector((state) => state.SystemInfo);
  const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();
  const renderIcon = () =>
    iconSource ? (
      <Image
        source={iconSource}
        style={{
          width: iconSize,
          height: iconSize,
          marginRight: iconPosition === "left" && title ? 8 : 0,
          marginLeft: iconPosition === "right" && title ? 8 : 0,
          opacity: buttonType === "inactive" ? 0.5 : 1,
        }}
        resizeMode="contain"
      />
    ) : null;

  const styles = StyleSheet.create({
    button: {
      borderRadius: 10,
      // paddingVertical: hpFromPx(10),
      height: hpFromPx(isTablet ? 62 : 55),
      width: wpFromPx(isTablet ? 460 : 380),
      alignSelf: "center",
      alignItems: "center",
      justifyContent: "center",
    },
    contentContainer: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
    },
    buttonText: {
      fontSize: rfFromPx(isTablet ? 22 : 16),
      // paddingVertical: hpFromPx(10),
      fontFamily: FONT_FAMILY_BOLD,
    },
  });

  return (
    <TouchableOpacity
     {...elementProps(`ThemedButton_${title?.replace(/\s+/g, "")}`)} 
      // onPress={buttonType === 'active' ? onPress : null}
      onPress={onPress}
      style={[
        styles.button,
        {
          backgroundColor: buttonColor,
          width: buttonWidth,
          opacity: buttonType === "inactive" ? 0.5 : 1,
        },
      ]}
    >
      <View {...elementProps(`ThemedButton_Content_${title?.replace(/\s+/g, "")}`)}  style={styles.contentContainer}>
        {iconPosition === "left" && renderIcon()}
        {title ? (
          <Text {...elementProps(`ThemedButton_Text_${title?.replace(/\s+/g, "")}`)} 
            style={[
              styles.buttonText,
              { color: titleColor, opacity: buttonType === "inactive" ? 0.5 : 1 },
            ]}
          >
            {title}
          </Text>
        ) : null}
        {iconPosition === "right" && renderIcon()}
      </View>
    </TouchableOpacity>
  );
}
