// components/Header.js
import React from "react";
import { View, Text, TouchableOpacity, Image, StyleSheet } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { FONT_FAMILY_REGULAR } from "../../../config/theme";
import { useSelector } from "react-redux";
import Icon from "react-native-vector-icons/Ionicons";
import { FONT_FAMILY_BOLD } from "../../../Application_Configuration_Modules/common_constants";
import { elementProps } from "../../../helper/elementid";

const Header = ({ title }) => {
  const navigation = useNavigation();
  const { app_theme } = useSelector((state) => state.App_Theme);

  return (
    <View style={styles.headerRow}>
      <TouchableOpacity  {...elementProps("Header_Back_Button")} onPress={() => navigation.goBack()}>
        <Icon
          name="chevron-back"
          size={24}
          color={app_theme.mode == "dark" ? "rgba(242, 242, 242, 1)" : "rgba(35, 38, 42, 1)"}
        />
      </TouchableOpacity>
      <Text style={[styles.headerTitle, { color: app_theme.text }]}>{title}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 16,
    paddingVertical: 18,
  },
  headerBackIcon: {
    width: 24,
    height: 24,
    // resizeMode: 'contain',
  },
  headerTitle: {
    flex: 1,
    paddingRight: "10%",
    textAlign: "center",
    fontSize: 20,
    fontFamily: FONT_FAMILY_BOLD,
  },
});

export default React.memo(Header);
