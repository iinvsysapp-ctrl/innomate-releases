// import React from "react";
// import {ScrollView, View } from "react-native";

// import BackIcon from "../screenComponents/BackIcon";
// import PairedDeviceCard from "../Pairing_Communication_Module/SecondUserPairing_Module/PairedDeviceCard";
// import lottipath from "../Pairing_Communication_Module/config/alreadyPairedDevicesText";
// import LinearGradient from "react-native-linear-gradient";
// import Globalstrings from "../Localisation/Localisation";
// import { PRIMARY_COLOR } from "../../config/theme";
// import { elementProps } from "@packages/shared";

// const PairedDevice = ({ navigation }) => {
//   const onChangeFunc = (e) => {
//     if (e == "Scan") {
//       navigation.push("QRScanner");
//     } else if (e == "PIN") {
//       navigation.push("TokenEntry");
//     }
//     // else if (e == "SearchMethod") {
//     //  navigation.push("SearchMethod");
//     // }
//   };
//   const ScanQrText = {
//     1: Globalstrings.qRStep1,
//     2: Globalstrings.qRStep2,
//     //   3: "3 : GO To Admin User Mobile",
//   };
//   const EnterOTP = {
//     1: Globalstrings.enterOTPStep1,
//     2: Globalstrings.enterOTPStep2,
//     // 3: "3 : Entre The PIN In Your Mobile",
//   };
//   const AutoLink = {
//     1: Globalstrings.autoLinkStep1,
//     2: Globalstrings.autoLinkStep2,
//     //   3: "3 : GO To Admin User Mobile",
//   };
//   return (
//     <View {...elementProps("PairedDevice_ScreenContainer")}>
//       <LinearGradient
//         start={{ x: 0, y: 0 }}
//         end={{ x: 1, y: 1 }}
//         colors={[PRIMARY_COLOR, PRIMARY_COLOR]}
//         style={{
//           width: "100%",
//           height: "100%",
//           flexDirection: "column",
//           justifyContent: "space-evenly",
//         }}
//       >
//         <View {...elementProps("PairedDevice_BackIconContainer")}>
//           <BackIcon
//             {...elementProps("pairedDevice_BackIcon")}
//             title={Globalstrings.pairedDevicePairing}
//             onPress={() => navigation.goBack()}
//           />
//         </View>
//         <ScrollView {...elementProps("PairedDevice_ScrollView")}>
//           <View
//             style={{ alignSelf: "center" }}
//             {...elementProps("PairedDevice_CardsContainer")}
//           >
//             <View
//               style={{ paddingVertical: "5%" }}
//               {...elementProps("PairedDevice_ScanCardWrapper")}
//             >
//               <PairedDeviceCard
//                 {...elementProps("PairedDevice_ScanQRCodeCard")}
//                 name={Globalstrings.scanQR}
//                 value={"Scan"}
//                 steptext={ScanQrText}
//                 buttonText={Globalstrings.scan}
//                 source={lottipath.QRScanLotti}
//                 onchange={onChangeFunc}
//               />
//             </View>
//             {/* <View style={{ paddingVertical: "5%" }}>
//               <PairedDeviceCard
//                 name={Globalstrings.enterPin}
//                 value={"PIN"}
//                 steptext={EnterOTP}
//                 buttonText={Globalstrings.enterPin}
//                 source={lottipath.generatePinLotti}
//                 onchange={onChangeFunc}
//               />
//             </View>
//             <View style={{ paddingVertical: "5%" }}>
//               <PairedDeviceCard
//                 name={Globalstrings.autoLinkMethod}
//                 value={"SearchMethod"}
//                 steptext={AutoLink}
//                 buttonText={Globalstrings.Search}
//                 source={lottipath.searchLotti}
//                 onchange={onChangeFunc}
//               />
//             </View>*/}
//           </View>
//         </ScrollView>
//       </LinearGradient>
//     </View>
//   );
// };

// export default PairedDevice;
