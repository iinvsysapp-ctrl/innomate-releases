// import React, { useState } from "react";
// import { View, Text, StyleSheet } from "react-native";
// import Ionicons from "react-native-vector-icons/SimpleLineIcons";
// import FontIcons from "react-native-vector-icons/AntDesign";
// import Iconbutton from "./ReusableComponents/IconButton";
// import { headerPageRedirection } from "../../Logic_Layer/HeaderController";
// import { AuthContext } from "../../../Store/context";
// import withPreventDoubleClick from "../../commonScreen/withPreventDoubleClick";
// import { TouchableOpacity } from "react-native-gesture-handler";
// import EnergySavingNotifyBtn from "../../../assets/Svg/EnergySavingNotifyBtn";
// import { PRODUCT_TYPE } from "../../../constants";
// import tempAutoONOFF from "../../../assets/Svg/tempAutoONOFF";
// import { elementProps } from "@packages/shared";
// const PressableEx = withPreventDoubleClick(TouchableOpacity);

// const Header = (props) => {
//   const [pressed, setPressed] = useState(false);
//   const { loginState } = React.useContext(AuthContext);
//   const navigation = props.navigateTo;
//   const navigation_Func = props.navigation_Func?.navigate;
//   const userToken = loginState.userToken;
//   // /**
//   //    @description Redirects to HeaderPageRedirection page, disabling button on one second
//   //    @copyright Last modified 28/11/2024 Muthuselvam
//   //    @returns void
//   //   */

//   const Redirection = async (page) => {
//     headerPageRedirection(page, setPressed, navigation);
//   };

//   const Header_Components = {
//     iconViewShare: {
//       icon: FontIcons,
//       disabled: pressed,
//       onPress: () => Redirection("ShareDevice"),
//       element: "Share_Log",
//       name: "sharealt",
//     },
//     EnergySavingNotifyBtn: {
//       icon: EnergySavingNotifyBtn,
//       icon_param: props?.selectedDevice?.energy_config_mode,
//       disabled: pressed,
//       onPress: () => {
//         navigation_Func("Settings", {
//           selectedDevice: props.selectedIndex,
//           energySaveModeState: true,
//         });
//       },
//       element: "energy_save_setting",
//       name: "energy_save_setting",
//     },

//     tempAutoONOFF: {
//       icon: tempAutoONOFF,
//       icon_param: props?.selectedDevice?.auto_onoff_enable,
//       disabled: pressed,
//       onPress: () => {
//         navigation_Func("Settings", {
//           selectedDevice: props.selectedIndex,
//           tempAutoONOFFState: true,
//         });
//       },
//       element: "temp_ON_OFF_setting",
//       name: "temp_ON_OFF_setting",
//     },
//     iconViewMenu: [
//       {
//         icon: Ionicons,
//         onPress: () => props.OptionsEnable(true),
//         element: "menu_bar",
//         name: "menu",
//       },
//     ],

//     conditions: {
//       isAdmin: ["true", true],
//       userToken: userToken,
//     },
//   };

//   return (
//     <View
//           {...elementProps("HeaderMain_Container")} style={styles.container}>
//       <Text style={styles.fontStyle}>{props.title}</Text>
//       {props.options && props.selectedDevice ? (
//         <View style={styles.headerRightalignment}>
//           <View style={styles.headerRowwiseAlignment}>
//             {Header_Components.iconViewMenu.map((value, index) => (
//               <Iconbutton
//                 element={value.element}
//                 key={index}
//                 icon={value.icon}
//                 onPress={value.onPress}
//                 name={value.name}
//               />
//             ))}
//           </View>

//           <View
//             style={[
//               PRODUCT_TYPE == 6 && styles.headerRowwiseAlignment2,
//               styles.headerRowwiseAlignment1,
//             ]}
//           >
//             {/* {Header_Components.conditions.isAdmin.includes(props.selectedDevice.is_admin) &&
// 							Header_Components.conditions.userToken != "" && (
// 								<Iconbutton {...Header_Components.iconViewShare} />
// 							)} */}
//             {Header_Components.conditions.isAdmin.includes(props.selectedDevice.is_admin) &&
//             Header_Components.conditions.userToken != "" ? (
//               <Iconbutton {...Header_Components.iconViewShare} />
//             ) : (
//               <View style={{ width: 30 }} />
//             )}
//             {Header_Components.conditions.userToken != "" &&
//             PRODUCT_TYPE == 6 &&
//             props?.selectedDevice?.auto_onoff_enable ? (
//               <Iconbutton {...Header_Components.tempAutoONOFF} />
//             ) : PRODUCT_TYPE == 6 ? (
//               <Iconbutton {...Header_Components.EnergySavingNotifyBtn} />
//             ) : null}
//           </View>
//         </View>
//       ) : (
//         props.options && (
//           <View style={styles.headerRightalignment}>
//             <View style={styles.headerRowwiseAlignment}>
//               {Header_Components.iconViewMenu.map((value, index) => (
//                 <Iconbutton
//                   key={index}
//                   icon={value.icon}
//                   onPress={value.onPress}
//                   element={value.element}
//                   name={value.name}
//                 />
//               ))}
//             </View>
//           </View>
//         )
//       )}
//     </View>
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     flexDirection: "row",
//     height: "10%",
//     display: "flex",
//     alignItems: "center",
//   },
//   fontStyle: { fontFamily: "OpenSans-Bold" },

//   headerRightalignment: {
//     flex: 1,
//     alignItems: "flex-end",
//     display: "flex",
//     flexDirection: "row",
//     justifyContent: "space-between",
//   },

//   headerRowwiseAlignment: {
//     flexDirection: "row",
//     justifyContent: "start",
//     width: "20%",

//     gap: 15,
//     marginHorizontal: 20,
//   },

//   headerRowwiseAlignment2: {
//     flexDirection: "row",
//     justifyContent: "start",
//     width: "20%",

//     gap: 15,
//     marginHorizontal: 38,
//   },
//   headerRowwiseAlignment1: {
//     flexDirection: "row",
//     justifyContent: "start",
//     width: "14%",
//     gap: 10,
//   },
// });

// export default Header;
