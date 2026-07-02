import React from "react";
import { useState, useEffect } from "react";
import {
  SafeAreaView,
  View,
  StyleSheet,
  TextInput,
  Text,
  TouchableOpacity,
  BackHandler,
} from "react-native";
import { COLORED_TEXT, COLOR_1, COLOR_2, MARGIN, PADDING, PRIMARY, text_color, width, FONT_FAMILY_SEMIBOLD } from "../config/theme";
import { Formik } from "formik";
import LinearGradient from "react-native-linear-gradient";
import SelectDropdown from "react-native-select-dropdown";
import Entypo from "react-native-vector-icons/Entypo";
import withPreventDoubleClick from "../Application_Configuration_Modules/commonScreen/withPreventDoubleClick";
import Globalstrings from "../Application_Configuration_Modules/Localisation/Localisation";
import * as Yup from "yup";
import { age_Range } from "../constants";
import { elementProps } from "@packages/shared";
import LocalizedStrings from "react-native-localization";
const PressableEx = withPreventDoubleClick(TouchableOpacity);

export const Age_component = (props) => {
  const backFunc = () => {
    props.dataCancel();
    return true;
  };
  useEffect(() => {
    const backHandler = BackHandler.addEventListener("hardwareBackPress", backFunc);
    return () => {
      backHandler.remove();
    };
  }, []);

  //Formik validation

  const DeviceEditValidation = Yup.object().shape({
    // age: Yup.string()
    //  .required(Globalstrings.Agerequired)
    //  //  .integer(Globalstrings.ageMustBeInteger)
    //  .matches(/^\d+$/, Globalstrings.ageMustBeInteger)
    //  .max(
    //   age_Range.max_age,
    //   Globalstrings.formatString(
    //    Globalstrings.ageRangevalue,
    //    age_Range.min_age,
    //    age_Range.max_age
    //   )
    //  )
    //  .min(
    //   age_Range.min_age,
    //   Globalstrings.formatString(
    //    Globalstrings.ageRangevalue,
    //    age_Range.min_age,
    //    age_Range.max_age
    //   )
    //  ),
    age: Yup.string()
      .required(Globalstrings.AgeisRequired)
      .matches(/^\d+$/, Globalstrings.ageMustBeInteger)
      .test(
        "is-valid-age",
        Globalstrings.formatString(
          Globalstrings.ageRangevalue,
          age_Range.min_age,
          age_Range.max_age
        ),
        (value) => {
          const age = parseInt(value, 10);
          return age >= age_Range.min_age && age <= age_Range.max_age;
        }
      ),
    gender: Yup.string().required(Globalstrings.GenderisRequired),
  });

  const dropdown = () => {
    return (
      <View>
        <Entypo name="chevron-small-down" size={18} color={PRIMARY} />
      </View>
    );
  };
  const Submitformik = (e) => {
    props.Onsubmit(e);
  };
  return (
    <SafeAreaView style={styles.accountscontainer}>
      <Formik
        initialValues={{
          age: props.age,
          gender: props.gender,
        }}
        enableReinitialize={false}
        validationSchema={DeviceEditValidation}
        onSubmit={Submitformik}
      >
        {({ handleChange, handleSubmit, setFieldValue, touched, values, errors }) => (
          <View style={styles.profile}>
            <View style={styles.userDetailsTextView}>
              <Text {...elementProps("EditAge_Age_Title")} style={styles.secondaryText}>
                {Globalstrings.age}
              </Text>
            </View>
            <View style={styles.spacer} />
            <TextInput
              {...elementProps("EditAge_EnterYourAge")}
              style={{
                borderWidth: 1,
                borderRadius: 10,
                fontFamily: FONT_FAMILY_SEMIBOLD,
                fontSize: 13,
                padding: "4%",
                color: "#fff",
                borderColor: "rgba(255,255, 255, 0.3)",
              }}
              defaultValue={props.age}
              onChangeText={handleChange("age")}
              keyboardType="numeric"
              placeholder={Globalstrings.enterage}
              placeholderTextColor={"grey"}
            />
            <Text style={styles.formErrorTextage}>{touched.gender && errors.age}</Text>
            <View style={styles.spacer} />
            <View style={styles.userSettingsButton}>
              <Text
                {...elementProps("EditAge_Select_Gender")}
                style={styles.userSettingsButtonText}
              >
                {Globalstrings.selectgender}
              </Text>
              <SelectDropdown
                renderDropdownIcon={dropdown}
                data={["Male", "Female", "Others"]}
                defaultButtonText={props.gender ? props.gender : Globalstrings.selectOption}
                rowTextStyle={styles.selectDropdownRowTextStyle}
                dropdownIconPosition="right"
                buttonTextStyle={styles.dropDownButtonTextStyle}
                buttonStyle={styles.selectDropdownButtonStyle}
                onSelect={(selectedItem, index) => {
                  setFieldValue("gender", selectedItem);
                }}
              />
            </View>
            <Text style={styles.formErrorTextgender}>{touched.gender && errors.gender}</Text>
            {/* <View style={styles.spacer} />
        <View style={styles.userSettingsButton}>
          <Text style={styles.userSettingsButtonText}>
            {Globalstrings.selectroomsize}
          </Text>
          <SelectDropdown
            renderDropdownIcon={dropdown}
            data={["Small", "Medium", "Large"]}
            defaultButtonText={roomSize}
            rowTextStyle={styles.selectDropdownRowTextStyle}
            dropdownIconPosition="right"
            buttonTextStyle={styles.dropDownButtonTextStyle}
            buttonStyle={styles.selectDropdownButtonStyle}
            onSelect={(selectedItem, index) => {
              setRoomSize(selectedItem);
            }}
          />
        </View> */}
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-around",
                marginTop: "2%",
                width: "100%",
              }}
            >
              <PressableEx
                style={styles.SecondaryButton}
                onPress={() => {
                  props.dataCancel();
                }}
                {...elementProps("EditAge_Cancel_Button")}
              >
                <Text
                  {...elementProps("EditAge_Cancel_ButtonText")}
                  style={styles.SecondaryButtonText}
                >
                  {Globalstrings.cancel}
                </Text>
              </PressableEx>
              <PressableEx {...elementProps("EditAge_Save_Button")} onPress={handleSubmit}>
                <LinearGradient colors={[COLOR_1, COLOR_2]} style={styles.PrimaryButton}>
                  <Text
                    {...elementProps("EditAge_Save_ButtonText")}
                    style={styles.PrimaryButtonText}
                  >
                    {Globalstrings.save}
                  </Text>
                </LinearGradient>
              </PressableEx>
            </View>
          </View>
        )}
      </Formik>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  accountscontainer: {
    flex: 1,
    marginHorizontal: 3,
  },
  spacer: {
    padding: 3,
  },
  profile: {
    padding: "5%",
    borderRadius: 25,
    backgroundColor: "#202020",
    marginTop: "2%",
    paddingBottom: "5%",
  },
  userDetailsMainView: {
    flexDirection: "row",
    justifyContent: "flex-start",
  },
  userDetailsIconView: {
    paddingRight: 10,
    alignSelf: "center",
  },
  userDetailsTextView: {
    flexDirection: "column",
    justifyContent: "flex-start",
  },
  userDetailsTextStyle: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  userDetailsAdminTextStyle: {
    color: COLORED_TEXT,
    fontFamily: FONT_FAMILY_SEMIBOLD,
    // paddingHorizontal:"3%",
  },
  primaryText: {
    fontFamily: FONT_FAMILY_SEMIBOLD,
    fontSize: 15,
    color: "white",
  },
  secondaryText: {
    fontFamily: FONT_FAMILY_SEMIBOLD,
    fontSize: 14,
    color: "#fff",
    // opacity: 0.7,
  },
  dropDownButtonTextStyle: {
    textAlign: "left",
    fontFamily: FONT_FAMILY_SEMIBOLD,
    fontSize: 14,
    color: "#fff",
  },
  userSettingsText: {
    color: "teal",
    fontFamily: FONT_FAMILY_SEMIBOLD,
    textAlign: "left",
    fontSize: 15,
    left: 15,
    marginTop: 10,
  },
  userSettingsButton: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderRadius: 25,
    backgroundColor: "#202020",
  },
  userSettingsButtonText: {
    fontFamily: FONT_FAMILY_SEMIBOLD,
    fontSize: 14,
    color: "white",
    width: "40%",
  },
  selectDropdownRowTextStyle: {
    textAlign: "left",
    fontFamily: FONT_FAMILY_SEMIBOLD,
  },
  selectDropdownButtonStyle: {
    borderWidth: 1,
    borderRadius: 10,
    borderColor: "rgba(255,255, 255, 0.3)",
    backgroundColor: "#202020",
  },
  buttonGroupView: {
    flexDirection: "column",
    borderRadius: 25,
    backgroundColor: "#202020",
    margin: 2,
    marginTop: 10,
  },
  switchIconViewStyle: {
    flexDirection: "row-reverse",
    alignItems: "flex-end",
    flex: 1,
    left: 20,
    marginHorizontal: 30,
  },
  switchButtonStyle: {
    borderBottomWidth: 0,
    borderBottomColor: "rgba(255,255,255,0.2)",
    paddingVertical: 20,
    color: "grey",
    flexDirection: "row",
  },
  switchButtonTextStyle: {
    fontFamily: FONT_FAMILY_SEMIBOLD,
    fontSize: 15,
    color: "white",
    marginLeft: 15,
    marginVertical: 5,
    width: "70%",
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
    fontSize: 13,
    color: "white",
    marginLeft: 15,
    marginVertical: 5,
  },
  discriptionButtonSecondaryText: {
    fontFamily: FONT_FAMILY_SEMIBOLD,
    fontSize: 13,
    color: "#9A9A9B",
    marginLeft: 15,
    marginVertical: 0,
    bottom: 7,
    width: width - PADDING * 4 - MARGIN * 4,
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
  SecondaryButtonText: {
    fontFamily: FONT_FAMILY_SEMIBOLD,
    fontSize: 15,
    color: text_color,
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
  formErrorTextage: {
    fontFamily: FONT_FAMILY_SEMIBOLD,
    fontSize: 13,
    color: "#d64045",
    textAlign: "left",
    paddingLeft: "2%",
  },
  formErrorTextgender: {
    fontFamily: FONT_FAMILY_SEMIBOLD,
    fontSize: 13,
    color: "#d64045",
    textAlign: "right",
    paddingRight: "23%",
  },
});
