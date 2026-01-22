import { StyleSheet, Text, View, TouchableOpacity } from "react-native";
import React, { memo } from "react";
import RightArrowSvg from "./RightArrowSvg";
import LogoutIconSvg from "./MenuItemsSvg/LogoutIconSvg";
import ShareIconSvg from "./MenuItemsSvg/ShareIconSvg";
import HelpIconSvg from "./MenuItemsSvg/HelpIconSvg";
import { hpFromPx, rfFromPx, useResponsive, wpFromPx } from "../config/responsiveConvert";
import { useSelector } from "react-redux";
import { FONT_FAMILY_REGULAR, TEXT_FONT_SIZE } from "../config/theme";
import { elementProps } from "../helper/elementid";

const MenuItemList = ({ menuItems, navigateFun }) => {
  const { app_theme } = useSelector((state) => state.App_Theme);
  const { isTablet } = useSelector((state) => state.SystemInfo);
  const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();

  const styles = StyleSheet.create({
    container: {
      gap: hpFromPx(2),
      //   overflow: "hidden",
      //   backgroundColor: "red",
    },
    item: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: hpFromPx(isTablet ? 24 : 19),
      paddingHorizontal: wpFromPx(24),
      justifyContent: "space-between",
      //   borderRadius: 3,
      //   backgroundColor: "#fff",
    },
    left: {
      flexDirection: "row",
      alignItems: "center",
    },
    label: {
      marginLeft: wpFromPx(26),
      fontSize: rfFromPx(isTablet ? 18 : 14),
      //   fontSize: 16,
      color: "rgba(50, 50, 50, 1)",
      //   fontWeight: "500",
      fontFamily: FONT_FAMILY_REGULAR,
    },

    lastItem: {
      borderBottomLeftRadius: 10,
      borderBottomRightRadius: 10,
    },
    firstItem: {
      borderTopStartRadius: 10,
      borderTopEndRadius: 10,
    },
  });

  return (
    <View style={styles.container}>
      {menuItems.map((item, index) => (
        <TouchableOpacity
          key={item.key}
          {...elementProps(`${item.key}Menu`)} 
          style={[
            styles.item,
            index === 0 && styles.firstItem, // 👈 first item
            index === menuItems.length - 1 && styles.lastItem,
            {
              backgroundColor: app_theme.profileBoxColor,
            }, // 👈 last item
          ]}
          onPress={() => {
            navigateFun(item.key);
          }}
        >
          <View  {...elementProps(`${item.key}Icon`)} style={styles.left}>
            {item.icon}
            <Text  {...elementProps(`${item.key}Label`)} 
              style={[
                styles.label,
                {
                  color: app_theme.text,
                },
              ]}
            >
              {item.label}
            </Text>
          </View>
          {item.showArrow ? (
            <RightArrowSvg  {...elementProps(`${item.key}ArrowIcon`)} />
          ) : (
            <View
              style={{ paddingVertical: hpFromPx(10), height: "100%", width: "1%" }}
            ></View>
          )}
        </TouchableOpacity>
      ))}
    </View>
  );
};

export default memo(MenuItemList);
