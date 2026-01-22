// import React, { useState } from "react";
// import { View, Text, TouchableOpacity, StyleSheet, Modal, FlatList } from "react-native";
// import { hpFromPx, rfFromPx, wpFromPx } from "../config/responsiveConvert";
// import DownArrowSvg from "../AccountsManagement/HelpSupportSvg/DownArrowSvg";

// const COLORS = {
//   border: "#D6C6A1",
//   bg: "#FFF",
//   text: "#797979",
//   arrow: "#888",
// };

// // function getMonthsList() {
// //  const now = new Date();
// //  const months = [];
// //  for (let i = 0; i < 13; i++) {
// //   const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
// //   //   const label =
// //   //    i === 0 ? "This Month" : d.toLocaleString("default", { month: "long", year: "numeric" });
// //   const label = i === 0 ? "This Month" : d.toLocaleString("default", { month: "long" });
// //   months.push({
// //    label,
// //    year: d.getFullYear(),
// //    epoch: d.getTime(),
// //   });
// //  }
// //  return months;
// // }

// function getMonthsList() {
//   const now = new Date();
//   const months = [];

//   for (let i = 0; i < 13; i++) {
//     const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
//     const isCurrentMonth = i === 0;

//     const epoch = isCurrentMonth
//       ? now.getTime() // 🔥 current date epoch
//       : new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59, 999).getTime(); // 🔥 end of month epoch

//     const label = isCurrentMonth
//       ? "This Month"
//       : d.toLocaleString("default", { month: "long" });

//     months.push({
//       label,
//       year: d.getFullYear(),
//       epoch,
//     });
//   }

//   return months;
// }
// const MonthDropdown = ({ selectedEpoch, onMonthChange, app_theme, onMonthChangeFunc }) => {
//   const [visible, setVisible] = useState(false);
//   const months = getMonthsList();

//   // Debugging line to check months
//   //  //  const selected = months.find((m) => m.epoch === selectedEpoch) || months[0];
//   //  const selected =
//   //   months.find((m) => {
//   //    const selectedDate = new Date(selectedEpoch);
//   //    const current = new Date(m.epoch);
//   //    return (
//   //     selectedDate.getDate() === current.getDate() &&
//   //     selectedDate.getMonth() === current.getMonth() &&
//   //     selectedDate.getFullYear() === current.getFullYear()
//   //    );
//   //   }) || months[0];

//   const selected =
//     months.find((m) => {
//       const selectedDate = new Date(selectedEpoch);
//       const itemDate = new Date(m.epoch);
//       return (
//         selectedDate.getMonth() === itemDate.getMonth() &&
//         selectedDate.getFullYear() === itemDate.getFullYear()
//       );
//     }) || months[0];

//   return (
//     <View style={styles.container}>
//       {/* Dropdown button */}
//       <TouchableOpacity
//         style={[
//           styles.dropdown,
//           {
//             backgroundColor: app_theme.profileBoxColor,
//           },
//         ]}
//         onPress={() => setVisible(true)}
//       >
//         <Text style={styles.dropdownText}>{selected.label}</Text>
//         <Text style={styles.dropdownArrow}>
//           <DownArrowSvg />
//         </Text>
//       </TouchableOpacity>
//       {/* Modal for month selection */}
//       <Modal visible={visible} transparent animationType="fade">
//         <TouchableOpacity style={styles.modalOverlay} onPress={() => setVisible(false)}>
//           <View style={[styles.modalContent, { backgroundColor: app_theme.profileBoxColor }]}>
//             <FlatList
//               data={months}
//               keyExtractor={(item) => item.epoch.toString()}
//               renderItem={({ item }) => (
//                 <TouchableOpacity
//                   style={styles.item}
//                   onPress={() => {
//                     setVisible(false);
//                     onMonthChange(item.epoch);
//                     onMonthChangeFunc(item.epoch);
//                   }}
//                 >
//                   <Text style={styles.itemLabel}>{item.label}</Text>
//                   <Text style={styles.itemYear}>{item.year}</Text>
//                 </TouchableOpacity>
//               )}
//             />
//           </View>
//         </TouchableOpacity>
//       </Modal>
//     </View>
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     marginVertical: hpFromPx(5),
//     alignItems: "flex-start",
//     width: "100%",
//     // backgroundColor: "pink",
//     paddingHorizontal: wpFromPx(20),
//   },
//   dropdown: {
//     flexDirection: "row",
//     alignItems: "center",
//     borderWidth: 1,
//     borderColor: "#CBAF87",
//     borderRadius: 10,
//     paddingHorizontal: 16,
//     paddingVertical: 12,
//     backgroundColor: COLORS.bg,
//     //   width: "100%",
//   },
//   dropdownText: {
//     fontSize: rfFromPx(14),
//     color: "#797979",
//     flex: 1,
//   },
//   dropdownArrow: {
//     fontSize: 14,
//     color: COLORS.arrow,
//     marginLeft: 8,
//   },
//   modalOverlay: {
//     flex: 1,
//     backgroundColor: "rgba(0,0,0,0.2)",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   modalContent: {
//     width: 320,
//     //   backgroundColor: COLORS.bg,
//     borderRadius: 10,
//     paddingVertical: 8,
//     maxHeight: 400,
//     borderWidth: 1,
//     borderColor: COLORS.border,
//   },
//   item: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     paddingHorizontal: 16,
//     paddingVertical: 16,
//     borderBottomWidth: 1,
//     borderBottomColor: "#CBAF87",
//   },
//   itemLabel: {
//     fontSize: rfFromPx(16),
//     color: COLORS.text,
//     fontWeight: "400",
//   },
//   itemYear: {
//     fontSize: rfFromPx(16),
//     color: COLORS.text,
//     fontWeight: "400",
//   },
// });

// export default MonthDropdown;
