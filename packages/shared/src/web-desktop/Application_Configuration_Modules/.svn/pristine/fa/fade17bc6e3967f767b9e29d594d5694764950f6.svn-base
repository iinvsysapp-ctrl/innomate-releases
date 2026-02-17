import React from "react";
import { requireNativeComponent } from "react-native";

const SiriButton = requireNativeComponent("SiriButtonModule");
const AddToSiriButton = ({ onPress, ...props }) => {
 const handlePress = () => {
  // Call the onPress event handler
  if (onPress) {
   onPress();
  }
 };
 return <SiriButton {...props} onPress={handlePress} />;
};
export default AddToSiriButton;
