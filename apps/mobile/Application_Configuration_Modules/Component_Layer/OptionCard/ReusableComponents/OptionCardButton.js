// import { StyleSheet, View, Text } from "react-native";
// import FontIcons from "react-native-vector-icons/FontAwesome5";
// import { PRIMARY, text_color } from "../../../../config/theme";
// import Globalstrings from "./../../../Localisation/Localisation";
// import { elementProps } from "@packages/shared";

// const OptionCardButton = (props) => {
//  return (
//   <View>
//    <FontIcons
//     {...elementProps(props.title + "Icon")}
//     name={props.name}
//     size={25}
//     style={styles.iconArrangementCenter}
//     color={PRIMARY}
//     {...elementProps(`menu_icon_${props.title}`)}
//    />
//    <Text style={styles.iconTextStyle} {...elementProps(`menu_text_${props.title}`)}>
//     {/* {props.title == "geyserInfo"
//         ? Globalstrings.getString(props.title)
//         : localStrings */}
//     {Globalstrings.getString(props.title)}
//    </Text>
//   </View>
//  );
// };

// const styles = StyleSheet.create({
//  iconTextStyle: {
//   fontFamily: "ApercuPro-Medium",
//   color: text_color,
//   textAlign: "center",
//   alignContent: "center",
//   paddingTop: "1%",
//  },
//  iconArrangementCenter: {
//   zIndex: 1,
//   paddingHorizontal: "38%",
//  },
// });
// export default OptionCardButton;
