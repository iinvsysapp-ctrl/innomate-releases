import React, { useState } from "react";
import { width, PADDING, MARGIN, FONT_FAMILY_SEMIBOLD } from "../../config/theme";
import { View, Text, StyleSheet, Pressable } from "react-native";
import Icon from "react-native-vector-icons/AntDesign";
import Globalstrings from "../../Application_Configuration_Modules/Localisation/Localisation";
import { elementProps } from "@packages/shared";

const TouchableMultiChoice = (props) => {
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedValue, setSelectedValue] = useState(Globalstrings.noValueSelected);
  const [selectedButton, setSelectedButton] = useState();
  const [state, setState] = useState(props.value);
  const [toggle, setToggle] = useState(false);

  const clickButton = (value, index) => {
    let temp_state = [...state];

    temp_state[index].toggle = value;

    setState(temp_state);
  };

  const redireactFun = () => {
    // let pageValue = props.value;
    let pageData = {
      title: props.title,
      value: props.value,
      description: props.description,
      viewId: props.viewId,
      elementId: props.elementId,
      onChangeFunction: onChangeFunc,
    };
    props.navigation.push("MultiChoice", pageData);
  };

  const onChangeFunc = (data, viewId, elementId) => {
    props.dataUpdate(data, viewId, elementId);
  };

  return (
    <>
      {/* overall view */}
      <View style={{ flexDirection: "column" }}>
        {/* View for pressable and dropdown icon */}
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          {/* Pressable view */}
          <Pressable
          	{...elementProps("TouchableMultiChoice_Button1")}
            style={{
              width: width,
              paddingVertical: 10,
              paddingRight: 20,
              flexDirection: "row",
              justifyContent: "space-between",
              // borderRadius: 25,
              // backgroundColor: "olive",
            }}
            onPress={() => redireactFun()}
            android_ripple={{ color: "#101010", borderless: false }}
          >
            <View activeOpacity={0.5}>
              <Text
                style={{
                  fontFamily: FONT_FAMILY_SEMIBOLD,
                  fontSize: 15,
                  color: "white",
                  marginLeft: 15,
                  marginVertical: 5,
                }}
              >
                {props.title}
              </Text>
              <Text
                style={{
                  fontFamily: FONT_FAMILY_SEMIBOLD,
                  fontSize: 13,
                  color: "#9A9A9B",
                  marginHorizontal: 15,
                  paddingBottom: 5,
                  bottom: 6,
                }}
              >
                {selectedValue}
              </Text>
            </View>
            {/* Icon view */}
            <Pressable
            	{...elementProps("TouchableMultiChoice_Button2")}
              style={{
                flexDirection: "row",
                justifyContent: "flex-end",
                borderRadius: 100,
                // backgroundColor: "red",
              }}
            >
              <Icon
                name="right"
                size={15}
                style={{ padding: 15, zIndex: 0, top: 0 }}
                color={PRIMARY}
              />
            </Pressable>
          </Pressable>
        </View>
      </View>

      {/* <View
        style={{
          borderBottomWidth: 1,
          borderBottomColor: "rgba(255,255,255,0.2)",
          width: width - PADDING * 2.5 - MARGIN * 2.5,
          alignSelf: "center",
        }}
      ></View> */}
      {/* </View> */}
    </>
  );
};

const styles = StyleSheet.create({
  profile: {
    width: width,
    right: 0,
    padding: PADDING,
    paddingTop: 0,
    paddingBottom: 0,
    margin: MARGIN,
    borderRadius: 25,

    fontWeight: "bold",
    flexDirection: "column",
    justifyContent: "flex-start",
  },
  itemText: {
    color: "white",
    textAlign: "left",
    fontSize: 15,
  },
  DropdownButton: {
    fontWeight: "bold",
    flexDirection: "column",
    justifyContent: "center",
  },
  child: {
    flexDirection: "row-reverse",
    alignItems: "flex-end",
    flex: 1,
  },
});

export default TouchableMultiChoice;
