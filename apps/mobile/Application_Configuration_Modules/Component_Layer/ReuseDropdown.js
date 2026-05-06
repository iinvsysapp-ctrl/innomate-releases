import React from "react";
import { View, Text } from "react-native";
import SelectDropdown from "react-native-select-dropdown";
import Globalstrings from "../Localisation/Localisation";
import { elementProps } from "@packages/shared";

const ReusableDropdown = ({
 data,
 defaultValue,
 onSelect,
 styles,
 dropdownIcon,
 placeholder,
 errorMessage,
}) => {
 return (
  <View
          {...elementProps("ReuseDropdown_Container")} style={{ width: "100%" }}>
   <Text style={styles?.fieldTitle}>{Globalstrings.roomSize}</Text>
   <View>
    <SelectDropdown
     renderDropdownIcon={dropdownIcon}
     defaultButtonText={placeholder}
     defaultValue={defaultValue}
     rowTextStyle={styles?.dropdownTextStyle}
     dropdownIconPosition="right"
     buttonTextStyle={styles.ButtonTextStyle}
     buttonStyle={styles.dropdownStyle}
     data={data}
     onSelect={onSelect}
    />
   </View>
   {/* <Text style={styles?.formErrorText}>{touched && error}</Text>  */}
   {errorMessage && <Text style={styles.formErrorText}>{errorMessage}</Text>}
  </View>
 );
};

export default ReusableDropdown;
