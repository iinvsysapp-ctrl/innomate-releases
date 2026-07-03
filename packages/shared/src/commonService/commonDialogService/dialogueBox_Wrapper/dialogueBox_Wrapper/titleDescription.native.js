import { View, Text, StyleSheet } from "react-native";
import React from "react";
import { elementProps, FONT_FAMILY_SEMIBOLD, FONT_FAMILY_REGULAR } from "@packages/shared";

const TitleDescription = (props) => {
  return (
    <View
          {...elementProps("titleDescription_Container")} style={styles.groupStyle}>
      <Text style={styles.titleStyle}>{props.Title}</Text>
      <Text style={styles.descriptionStyle}>{props.Description}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  groupStyle: {
    width: "90%",
    marginVertical: "5%",
  },
  titleStyle: {
    color: "black",
    fontSize: 19,
    fontWeight: "600",
    fontFamily: FONT_FAMILY_SEMIBOLD,
    marginBottom: "3%",
  },
  descriptionStyle: {
    fontSize: 16,
    color: "#555555",
    fontFamily: FONT_FAMILY_REGULAR,
    marginBottom: "5%",
  },
});

export default TitleDescription;
