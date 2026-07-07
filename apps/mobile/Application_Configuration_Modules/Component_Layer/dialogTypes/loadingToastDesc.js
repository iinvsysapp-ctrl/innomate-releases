// import { View, Text, StyleSheet, ActivityIndicator } from "react-native";
// import React, { useMemo, useState } from "react";
// import { width } from "../../../config/theme";
// import Siri_Shortcuts from "../SIRI-Shortcuts/SiriHelper";
// import { toastShow } from "../../screenComponents/All_toast";
// import { elementProps } from "@packages/shared";
// let timerID = 0;
// const LoadingToastDesc = ({ visible, serial_no }) => {
//  const [countdown, setCountdown] = useState(15);

//  const timerFunc = () => {
//   if (visible && countdown > 0) {
//    timerID = setInterval(() => {
//     setCountdown((prev) => {
//      if (prev > 0) {
//       setCountdown(prev - 1);
//      } else {
//       clearTimer(timerID, serial_no, prev);
//      }
//      return prev;
//     });
//    }, 1000);
//   } else {
//    clearTimer(timerID, serial_no, countdown);
//   }
//  };

//  useMemo(() => {
//   timerFunc();
//   return () => clearInterval(timerID);
//  }, [visible]);

//  const clearTimer = (timerID, serial_no, prev) => {
//   clearInterval(timerID);
//   prev <= 0 && toastShow("Unable to communicate device with siri");
//   Siri_Shortcuts.stopTimerVA(serial_no);
//  };

//  return (
//   <>
//    {/* <View style={styles.container}>
//     <ActivityIndicator size="small" color="#000" style={styles.loader} />
//     <Text style={styles.text}>Siri is trying to communicate with your device in 59s</Text>
//    </View> */}
//    {countdown > 0 && visible && (
//     <View style={styles.modalContainer}>
//      <View style={styles.modalView}>
//       {/* <View style={styles.popup}> */}
//       <ActivityIndicator size="small" color="#000" style={styles.loader} />
//       <Text style={styles.text}>
//        Siri is trying to communicate with your device in {countdown}s
//       </Text>
//       {/* </View> */}
//      </View>
//     </View>
//    )}
//   </>
//  );
// };

// const styles = StyleSheet.create({
//  modalContainer: {
//   position: "absolute",
//   top: 0,
//   left: 0,
//   right: 0,
//   bottom: 0,
//   justifyContent: "flex-end",
//   alignItems: "center",
//   zIndex: 9998,
//  },
//  modalView: {
//   width: width * 0.8,
//   // height: height * 0.25,
//   padding: "2%",
//   backgroundColor: "#A9A9A9",
//   borderRadius: 10,
//   alignItems: "center",
//   // zIndex: 9999,
//   elevation: 5, // Shadow for Android
//   flexDirection: "row",
//   marginBottom: "20%",
//  },
//  loader: {
//   marginRight: 10,
//  },
//  text: {
//   fontSize: 14,
//   color: "#333",
//  },
//  overlay: {
//   flex: 1,
//   //   justifyContent: "flex-start",
//   //   alignItems: "flex-start",
//   padding: 20,
//   backgroundColor: "rgba(0,0,0,0.2)",
//  },
//  popup: {
//   flexDirection: "row",
//   backgroundColor: "white",
//   borderRadius: 10,
//   padding: 12,
//   alignItems: "center",
//   elevation: 5,
//   shadowColor: "#000",
//   shadowOpacity: 0.2,
//   shadowOffset: { width: 0, height: 2 },
//  },
// });

// export default LoadingToastDesc;
