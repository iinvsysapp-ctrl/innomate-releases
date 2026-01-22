// components/CustomModal.js
import React from "react";
import { Modal, View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { FONT_FAMILY_REGULAR } from "../../../config/theme";
import { useSelector } from "react-redux";
import { FONT_FAMILY_BOLD } from "../../../Application_Configuration_Modules/common_constants";
import { useResponsive } from "../../../config/responsiveConvert";
import { elementProps } from "../../../helper/elementid";

const CustomModal = ({
  visible,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = "Confirm",
  cancelText = "Cancel",
}) => {
  const { app_theme } = useSelector((state) => state.App_Theme);
  const { isTablet } = useSelector((state) => state.SystemInfo);
  const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();

  const styles = StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: "rgba(0,0,0,0.5)",
      justifyContent: "center",
      alignItems: "center",
    },
    container: {
      paddingVertical: hpFromPx(24),
      paddingHorizontal: wpFromPx(isTablet ? 60 : 50),
      borderRadius: 10,
      width: wpFromPx(isTablet ? 542 : 390),
      alignItems: "center",
    },
    title: {
      fontSize: rfFromPx(isTablet ? 22 : 16),
      marginBottom: hpFromPx(30),
      textAlign: "center",
      fontFamily: FONT_FAMILY_BOLD,
    },
    message: {
      fontSize: rfFromPx(isTablet ? 18 : 14),
      textAlign: "center",
      marginBottom: hpFromPx(30),
      lineHeight: 24,
    },
    buttons: {
      // width: "100%",
      width: wpFromPx(isTablet ? 269 : 254),
    },
    confirmButton: {
      borderRadius: 10,
      paddingVertical: hpFromPx(18),
      alignItems: "center",
      backgroundColor: "#cbaf87",
    },
    cancelButton: {
      borderRadius: 8,
      paddingTop: hpFromPx(30),
      alignItems: "center",
    },
    confirmText: {
      fontSize: rfFromPx(isTablet ? 22 : 16),
      // fontWeight: "500",
      fontFamily: FONT_FAMILY_REGULAR,
    },
    cancelText: {
      color: "#797979",
      fontSize: rfFromPx(isTablet ? 22 : 16),
      // fontWeight: "500",
      fontFamily: FONT_FAMILY_REGULAR,
    },
  });

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} 
     {...elementProps("CustomModal")}>
      <View {...elementProps("CustomModal_Overlay")} style={styles.overlay}>
        <View   {...elementProps("CustomModal_Container")}
          style={[
            styles.container,
            { backgroundColor: app_theme?.mode == "dark" ? "#23262A" : "#ffffff" },
          ]}
        >
          <Text 
            style={[
              styles.title,
              { color: app_theme?.mode == "dark" ? "#F2F2F2" : "#323232" },
            ]}
                        {...elementProps("CustomModal_Title")}

          >
            {title}
          </Text>
          <Text
            style={[
              styles.message,
              { color: app_theme?.mode == "dark" ? "#F2F2F2" : "#323232" },
            ]}
                        {...elementProps("CustomModal_Message")}
          >
            {message}
          </Text>
          <View style={styles.buttons} {...elementProps("CustomModal_Buttons")}>
            <TouchableOpacity style={styles.confirmButton} onPress={onConfirm}               {...elementProps("CustomModal_ConfirmButton")}>
              <Text {...elementProps("CustomModal_ConfirmButton_Text")} style={[styles.confirmText, { color: "#FFFFFF" }]}>{confirmText}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cancelButton} onPress={onClose}             
              {...elementProps("CustomModal_CancelButton")}>
              <Text {...elementProps("CustomModal_CancelButton_Text")} style={styles.cancelText}>{cancelText}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default React.memo(CustomModal);
