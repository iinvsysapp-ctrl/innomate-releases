import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { FONT_FAMILY_BOLD, FONT_FAMILY_REGULAR, TITLE_FONT_SIZE } from "../../config/theme";
import { useResponsive } from "../../config/responsiveConvert";
import { useSelector } from "react-redux";
import BackIconSvg from "../../AccountsManagement/BackIcon";
import { elementProps } from "../../helper/elementid";

const BackIcon_Component = ({ onPressFunc, title }) => {
  const { app_theme } = useSelector((state) => state.App_Theme);
  const { isTablet } = useSelector((state) => state.SystemInfo);
  const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();

  const styles = StyleSheet.create({
    header: {
      height: "10%",
      alignItems: "center",
      flexDirection: "row",
      position: "relative",
    },
    title: {
      fontFamily: FONT_FAMILY_BOLD,
      fontSize: rfFromPx(isTablet ? 40 : 26),
      width: "100%",
      textAlign: "center",
      // paddingRight: wpFromPx(50),
    },
  });
  return (
    <View  {...elementProps("BackIcon_Component_container")}
      style={[
        styles.header,
        {
          backgroundColor: app_theme.background,
        },
      ]}
    >
      <TouchableOpacity  {...elementProps("BackIcon_Component_Button")}
        style={{
          padding: wpFromPx(22),
          flex: 1,
          position: "absolute",
          zIndex: 10,
          // top: 0,
          left: 0,
        }}
        onPress={() => onPressFunc()}
      >
        <BackIconSvg  {...elementProps("BackIcon_Component_Icon")}  />
      </TouchableOpacity>
      {title && <Text {...elementProps("BackIcon_Component_Title")} style={[styles.title, { color: app_theme.text }]}>{title}</Text>}
    </View>
  );
};

export default BackIcon_Component;
