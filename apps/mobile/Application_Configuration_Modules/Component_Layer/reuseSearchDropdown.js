import React from "react";
import { View, Text, StyleSheet } from "react-native";
import SelectDropdown from "react-native-select-dropdown";
import { PRIMARY, SECONDARY_COLOR, text_color, FONT_FAMILY_SEMIBOLD, FONT_FAMILY_REGULAR } from "../../config/theme";
import { elementProps } from "@packages/shared";

const SearchSelectDropdown = ({
 title,
 data,
 placeholder,
 defaultValue,
 onSelect,
 buttonTextAfterSelection,
 rowTextForSelection,
//  styles,
 dropdownIcon,
 dropdownStyle,
 errorMessage,
}) => {
 return (
  <View
          {...elementProps("reuseSearchDropdown_Container")} style={{ width: "100%" }}>
   {/* Title */}
   {title && <Text style={styles.fieldTitle}>{title}</Text>}

   {/* Dropdown */}
   <SelectDropdown
    renderDropdownIcon={dropdownIcon}
    defaultButtonText={placeholder}
    defaultValue={defaultValue}
    rowTextStyle={styles.dropdownTextStyle}
    dropdownIconPosition="right"
    buttonTextStyle={styles.ButtonTextStyle}
    search={true}
    buttonStyle={dropdownStyle}
    data={data}
    searchPlaceHolder="Search here"
    searchPlaceHolderColor="#7d857f"
    onSelect={onSelect}
    buttonTextAfterSelection={buttonTextAfterSelection}
    rowTextForSelection={rowTextForSelection}
   />

   {/* Error Message */}
   {errorMessage && <Text style={styles.formErrorText}>{errorMessage}</Text>}
  </View>
 );
};

const styles = StyleSheet.create({
 TextInput: {
  color: "#fff",
  borderWidth: 1,
  borderColor: "rgba(255,255, 255, 0.3)",
  borderRadius: 10,
  fontFamily: FONT_FAMILY_SEMIBOLD,
  fontSize: 15,
  paddingVertical: "4%",
  paddingHorizontal: 15,
  backgroundColor: SECONDARY_COLOR,
 },
 formErrorText: {
  fontFamily: FONT_FAMILY_SEMIBOLD,
  fontSize: 13,
  color: "#d64045",
  textAlign: "left",
  paddingLeft: "5%",
 },
 pickerStyle: {
  borderWidth: 1,
  borderColor: "rgba(255,255, 255, 0.3)",
  color: "#fff",
  borderRadius: 10,
  fontFamily: FONT_FAMILY_SEMIBOLD,
  fontSize: 15,
  paddingHorizontal: 10,
  backgroundColor: SECONDARY_COLOR,
 },
 PrimaryButtonText: {
  fontFamily: FONT_FAMILY_SEMIBOLD,
  fontSize: 15,
  color: text_color,
 },
 PrimaryButton: {
  backgroundColor: PRIMARY,
  height: 50,
  color: "#fff",
  marginHorizontal: 20,
  borderRadius: 35,
  alignItems: "center",
  justifyContent: "center",
  paddingHorizontal: 40,
  marginVertical: 20,
  paddingVertical: 10,
 },
 dropdownPickerText: {
  textAlign: "left",
  fontFamily: FONT_FAMILY_SEMIBOLD,
  fontSize: 15,
  fontWeight: "bold",
  flexDirection: "column",
  // justifyContent: "space-evenly",
  color: "black",
 },

 SecondaryButtonText: {
  fontFamily: FONT_FAMILY_SEMIBOLD,
  fontSize: 15,
  color: text_color,
 },
 SecondaryButton: {
  height: 50,
  color: PRIMARY,
  marginHorizontal: 20,
  borderRadius: 35,
  borderColor: PRIMARY,
  borderWidth: 1,
  alignItems: "center",
  justifyContent: "center",
  paddingHorizontal: 40,
  marginVertical: 20,
  paddingVertical: 10,
 },
 HorizontalButtonStyle: {
  paddingVertical: 10,
  flexDirection: "row",
  justifyContent: "space-around",
  color: "white",
 },

 dropdownTextStyle: {
  textAlign: "left",
  fontFamily: FONT_FAMILY_SEMIBOLD,
  fontSize: 15,
  fontWeight: "bold",
  flexDirection: "column",
  justifyContent: "space-evenly",
  color: "black",
 },
 ButtonTextStyle: {
  textAlign: "left",
  fontFamily: FONT_FAMILY_SEMIBOLD,
  fontSize: 15,
  // fontWeight: "bold",
  flexDirection: "column",
  justifyContent: "space-evenly",
  color: "#fff",
 },

 dropdownStyle: {
  width: "100%",
  borderRadius: 10,
  borderWidth: 1,
  borderColor: "rgba(255,255, 255, 0.3)",
  backgroundColor: SECONDARY_COLOR,
 },

 fieldTitle: {
  fontSize: 15,
  color: "#C0C0C0",
  paddingLeft: "2%",
  paddingBottom: "1%",
  fontFamily: FONT_FAMILY_REGULAR,
 },
});

export default SearchSelectDropdown;
