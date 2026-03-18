// import React from "react";
// import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
// import Icon from "react-native-vector-icons/Ionicons";
// import BackIconSvg from "../AccountsManagement/BackIcon";
// import { hpFromPx, rfFromPx } from "../config/responsiveConvert";
// import { FONT_FAMILY_BOLD, FONT_FAMILY_REGULAR } from "../config/theme";
// import FliterIcon from "./SvgIcon/FilterIconSvg";

// const COLORS = {
//   background: "#F6F6F6",
//   cardBorder: "#D6C6A1",
//   cardBg: "#FFF",
//   cardText: "#222",
//   cardHighlight: "#00C853",
//   tabActive: "#D6C6A1",
//   tabInactive: "#FFF",
//   tabTextActive: "#FFF",
//   tabTextInactive: "#222",
//   bar: "#D6C6A1",
// };

// const Header = ({ title, onBack, onFilter, filter, app_theme }) => {
//   return (
//     <View style={styles.headerContainer}>
//       {!filter ? (
//         <TouchableOpacity
//           //  onPress={onBack}
//           style={[
//             styles.iconButton,
//             {
//               alignItems: "flex-start",
//               paddingLeft: hpFromPx(25),
//             },
//           ]}
//         >
//           {/* <Icon name="arrow-back" size={24} color={COLORS.cardText} /> */}
//           {/* <BackIconSvg /> */}
//         </TouchableOpacity>
//       ) : (
//         <TouchableOpacity
//           onPress={onBack}
//           style={[
//             styles.iconButton,
//             {
//               alignItems: "flex-start",
//               paddingLeft: hpFromPx(25),
//             },
//           ]}
//         >
//           {/* <Icon name="arrow-back" size={24} color={COLORS.cardText} /> */}
//           <BackIconSvg />
//         </TouchableOpacity>
//       )}

//       <Text
//         style={[
//           styles.title,
//           {
//             color: app_theme.text,
//           },
//         ]}
//       >
//         {title}
//       </Text>
//       {filter ? (
//         <View style={[styles.iconButton]}></View>
//       ) : (
//         <TouchableOpacity
//           onPress={onFilter}
//           style={[
//             styles.iconButton,
//             {
//               backgroundColor: app_theme.profileBoxColor,
//             },
//           ]}
//         >
//           {/* <Icon name="filter" size={24} color={COLORS.cardText} /> */}
//           <FliterIcon />
//         </TouchableOpacity>
//       )}
//     </View>
//   );
// };

// const styles = StyleSheet.create({
//   headerContainer: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//     //   paddingHorizontal: 16,
//     paddingVertical: hpFromPx(25),
//     //   backgroundColor: COLORS.background,
//     //   borderBottomWidth: 1,
//     //   borderBottomColor: COLORS.cardBorder,
//   },
//   iconButton: {
//     padding: 4,
//     //   backgroundColor: "#FFFFFF",
//     height: hpFromPx(50),
//     width: hpFromPx(80),
//     alignItems: "center",
//     justifyContent: "center",
//     borderBottomLeftRadius: 15,
//     borderTopLeftRadius: 15,
//   },
//   title: {
//     fontSize: rfFromPx(28),
//     color: COLORS.cardText,
//     flex: 1,
//     textAlign: "center",
//     fontFamily: FONT_FAMILY_BOLD,
//   },
// });

// export default Header;
