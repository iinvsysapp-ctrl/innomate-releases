import React from "react";
import { TouchableOpacity } from "react-native";
import WithPreventDoubleClick from "../Application_Configuration_Modules/StateManagement_Layer/WithPreventDoubleClick";
import Ionicons from "react-native-vector-icons/SimpleLineIcons";
import { elementProps } from "../helper/elementid";

const PressableEx = WithPreventDoubleClick(TouchableOpacity);

const CommonButton = (props) => {
 return (
  <PressableEx onPress={props.onPress}>
   <Ionicons
    {...elementProps(props.elementName)}
    name={props.name}
    size={props.size}
    color={props.color}
   />
  </PressableEx>
 );
};

export default CommonButton;
