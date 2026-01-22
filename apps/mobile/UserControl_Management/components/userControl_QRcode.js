import React from "react";
import { View, Text, StyleSheet, Modal, TouchableOpacity, Dimensions } from "react-native";
import QRCode from "react-native-qrcode-svg";
import { BlurView } from "@react-native-community/blur";
import { width, height } from "../../config/theme";
import { rfFromPx, wpFromPx, hpFromPx } from "../../config/responsiveConvert";
import { useSelector } from "react-redux";
import { APP_IDENTIFIER } from "../../constants";
import { elementProps } from "../../helper/elementid";

const UserControlQRCode = ({ visible, onCancel, userName }) => {
  const { app_theme } = useSelector((state) => state.App_Theme);
  const qrValue = `user_id=${userName},unique_id=${APP_IDENTIFIER}`;

  return (
    <>
      {visible && (
        <View  {...elementProps("UserControlQRCode_Overlay")}
          style={[
            styles.overlay,
            {
              backgroundColor:
                app_theme.mode == "dark" ? "rgba(0, 0, 0, 0.6)" : "rgba(255, 255, 255, 0.6)",
            },
          ]}
        >
          <BlurView {...elementProps("UserControlQRCode_BlurView")} blurType="light" blurAmount={10} />

          {/* QR Container */}
          <View {...elementProps("UserControlQRCode_Box")} style={styles.qrBox}>
            <QRCode {...elementProps("UserControlQRCode_QR")}
              value={qrValue}
              size={width * 0.55}
              logoBackgroundColor="transparent"
              logoSize={width * 0.05}
            />
          </View>

          {/* Cancel Button */}
          <TouchableOpacity {...elementProps("UserControlQRCode_CancelButton")} style={styles.cancelButton} onPress={onCancel}>
            <Text {...elementProps("UserControlQRCode_CancelText")} style={[styles.cancelText, { color: app_theme.text }]}>Cancel</Text>
          </TouchableOpacity>
        </View>
      )}
    </>
  );
};

export default UserControlQRCode;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(255, 255, 255, 0.6)",
    alignItems: "center",
    justifyContent: "center",
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 999,
  },
  qrBox: {
    backgroundColor: "#F2F2F2",
    borderRadius: wpFromPx(20),
    padding: wpFromPx(30),
    alignItems: "center",
    justifyContent: "center",
  },
  cancelButton: {
    // backgroundColor: "#F9F5EF",
    width: width * 0.9,
    marginTop: hpFromPx(24),
    borderRadius: wpFromPx(14),
    alignItems: "center",
  },
  cancelText: {
    fontSize: rfFromPx(16),
    fontWeight: "500",
    color: "#1A1A1A",
    textDecorationLine: "underline",
    marginTop: hpFromPx(40),
  },
});
