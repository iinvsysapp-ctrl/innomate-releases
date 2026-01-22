import { Image, StyleSheet, Text, View } from "react-native";
import { useSelector } from "react-redux";
import { FONT_FAMILY_REGULAR } from "../../config/theme";
import { useResponsive } from "../../config/responsiveConvert";
import { BASEURL } from "../../Application_Configuration_Modules/api/base_url";
import { FONT_FAMILY_BOLD } from "../../Application_Configuration_Modules/common_constants";
import { APP_CONFIG } from "../../constants";

const Avatar_Component = ({ item }) => {
  const { app_theme } = useSelector((state) => state.App_Theme);
  const { isTablet } = useSelector((state) => state.SystemInfo);
  const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();
  const styles = StyleSheet.create({
    userImage: {
      width: wpFromPx(60),
      height: hpFromPx(60),
      borderRadius: 10,
      backgroundColor: "#D9D9D9",
      alignItems: "center",
      justifyContent: "center",
    },
    initial: {
      fontSize: rfFromPx(22),
      color: "#333",
      fontFamily: FONT_FAMILY_BOLD,
    },
  });
  return (
    <>
      {item.profile_img ? (
        // <FastImage
        //   style={styles.userImage}
        //   source={{
        //     uri: APP_CONFIG.BASEURL + `users/download-image?file_name=` + item?.profile_img,
        //     priority: FastImage.priority.normal,
        //   }}
        //   resizeMode={FastImage.resizeMode.cover}
        // />
        <Image
          source={{
            uri: APP_CONFIG.BASEURL + `users/download-image?file_name=` + item?.profile_img,
          }}
          style={styles.userImage}
        />
      ) : (
        <View
          style={[
            styles.userImage,
            { backgroundColor: app_theme.mode == "dark" ? "#D9D9D9" : "#DDDDDD" },
          ]}
        >
          <Text style={[styles.initial, { color: "#23262A" }]}>
            {item.username.charAt(0).toUpperCase()}
          </Text>
        </View>
      )}
    </>
  );
};

export default Avatar_Component;
