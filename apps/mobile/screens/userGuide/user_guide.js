import React, { useEffect, useState } from "react";
import {
  SafeAreaView,
  StyleSheet,
  Dimensions,
  ActivityIndicator,
  View,
  Text,
  TouchableOpacity,
  Platform,
  PermissionsAndroid,
  ToastAndroid,
  Alert,
  Linking,
} from "react-native";
import Share from "react-native-share";
import { useSelector } from "react-redux";
import Pdf from "react-native-pdf";
import RNFS from "react-native-fs";
import BackIcon_Component from "../../AccountsManagement/Components/back_icon";
import { FONT_FAMILY_BOLD } from "../../config/theme";
import { rfFromPx } from "../../config/responsiveConvert";
import NetworkErrorScreen from "../../Application_Configuration_Modules/Component_Layer/NoInternet/no_internet_component";
import { APP_CONFIG } from "../../constants";
import DownloadIconSVG from "../../AccountsManagement/HelpSupportSvg/DownloadIconSVG";
import { toastShow } from "../../Application_Configuration_Modules/screenComponents/All_toast";

const UserGuide = ({ navigation }) => {
  const { app_theme } = useSelector((state) => state.App_Theme);
  const [pdfPath, setPdfPath] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloadLoader, setDownloadLoader] = useState(false);
  const [error, setError] = useState(false);
  const { isTablet } = useSelector((state) => state.SystemInfo);

  const styles = StyleSheet.create({
    pdf: {
      flex: 1,
      width: Dimensions.get("window").width,
    },
    loaderContainer: {
      position: "absolute",
      top: "45%",
      left: 0,
      right: 0,
      alignItems: "center",
    },
    loadingText: {
      fontFamily: FONT_FAMILY_BOLD,
      fontSize: rfFromPx(isTablet ? 20 : 16),
      marginTop: 10,
      color: "#555",
    },
    downloadBtn: {
      position: "absolute",
      right: isTablet ? 25 : 20,
      top: isTablet ? 45 : 30,
      // backgroundColor: app_theme.mode === "dark" ? "white" : "black",
      // paddingVertical: 6,
      // paddingHorizontal: 14,
      borderRadius: 8,
      zIndex: 999,
    },
  });

  useEffect(() => {
    downloadPdf();
  }, []);

  const checkFileDetails = async () => {
    const fileName = "user_guide.pdf";
    const localPath = `${RNFS.DocumentDirectoryPath}/${fileName}`;
    try {
      const stat = await RNFS.stat(localPath);
    } catch (error) {}
  };

  const downloadPdf = async () => {
    try {
      setLoading(true);
      setError(false);

      const fileName = "user_guide.pdf";
      const localPath = `${RNFS.DocumentDirectoryPath}/${fileName}`;

      const result = await RNFS.downloadFile({
        fromUrl: `${APP_CONFIG.MANUAL_URL}5_user_manual.pdf`,
        toFile: localPath,
      }).promise;

      if (result.statusCode === 200) {
        checkFileDetails();

        setPdfPath(localPath);
      } else {
        setError(true);
      }
    } catch (err) {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  // ✅ Request Storage Permission (Android <= 10 only)
  const requestStoragePermission = async () => {
    if (Platform.OS !== "android") return true;

    // For Android 11+ (Scoped Storage) → No permission needed
    if (Platform.Version >= 30) return true;

    try {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
        {
          title: "Storage Permission",
          message: "App needs access to your storage to save the PDF",
          buttonPositive: "OK",
        }
      );

      if (granted === PermissionsAndroid.RESULTS.GRANTED) {
        return true;
      } else if (granted === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) {
        Alert.alert(
          "Permission Required",
          "Storage access is required to save the PDF. Please enable it from App Settings.",
          [
            { text: "Cancel", style: "cancel" },
            { text: "Open Settings", onPress: () => Linking.openSettings() },
          ]
        );
        return false;
      } else {
        Alert.alert("Permission Denied", "We need storage permission to save the PDF.");
        return false;
      }
    } catch (err) {
      return false;
    }
  };

  // ✅ Save PDF to Downloads Folder
  const downloadToDownloads = async () => {
    try {
      setDownloadLoader(true);
      if (Platform.OS == "android") {
        const hasPermission = await requestStoragePermission();
        if (!hasPermission) {
          setDownloadLoader(false);
          return;
        }

        const downloadPath =
          Platform.OS === "android"
            ? `${RNFS.DownloadDirectoryPath}/user_guide.pdf`
            : `${RNFS.DocumentDirectoryPath}/user_guide.pdf`;

        // Check if file already exists in Downloads
        const fileExists = await RNFS.exists(downloadPath);
        if (fileExists) {
          setDownloadLoader(false);
          toastShow("PDF is already saved in Downloads ✅");
          return;
        }

        // Copy the file to Downloads
        await RNFS.copyFile(pdfPath, downloadPath);

        // Show success toast / alert
        if (Platform.OS === "android") {
          toastShow("PDF saved to Downloads ✅");
        }
      } else {
        try {
          await Share.open({
            url: `file://${pdfPath}`,
            type: "application/pdf",
            title: "Save PDF",
          });

          toastShow("PDF shared successfully! ✅");
        } catch (err) {
          if (err?.message?.includes("User did not share")) {
          } else {
            throw err;
          }
        }
      }
      setDownloadLoader(false);
    } catch (error) {
      setDownloadLoader(false);

      toastShow("Download Failed, Unable to save the PDF");
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: app_theme.background }}>
      {error && <NetworkErrorScreen Reload={() => downloadPdf()} />}
      <BackIcon_Component title={"User Guide"} onPressFunc={() => navigation.pop()} />

      {/* Download Button */}
      {!loading && !error && pdfPath && (
        <TouchableOpacity style={styles.downloadBtn} onPress={downloadToDownloads}>
          {downloadLoader ? (
            <ActivityIndicator size="small" color={app_theme.primary} />
          ) : (
            <DownloadIconSVG />
          )}
        </TouchableOpacity>
      )}

      {/* Loader */}
      {loading && (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color={app_theme.primary} />
          <Text style={styles.loadingText}>Downloading User Guide...</Text>
        </View>
      )}

      {/* Show PDF */}
      {!loading && !error && pdfPath && (
        // <></>
        <Pdf
          source={{ uri: `file://${pdfPath}` }}
          style={styles.pdf}
          trustAllCerts={false}
          onLoadComplete={(pages) => {}}
          onError={(err) => {
            setError(true);
          }}
        />
      )}
    </SafeAreaView>
  );
};

export default UserGuide;
