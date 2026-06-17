import { View, Text, StyleSheet } from "react-native";
import React from "react";
import TitleDescription from "../dialogueBox_Wrapper/titleDescription.native";
import SingleButton from "../dialogueBox_Wrapper/singleButton.native";

const DoubleButTitleDesc = (props) => {
 return (
  <>
   <TitleDescription Title={props.title} Description={props.desc} note={props.note} />

   <View style={styles.buttonGroup}>
    {props.but1Text !== "" && (
     <SingleButton text={props.but1Text} onClick={props.cancel_dismissModal} />
    )}
    <SingleButton text={props.but2Text} onClick={props.submit_dismissModal} />
    {props.but3Text !== "" && (
     <SingleButton text={props.but3Text} onClick={props.secondary_submit_dismissModal} />
    )}
   </View>
  </>
 );
};

const styles = StyleSheet.create({
 buttonGroup: {
  display: "flex",
  width: "100%",
  flexDirection: "row",
  justifyContent: "flex-end",
 },
});

export default DoubleButTitleDesc;
