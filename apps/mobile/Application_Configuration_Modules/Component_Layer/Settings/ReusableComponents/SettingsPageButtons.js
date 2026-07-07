import { TouchableOpacity, View, Text, StyleSheet } from "react-native";
import withPreventDoubleClick from "../../../commonScreen/withPreventDoubleClick";
import { height, width, PADDING, MARGIN, PRIMARY_COLOR, PRIMARY, FONT_FAMILY_SEMIBOLD } from "../../../../config/theme";
import { elementProps } from "@packages/shared";
import Icon from "react-native-vector-icons/AntDesign";
import Entypo from "react-native-vector-icons/Entypo";
import Globalstrings from "./../../../Localisation/Localisation";

const PressableEx = withPreventDoubleClick(TouchableOpacity);

const Borderline = () => {
 const styles = StyleSheet.create({
  line: {
   backgroundColor: "#rgba(255,255,255,0.2)",
   height: 1,
  },
 });
 return <View style={styles.line}></View>;
};

export const DeviceFactoryResetButton = (props) => {
 return (
  <View style={styles.buttonGroupView}>
   <PressableEx
    style={styles.discriptionButtonViewStyle}
    onPress={props.onPress}
    android_ripple={{ color: "#101010", borderless: false }}
   >
    <Text {...elementProps(props.ElementProps1)} style={styles.discriptionButtonPrimaryText}>
     {/* {Globalstrings.resetDevice} */}
     {Globalstrings[props.Title]}
    </Text>
    <Text {...elementProps(props.ElementProps1)} style={styles.discriptionButtonSecondaryText}>
     {/* {Globalstrings.selectingResetDeviceWillFactoryResetDevice} */}
     {Globalstrings[props.Description]}
    </Text>
   </PressableEx>
  </View>
 );
};

export const DeviceConfigurationButtons = (props) => {
 return (
  <View>
   <View style={styles.buttonSecondaryView}>
    <PressableEx
     style={styles.buttonViewStyle}
     android_ripple={{ color: "#101010", borderless: false }}
     onPress={() => {
      navigation.push(props.PageName, {
       pageDataKey: props.PageDataKey,
       currentValue: props.CurrentValue,
       currentValue1: props.CurrentValue1,
       currentDeviceIndex: props.CurrentDeviceIndex,
       updateFunc: props.UpdateFunc,
       toggleValue: props.ToggleValue,
       currentToggleState: props.CurrentToggleState,
      });
     }}
    >
     <View activeOpacity={0.5} style={styles.overView}>
      <Text {...elementProps(props.ElementProps1)} style={styles.buttonTitleText}>
       {Globalstrings[props?.label]}
      </Text>
     </View>
     <View style={styles.iconViewStyle}>
      <Icon
       {...elementProps(props.ElementProps2)}
       name="right"
       size={15}
       style={{ padding: 15 }}
       color="#39FFE7"
      />
     </View>
    </PressableEx>
   </View>
   <Borderline />
  </View>
 );
};

export const dropdown = () => {
 return (
  <View>
   <Entypo name="chevron-small-down" size={18} color={PRIMARY} />
  </View>
 );
};

const styles = StyleSheet.create({
 buttonGroupView: {
  flexDirection: "column",
  borderRadius: 25,
  backgroundColor: "#202020",
  margin: 2,
  marginTop: 10,
 },
 buttonSecondaryView: {
  flexDirection: "row",
  justifyContent: "space-between",
 },
 buttonViewStyle: {
  width: width,
  paddingVertical: 10,
  paddingRight: 15,
  flexDirection: "row",
  justifyContent: "space-between",
 },
 buttonTitleText: {
  fontFamily: FONT_FAMILY_SEMIBOLD,
  fontSize: 15,
  color: "white",
  marginLeft: 15,
  marginVertical: 5,
 },
 iconViewStyle: {
  flexDirection: "row",
  justifyContent: "flex-end",
 },

 discriptionButtonViewStyle: {
  borderRadius: 25,
  width: width,
  paddingVertical: 15,
  margin: 0,
  color: "grey",
 },
 discriptionButtonPrimaryText: {
  fontFamily: FONT_FAMILY_SEMIBOLD,
  fontSize: 15,
  color: "white",
  marginLeft: 15,
  marginVertical: 5,
 },
 discriptionButtonSecondaryText: {
  fontFamily: FONT_FAMILY_SEMIBOLD,
  fontSize: 13,
  color: "#9A9A9B",
  marginLeft: 15,
  // marginVertical: 0,
  bottom: 7,
  width: width - PADDING * 4 - MARGIN * 4,
  marginTop: 10,
 },
 overView: {
  justifyContent: "center",
 },
});
