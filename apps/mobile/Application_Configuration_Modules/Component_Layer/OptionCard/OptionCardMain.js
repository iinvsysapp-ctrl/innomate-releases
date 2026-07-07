// import { View, TouchableOpacity, Animated, ScrollView, StyleSheet } from "react-native";
// import React, { useRef, useEffect } from "react";
// import { SECONDARY_COLOR } from "../../../config/theme";
// // import OptionCardButton from "../Component Layer/OptionCard/ReusableComponents/OptionCardButton";
// import { OPTIONS, OPTIONS_WITHOUT_DEVICE } from "../../../config/options";
// import { AuthContext } from "../../../Store/context";
// import withPreventDoubleClick from "../../commonScreen/withPreventDoubleClick";
// import OptionCardButton from "./ReusableComponents/OptionCardButton";
// import { elementProps } from "@packages/shared";
// const PressableEx = withPreventDoubleClick(TouchableOpacity);

// const OptionsCard = (props) => {
//  const { loginState } = React.useContext(AuthContext);
//  //  const { authorisation } = loginState.userToken;
//  // const translation = useRef(new Animated.Value(120)).current;
//  const translation = useRef(new Animated.Value(-120)).current;

//  useEffect(() => {
//   Animated.timing(translation, {
//    toValue: 0,
//    useNativeDriver: true,
//   }).start();
//  }, []);

//  const styles = StyleSheet.create({
//   //   container: {
//   //    height: "93%",
//   //    width: "33%",
//   //    marginRight: "5%",
//   //    marginTop: "10%",
//   //    paddingTop: "5%",
//   //    borderRadius: 25,
//   //    backgroundColor: SECONDARY_COLOR,
//   //    justifyContent: "flex-start",
//   //    transform: [{ translateX: translation }],
//   //   },

//   container: {
//    left: 20,
//    position: "absolute",
//    height: "85%",
//    width: "35%",
//    marginRight: "5%",
//    marginTop: "10%",
//    paddingTop: "5%",
//    borderRadius: 25,
//    alignItems: "center",
//    backgroundColor: SECONDARY_COLOR,
//    justifyContent: "flex-start",
//    transform: [{ translateX: translation }],
//    // backgroundColor: "red",
//   },

//   pressableView: {
//    width: "100%",
//    height: "9%",
//    margin: "4%",
//    borderTopLeftRadius: 10,
//    borderBottomLeftRadius: 10,
//    flexDirection: "row",
//   },

//   buttonView: {
//    flexDirection: "column",
//    justifyContent: "center",
//    alignItems: "stretch",
//    width: "100%",
//    alignItems: "center",
//   },

//   withoutDeviceContainer: {
//    width: "100%",
//    height: "10%",
//    margin: "1%",
//    flexDirection: "row",
//   },

//   guestView: {
//    width: "100%",
//    height: "10%",
//    margin: "3%",
//    flexDirection: "row",
//   },
//  });

//  return (
//   <Animated.View style={styles.container}>
//    {loginState.userToken != "" && props.type > 0
//     ? OPTIONS.map((item, i) => {
//        return (
//         <PressableEx
//          style={styles.pressableView}
//          key={item.id}
//          onPress={() => props.redirectOptions(item.url)}
//          activeOpacity={0.1}
//          android_ripple={{
//           color: "rgba(0,0,0,0.1)",
//           borderless: false,
//          }}
//         >
//          <View
//           {...elementProps("OptionCardMain_Container")} style={styles.buttonView}>
//           <OptionCardButton name={item.icon} title={item.title} />
//          </View>
//         </PressableEx>
//        );
//       })
//     : OPTIONS_WITHOUT_DEVICE.map((item, i) => {
//        return (
//         <PressableEx
//          style={styles.withoutDeviceContainer}
//          key={item.id}
//          onPress={() => props.redirectOptions(item.url)}
//         >
//          <OptionCardButton name={item.icon} title={item.title} />
//         </PressableEx>
//        );
//       })}
//   </Animated.View>
//  );
// };

// export default OptionsCard;
