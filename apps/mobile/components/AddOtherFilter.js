import { StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import React from "react";
import { useSelector } from "react-redux";
import { FONT_FAMILY_BOLD } from "../Application_Configuration_Modules/common_constants";
import { elementProps } from "../helper/elementid";

const AddOtherFilter = ({ handleSave }) => {
  const THEME = useSelector((state) => state.App_Theme.app_theme);

  return (
    <View {...elementProps("AddSwitch_Container")} style={{ backgroundColor: THEME.background }}>
      <Text {...elementProps("AddSwitch_Title")} style={styles.title}>Add Switch</Text>
      <Text  {...elementProps("AddSwitch_Description1")} style={styles.desc}>
        Enter the name of the new switch you'd like to add. This will help you identify it
        easily later.
      </Text>
      <TextInput {...elementProps("AddSwitch_Input")} 
        style={[styles.input]}
        value={""}
        onChangeText={() => {}}
        onBlur={() => {}}
        placeholder={"Enter Switch Name"}
        placeholderTextColor="rgba(50, 50, 50, 1)"
      />
      <Text {...elementProps("AddSwitch_Description2")} style={styles.desc}>
        Note: Make sure the name is unique and clearly describes the device or area it
        controls.
      </Text>
      <TouchableOpacity {...elementProps("AddSwitch_Button")} style={styles.bottomButton} onPress={() => handleSave()}>
        <Text {...elementProps("AddSwitch_ButtonText")}  style={styles.buttonText}>Add Switch</Text>
      </TouchableOpacity>
    </View>
  );
};

export default AddOtherFilter;

const styles = StyleSheet.create({
  title: {
    color: "title",
    paddingVertical: 10,
    width: "100%",
    fontSize: 16,
    textAlign: "center",
    fontFamily: FONT_FAMILY_BOLD,
  },
  desc: {
    color: "rgba(121, 121, 121, 1)",
    fontSize: 12,
    fontWeight: "400",
    fontFamily: "Lato-Regular",
    paddingVertical: 10,
    textAlign: "center",
  },
  input: {
    width: "100%",
    height: 50,
    backgroundColor: "white",
    borderRadius: 10,
    paddingLeft: 10,
    marginVertical: 15,
  },

  bottomButton: {
    backgroundColor: "#C5A77D",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "bold",
    fontSize: 16,
  },
});
