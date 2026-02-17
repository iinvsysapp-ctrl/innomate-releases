import React from "react";
import { View, TextInput, Text, StyleSheet } from "react-native";
import { SECONDARY_COLOR } from "../../config/theme";

const InputComponent = ({
 label,
 placeholder,
 defaultValue,
 placeholderTextColor = "grey",
 onChangeText,
 editable = true,
 keyboardType = "default",
 autoCorrect = false,
 spellCheck = true,
 error,
 touched,
 elementProps,
//  styles,
}) => {
 return (
  <View style={{ paddingVertical: "2%" }}>
   {label && (
    <Text {...elementProps?.labelProps} style={styles.fieldTitle}>
     {label}
    </Text>
   )}
   <TextInput
    {...elementProps?.inputProps}
    style={styles.TextInput}
    placeholder={placeholder}
    placeholderTextColor={placeholderTextColor}
    defaultValue={defaultValue}
    onChangeText={onChangeText}
    editable={editable}
    keyboardType={keyboardType}
    autoCorrect={autoCorrect}
    spellCheck={spellCheck}
   />
   {error && touched && <Text style={styles.formErrorText}>{error}</Text>}
  </View>
 );
};

const styles = StyleSheet.create({
 TextInput: {
  color: "#fff",
  borderWidth: 1,
  borderColor: "rgba(255,255, 255, 0.3)",
  borderRadius: 10,
  fontFamily: "ApercuPro-Medium",
  fontSize: 15,
  height: 52,
  paddingVertical: "4%",
  paddingHorizontal: 15,
  backgroundColor: SECONDARY_COLOR,
 },
 formErrorText: {
  fontFamily: "ApercuPro-Medium",
  fontSize: 13,
  color: "#d64045",
  textAlign: "left",
  paddingLeft: "5%",
 },
 fieldTitle: {
  fontSize: 15,
  color: "#C0C0C0",
  paddingLeft: "2%",
  paddingBottom: "1%",
  fontFamily: "ApercuPro-Regular",
 },
});

export default InputComponent;
