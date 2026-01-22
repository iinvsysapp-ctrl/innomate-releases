import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Image, Platform } from "react-native";
import Modal from "react-native-modal";
import { BlurView } from "@react-native-community/blur";
import Icon from "react-native-vector-icons/Ionicons"; // Optional
import { hpFromPx, rfFromPx, useResponsive } from "../../config/responsiveConvert";
import { useSelector } from "react-redux";
import { FONT_FAMILY_BOLD, FONT_FAMILY_REGULAR } from "../../config/theme";
import GalleryIcon from "../ProfileSvg/GalleryIconSvg";
import CameraIcon from "../ProfileSvg/CameraIconSvg";
import DeleteIcon from "../ProfileSvg/DeleteIconSvg";

export default function ProfileUpdateOption({
  isModalVisible,
  onClose,
  onCamera,
  onGallery,
  onRemove,
  profileImage,
}) {
  //  const [isModalVisible, setModalVisible] = useState(false);
  const { app_theme } = useSelector((state) => state.App_Theme);
  const { isTablet } = useSelector((state) => state.SystemInfo);
  const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();

  const styles = StyleSheet.create({
    modalContainer: {
      justifyContent: "flex-end",
      margin: 0,
    },
    blurBackground: {
      //   ...StyleSheet.absoluteFillObject,
    },
    popup: {
      backgroundColor: "white",
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      // padding: 20,
      paddingBottom: hpFromPx(30),
      alignItems: "center",
    },
    title: {
      fontSize: rfFromPx(isTablet ? 22 : 16),
      marginVertical: hpFromPx(isTablet ? 21 : 21),
      textAlign: "center",
      fontFamily: FONT_FAMILY_BOLD,
    },
    subtitle: {
      fontSize: rfFromPx(isTablet ? 16 : 12),
      color: "#797979",
      textAlign: "center",
      marginBottom: hpFromPx(25),
      fontFamily: FONT_FAMILY_REGULAR,
      // fontWeight: "400",
    },
    galleryBtn: {
      flexDirection: "row",
      alignItems: "center",
      // padding: 14,
      backgroundColor: "#EEE",
      borderRadius: 10,
      marginBottom: hpFromPx(10),
      width: wpFromPx(isTablet ? 460 : 380),
      height: hpFromPx(isTablet ? 62 : 55),
      justifyContent: "center",
    },
    cameraBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      // padding: 14,
      backgroundColor: "#CBA97E",
      borderRadius: 10,
      marginBottom: hpFromPx(10),
      width: wpFromPx(isTablet ? 460 : 380),
      height: hpFromPx(isTablet ? 62 : 55),
    },
    btnText: {
      marginLeft: wpFromPx(10),
      fontSize: rfFromPx(isTablet ? 18 : 14),

      color: "#000",
      fontFamily: FONT_FAMILY_BOLD,
    },
    btnTextWhite: {
      marginLeft: wpFromPx(10),
      fontSize: rfFromPx(isTablet ? 18 : 14),
      //   color: "#000",
      fontFamily: FONT_FAMILY_BOLD,
    },
    removeBtn: {
      flexDirection: "row",
      marginVertical: hpFromPx(21),
      alignItems: "center",
      justifyContent: "center",
    },
    removeText: {
      color: "#888",
      fontSize: rfFromPx(isTablet ? 16 : 12),
      marginLeft: wpFromPx(10),
      // fontWeight: "400",
      fontFamily: FONT_FAMILY_REGULAR,
    },
  });

  return (
    <Modal
      isVisible={isModalVisible}
      onBackdropPress={onClose}
      backdropOpacity={0.3}
      animationIn="slideInUp"
      animationOut="slideOutDown"
      style={styles.modalContainer}
    >
      <BlurView
        style={styles.blurBackground}
        blurType="light"
        blurAmount={10}
        reducedTransparencyFallbackColor="white"
      />

      <View
        style={[
          styles.popup,
          {
            backgroundColor: app_theme.mode === "dark" ? app_theme.profileBoxColor : "#fff",
          },
        ]}
      >
        <Text
          style={[
            styles.title,
            {
              color: app_theme.text,
            },
          ]}
        >
          Profile photo
        </Text>
        <Text style={styles.subtitle}>Choose an option to add your profile picture</Text>

        <TouchableOpacity
          style={[
            styles.galleryBtn,
            {
              backgroundColor: app_theme.background,
            },
          ]}
          onPress={() => {
            onCamera("gallery");
          }}
        >
          {/* <Icon name="images-outline" size={20} color="#000" /> */}
          <GalleryIcon />
          <Text
            style={[
              styles.btnText,
              {
                color: app_theme.text,
              },
            ]}
          >
            Choose from gallery
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.cameraBtn}
          onPress={() => {
            onCamera("camera");
          }}
        >
          {/* <Icon name="camera-outline" size={20} color="#fff" /> */}
          <CameraIcon />
          <Text
            style={[
              styles.btnTextWhite,
              {
                color: "#FFFFFF",
              },
            ]}
          >
            Take photo
          </Text>
        </TouchableOpacity>
        {profileImage != null && (
          <TouchableOpacity style={styles.removeBtn} onPress={onRemove}>
            <DeleteIcon />
            <Text style={styles.removeText}>Remove Photo</Text>
          </TouchableOpacity>
        )}
      </View>
    </Modal>
  );
}
