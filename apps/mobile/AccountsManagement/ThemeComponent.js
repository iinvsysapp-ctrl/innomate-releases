import { StyleSheet, Text, View, TouchableOpacity } from "react-native";
import React, { memo, useEffect, useState } from "react";
import { useResponsive } from "../config/responsiveConvert";
import DarkModeSvg from "./ThemeSvg/DarkModeSvg";
import LightModeSvg from "./ThemeSvg/LightModeSvg";
import AutoModeSvg from "./ThemeSvg/AutoModeSvg";
import { FONT_FAMILY_BOLD, FONT_FAMILY_REGULAR, TEXT_FONT_SIZE } from "../config/theme";
import { useSelector } from "react-redux";
import { elementProps } from "../helper/elementid";

const ThemeComponent = ({ app_theme, theme, themeUpdateFunc }) => {
  if(theme==3){
    theme="auto" 
  }
  const [selected, setSelected] = useState(theme);

  
  const { isTablet } = useSelector((state) => state.SystemInfo);
  const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();
  const themes = [
    {
      key: "auto",
      icon: <AutoModeSvg selected={selected} app_theme={app_theme} />,
      label: "Auto",
    },
    {
      key: "dark",
      icon: <DarkModeSvg selected={selected} app_theme={app_theme} />,
      label: "Dark",
    },
    {
      key: "light",
      icon: <LightModeSvg selected={selected} app_theme={app_theme} />,
      label: "Light",
    },
  ];

  useEffect(() => {
    setSelected(theme);
  }, [theme]);

  const themeSubmitFunc = (val) => {
    themeUpdateFunc(val);
  };

  const styles = StyleSheet.create({
    container: {
      borderRadius: 10,
      paddingTop: hpFromPx(14),
      paddingHorizontal: wpFromPx(24),
      // backgroundColor: "#fff",
      // elevation: 2,
      // shadowColor: "#000",
      // shadowOpacity: 0.05,
      shadowRadius: 5,
      // shadowOffset: { width: 0, height: 2 },
      height: "100%",
    },
    title: {
      fontSize: rfFromPx(isTablet ? 22 : 16),
      fontFamily: FONT_FAMILY_BOLD,
      marginBottom: hpFromPx(isTablet ? 30 : 20),
      color: "rgba(50, 50, 50, 1)",
      //   lineHeight: "100%",
      //   letterSpacing: "0%",
    },
    optionsRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      flex: 1,
      // backgroundColor: "red",
      // paddingBottom: hpFromPx(30),
    },
    option: {
      alignItems: "center",
      justifyContent: "space-between",
      width: wpFromPx(isTablet ? 130 : 100),
      height: "100%",

      // backgroundColor: "red",
    },

    activeIconCircle: {
      borderColor: "#000",
    },
    label: {
      marginTop: hpFromPx(12),
      // marginBottom: hpFromPx(6),
      color: "#888",
      fontSize: rfFromPx(isTablet ? 18 : 14),
      fontFamily: FONT_FAMILY_REGULAR,
      // fontWeight: "500",
    },
    activeLabel: {
      //   color: "#000",
      // fontWeight: "bold",
    },
    underline: {
      // marginTop: hpFromPx(6),
      width: wpFromPx(45),
      height: hpFromPx(7),
      backgroundColor: "#333",
      borderRadius: 6,
    },
  });

  return (
    <View style={[styles.container, { backgroundColor: app_theme.profileBoxColor }]} {...elementProps("ThemeComponent_Container")} >
      <Text style={[styles.title, { color: app_theme.text }]} {...elementProps("ThemeComponent_Title")}>Theme Setting</Text>
      <View style={styles.optionsRow} {...elementProps("ThemeComponent_OptionsRow")}>
        {themes.map((item) => {
          const isSelected = item.key === selected;
          return (
            <TouchableOpacity
              key={item.key}
              style={styles.option}
              onPress={() => themeSubmitFunc(item.key)}
              activeOpacity={0.7}
               {...elementProps(`ThemeOption_${item.label}_${item.key}`)}
            >
              <View
                style={{
                  // backgroundColor: "pink",
                  // height: hpFromPx(70),
                  // paddingBottom: hpFromPx(30),
                  justifyContent: "space-around",
                  alignItems: "center",
                }}
                 {...elementProps(`ThemeOptionInner_${item.label}`)}
              >
                <View {...elementProps(`ThemeOptionIcon_${item.label}`)}>{item.icon}</View>
                <Text
                  style={[
                    styles.label,
                    isSelected && styles.activeLabel,
                    {
                      color: isSelected
                        ? app_theme.themeAutoIconSelectedColor
                        : app_theme.themeAutoIconUnSelectedColor,
                    },
                  ]}
                  {...elementProps(`ThemeOptionLabel_auto_${item.label}`)}
                >
                  {item.label}
                </Text>
              </View>

              {isSelected && (
                <View
                  style={[
                    styles.underline,
                    {
                      backgroundColor: app_theme.text,
                    },
                  ]}
                  {...elementProps(`ThemeOptionLabel_${item.label}`)}
                />
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

export default ThemeComponent;
