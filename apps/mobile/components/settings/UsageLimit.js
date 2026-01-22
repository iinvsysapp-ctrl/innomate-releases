import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Keyboard,
  SafeAreaView,
  Switch,
  ScrollView,
  BackHandler,
} from "react-native";
import BackIcon from "../../Application_Configuration_Modules/screenComponents/BackIcon";
import { AuthContext } from "../../Store/context";
import { toastShow } from "../../Application_Configuration_Modules/screenComponents/All_toast";
import { Formik } from "formik";
import * as Yup from "yup";
import { settingsRedirectPageData } from "../settingsDataHandle";
import withPreventDoubleClick from "../../Application_Configuration_Modules/commonScreen/withPreventDoubleClick";
import AntDesign from "react-native-vector-icons/AntDesign";
import LinearGradient from "react-native-linear-gradient";
import ToggleSwitch from "toggle-switch-react-native";
import {
  ASHCOLOR,
  BUTTON_BACKGROUND_COLOR,
  BUTTON_TEXT_COLOR,
  COLOR_1,
  COLOR_2,
  PRIMARY,
  SECONDARY,
  SECONDARY_COLOR,
  text_color,
} from "../../config/theme";
import { saveConsole } from "../../Application_Configuration_Modules/applicationLog/console";
import LocalStrings from "../../config/localization";
import Globalstrings from "../../Application_Configuration_Modules/Localisation/Localisation";
import { elementProps } from "../../helper/elementid";
import { useSelector } from "react-redux";
import { PRODUCT_TYPE } from "../../constants";
import DialogService from "../../Application_Configuration_Modules/Component_Layer/DialogBox/popUpClass";
import { getAsyncStorage } from "../../Application_Configuration_Modules/commonFunctions/common_appStateHandler";
import { isAnyScheduleEnabled } from "../../Application_Configuration_Modules/Scheduler_Module/Schedule_Operation";
import { FONT_FAMILY_BOLD } from "../../Application_Configuration_Modules/common_constants";

const PressableEx = withPreventDoubleClick(TouchableOpacity);
const UsageLimit = ({ navigation, route }) => {
  const { updateFunc } = route?.params;
  const deviceIndex = route?.params?.currentDeviceIndex;
  const pageDataKey = route?.params?.pageDataKey;
  const pageTitle = settingsRedirectPageData[pageDataKey]?.pageHeading;
  const pageDiscription = settingsRedirectPageData[pageDataKey]?.description;
  const unit = settingsRedirectPageData[pageDataKey]?.unit;
  const toggleTittle = settingsRedirectPageData[pageDataKey]?.AutoPowerON;
  const maxInputRange = settingsRedirectPageData[pageDataKey]?.maxDuration;
  const minInputRange = settingsRedirectPageData[pageDataKey]?.minDuration;
  const { loginState } = React.useContext(AuthContext);
  const { associative_devices } = loginState;
  const [allDevices, setAllDevices] = useState(associative_devices);
  const [currentValue, setCurrentValue] = useState(route?.params?.currentValue);

  const [currentValue1, setCurrentValue1] = useState(route?.params?.currentValue1);

  // const [currentValueOFF, setCurrentValueOFF] = useState(
  //   route?.params?.currentValueOFF
  // );
  const [toggleState, setToggleState] = useState(route?.params?.currentToggleState);
  var connectivity = useSelector(
    (state) =>
      state.Connection_type_status.connection_type[allDevices[deviceIndex]?.serial_no]
        ?.connection || false
  );
  const [updatedValue, setUpdatedValue] = useState(route?.params?.currentValue);
  const [updatedValue1, setUpdatedValue1] = useState(route?.params?.currentValue1);
  const [onMinutes, setOnMinutes] = useState(updatedValue % 60);
  const [onHours, setOnHours] = useState(Math.trunc(updatedValue / 60));
  const [IncrementId, setIncrementId] = useState(0);
  const [IncrementIdMin, setIncrementIdMin] = useState(0);
  const [DecrementId, setDecrementId] = useState(0);
  const [DecrementIdMin, setDecrementIdMin] = useState(0);
  var minValue = settingsRedirectPageData[pageDataKey]?.min;
  var maxValue = settingsRedirectPageData[pageDataKey]?.max;
  var minValueOFF = settingsRedirectPageData[pageDataKey]?.OFFmin;
  var maxValueOFF = settingsRedirectPageData[pageDataKey]?.OFFmax;
  const [infinityOn, setInfinityOn] = useState(
    pageDataKey == "heatingDurationOn" && route?.params?.currentValue1
  );

  // const Usage_limit_validationSchema = Yup.object().shape({
  //   InputValue: Yup.number()
  //     .required(Globalstrings.PleaseEnterValue)
  //     .test('is-decimal', Globalstrings.CannotEnterDecimalValue, updatedValue =>
  //       (updatedValue + '').match(/^\d*\.{0}\d*$/),
  //     )
  //     .lessThan(61, Globalstrings.EnterValueLessThen)
  //     .moreThan(0, Globalstrings.EnterValueMoreThan)
  //     .typeError(Globalstrings.ValueMustBeNumber),
  // });
  // const Usage_limit_validationSchema = Yup.object().shape({
  //   InputValue: Yup.number()
  //     .required(Globalstrings.PleaseEnterValue)
  //     .test("is-decimal", Globalstrings.CannotEnterDecimalValue, (updatedValue) =>
  //       (updatedValue + "").match(/^\d*\.{0}\d*$/)
  //     )
  //     .transform((_, value) => {
  //       if (value.includes(".")) {
  //         return null;
  //       }
  //       return +value.replace(/,/, ".");
  //     })
  //     .positive()
  //     .max(maxValue, Globalstrings.formatString(Globalstrings.EnterValueLessThen, maxValue))
  //     .min(minValue, Globalstrings.formatString(Globalstrings.EnterValueMoreThan, minValue))
  //     .typeError(Globalstrings.ValueMustBeNumber),

  //   InputValue1: Yup.number()
  //     .required(Globalstrings.PleaseEnterValue)
  //     .test("is-decimal", Globalstrings.CannotEnterDecimalValue, (updatedValue) =>
  //       (updatedValue + "").match(/^\d*\.{0}\d*$/)
  //     )
  //     .transform((_, value) => {
  //       if (value.includes(".")) {
  //         return null;
  //       }
  //       return +value.replace(/,/, ".");
  //     })
  //     .positive()
  //     .max(
  //       maxValue,
  //       Globalstrings.formatString(Globalstrings.EnterValueLessThen, maxValueOFF)
  //     )
  //     .min(
  //       minValue,
  //       Globalstrings.formatString(Globalstrings.EnterValueMoreThan, minValueOFF)
  //     )
  //     .typeError(Globalstrings.ValueMustBeNumber),
  // });

  const Single_input_validationSchema = Yup.object().shape({
    InputValue: Yup.number()
      .required(Globalstrings.PleaseEnterValue)
      .test("is-decimal", Globalstrings.cannotEnterDecimalValue, (updatedValue) =>
        (updatedValue + "").match(/^\d*\.{0}\d*$/)
      )
      // .transform((_, value) => {
      //   if (value.includes('.'))
      //   {
      //     return null;
      //   }
      //   return +value.replace(/,/, '.');
      // })
      .positive()
      .max(maxValue, Globalstrings.formatString(Globalstrings.EnterValueLessThen, maxValue))
      .min(minValue, Globalstrings.formatString(Globalstrings.EnterValueMoreThan, minValue))
      .typeError(Globalstrings.ValueMustBeNumber),
  });

  const enableLowHighText =
    pageDataKey == "highVoltageConfig"
      ? elementProps("highVoltageToggleText")
      : elementProps("lowVoltageTextToggle");

  const TextThresholdBoxConfigId =
    pageDataKey == "highVoltageConfig"
      ? elementProps("highthresholdInput")
      : elementProps("lowInputthreshold");

  const Double_input_validationSchema = Yup.object().shape({
    InputValue: Yup.number()
      .required(Globalstrings.PleaseEnterValue)
      .test("is-decimal", Globalstrings.cannotEnterDecimalValue, (updatedValue) =>
        (updatedValue + "").match(/^\d*\.{0}\d*$/)
      )
      // .transform((_, value) => {
      //   if (value.includes("."))
      //   {
      //     return null;
      //   }
      //   return +value.replace(/,/, ".");
      // })
      .positive()
      .max(maxValue, Globalstrings.formatString(Globalstrings.EnterValueLessThen, maxValue))
      .min(minValue, Globalstrings.formatString(Globalstrings.EnterValueMoreThan, minValue))
      .typeError(Globalstrings.ValueMustBeNumber),

    InputValue1: Yup.number()
      .required(Globalstrings.PleaseEnterValue)
      .test("is-decimal", Globalstrings.cannotEnterDecimalValue, (updatedValue) =>
        (updatedValue + "").match(/^\d*\.{0}\d*$/)
      )
      // .transform((_, value) => {
      //   if (value.includes("."))
      //   {
      //     return null;
      //   }
      //   return +value.replace(/,/, ".");
      // })
      .positive()
      .test(
        "is-range",
        Globalstrings.autoINOFFTemperatureInputValidation,
        function (updatedValue) {
          const inputValue = this.resolve(Yup.ref("InputValue"));
          const diff = Math.abs(inputValue - updatedValue);
          return diff >= 3;
        }
      )
      .max(
        maxValueOFF,
        Globalstrings.formatString(Globalstrings.EnterValueLessThen, maxValueOFF)
      )
      .min(
        minValueOFF,
        Globalstrings.formatString(Globalstrings.EnterValueMoreThan, minValueOFF)
      )
      .typeError(Globalstrings.ValueMustBeNumber),
  });

  const backAction = () => {
    if (route.params?.pop_esm) {
      navigation.navigate("Home");
    } else {
      navigation.pop();
    }
    return true;
  };

  useEffect(() => {
    const backHandler = BackHandler.addEventListener("hardwareBackPress", backAction);
    return () => {
      backHandler.remove();
    };
  }, []);

  const increment_min_on = (isSinglePress) => {
    if (isSinglePress) {
      let temp = onMinutes + 1;
      if (temp <= 59) {
        setOnMinutes(temp);
      }
    } else {
      let incrementInterval_Id = setInterval(() => {
        setOnMinutes((temp) => (temp < 59 ? temp + 1 : temp));
        setIncrementIdMin(incrementInterval_Id);
      }, 120);
    }
  };

  const clearInDecMin_Interval = () => {
    setIncrementIdMin((prev) => {
      clearInterval(prev);
    });
    setDecrementIdMin((prev1) => {
      clearInterval(prev1);
    });
  };

  const decrement_min_on = (isSinglePress) => {
    if (isSinglePress) {
      let temp = onMinutes - 1;
      if (temp >= 0) {
        setOnMinutes(temp);
      }
    } else {
      let incrementInterval_Id = setInterval(() => {
        setOnMinutes((temp) => (temp > 0 ? temp - 1 : temp));
        setDecrementIdMin(incrementInterval_Id);
      }, 120);
    }
  };

  const increment_hours_on = (isSinglePress) => {
    if (isSinglePress) {
      let temp = onHours + 1;
      if (temp <= 23) {
        setOnHours(temp);
      }
    } else {
      let incrementInterval_Id = setInterval(() => {
        setOnHours((temp) => (temp < 23 ? temp + 1 : temp));
        setIncrementId(incrementInterval_Id);
      }, 120);
    }
  };

  const clearInDec_Interval = () => {
    setIncrementId((prev) => {
      clearInterval(prev);
    });
    setDecrementId((prev1) => {
      clearInterval(prev1);
    });
  };

  const decrement_hours_on = (isSinglePress) => {
    if (isSinglePress) {
      let temp = onHours - 1;
      if (temp >= 0) {
        setOnHours(temp);
      }
    } else {
      let DecrementInterval_Id = setInterval(() => {
        setOnHours((temp) => (temp > 0 ? temp - 1 : temp));
        setDecrementId(DecrementInterval_Id);
      }, 120);
    }
  };

  const updateUsageData_duration = () => {
    Keyboard.dismiss();
    let duration = onHours * 60 + onMinutes;

    if (["true", true].includes(allDevices[deviceIndex].is_admin)) {
      if (connectivity == true) {
        if (duration) {
          // if(getAuthStatus(allDevices[deviceIndex].device_Id)){
          // saveConsole("Usage set data ==>.............", duration);
          setUpdatedValue(duration);

          // var updatedValue = duration;
          var data = {
            Key: pageDataKey,
            updatedValue: {
              duration_Value: duration,
              infinity_Toggle_Value: infinityOn,
            },
          };
          updateFunc(data);
          navigation.pop();
          // }else{
          //   toastShow("Verification not done, Please try again later")
          // }
        } else {
          if (infinityOn) {
            navigation.pop();
            toastShow(Globalstrings.HearingDurationDataUpdatedLocally);
          }

          // saveConsole("Usage limit duration", duration);
        }
      } else {
        // navigation.pop();

        toastShow(Globalstrings.ConnectWithDeviceAndUpdateDataAgain);
      }
    } else {
      navigation.pop();
      toastShow(Globalstrings.AdminUerOnlyCanChangeDeviceConfigurations);
    }
  };

  /**
   * @description condition check for Enabling Auto ON/OFF feature
   * @param {*} inputData
   * @returns
   */
  const condition_Handler = async (inputData, navigation) => {
    if (pageDataKey != "AutoONtemperature") return true;
    const isEnabled_Schedule = await isAnyScheduleEnabled(allDevices[deviceIndex]?.serial_no);
    if (inputData?.toggleValue == true && isEnabled_Schedule) {
      DialogService.show({
        model: 3,
        title: Globalstrings.autoONOFFConfigurationdailed,
        desc: Globalstrings.disableSchedule_to_Temp,
        but2Text: Globalstrings.ok,
        but2Func: async () => {
          //  navigation.pop();
        },
      });

      //  if (route.params?.pop_esm && connectivity) {
      //   navigation.navigate("Home");
      //  } else {
      //   if (connectivity) {
      //    navigation.pop();
      //   }
      //  }
      return false;
    } else if (
      pageDataKey == "AutoONtemperature" &&
      inputData?.toggleValue == true &&
      allDevices[deviceIndex].energy_config_mode &&
      PRODUCT_TYPE == "6"
    ) {
      DialogService.show({
        model: 3,
        title: Globalstrings.autoonoff,
        desc: Globalstrings.disableESM_to_Temp,
        but2Text: Globalstrings.ok,
        but2Func: async () => {
          if (route.params?.pop_esm) {
            navigation.navigate("Home");
          } else {
            if (connectivity) {
              navigation.pop();
            }
          }
        },
      });
      //  if (route.params?.pop_esm) {
      //   navigation.navigate("Home");
      //  } else {
      //   if (connectivity) {
      //    navigation.pop();
      //   }
      //  }
      return false;
    } else {
      return true;
    }
  };

  const updateUsageData = async (inputData) => {
    // saveConsole(
    //   "file: UsageLimit.js:141 , updateUsageData , inputData:",
    //   inputData
    // );
    Keyboard.dismiss();

    if (["true", true].includes(allDevices[deviceIndex].is_admin)) {
      if (connectivity == true) {
        let willProceed = await condition_Handler(inputData, navigation);
        if (!willProceed) return;
        var updatedValue = inputData;
        var data = {
          Key: pageDataKey,
          updatedValue: updatedValue,
        };
        setCurrentValue(inputData?.InputValue);
        setCurrentValue1(inputData?.InputValue1);

        updateFunc(data);
      } else {
        toastShow(Globalstrings.ConnectWithDeviceAndUpdateDataAgain);
      }
    } else {
      toastShow(Globalstrings.AdminUerOnlyCanChangeDeviceConfigurations);
    }
    if (route.params?.pop_esm) {
      navigation.navigate("Home");
    } else {
      if (connectivity) {
        navigation.pop();
      }
    }
  };

  return (
    <SafeAreaView style={styles.pageContainer}>
      <BackIcon
        title={Globalstrings[pageTitle]}
        onPress={() => {
          if (route.params?.pop_esm) {
            navigation.navigate("Home");
          } else {
            navigation.pop();
          }
        }}
      />
      <ScrollView>
        <View style={styles.profile}>
          <Text style={styles.discriptionTextStyle}>{Globalstrings[pageDiscription]}</Text>
          <Formik
            // initialValues={{
            //  InputValue: currentValue?.toString(),
            //  InputValue1: currentValue1 ? currentValue1?.toString() : currentValue?.toString(),
            //  toggleValue: toggleState,
            // }}

            initialValues={{
              InputValue: currentValue ? String(currentValue) : "",
              InputValue1: currentValue1
                ? String(currentValue1)
                : currentValue
                ? String(currentValue)
                : "",
              toggleValue: toggleState,
            }}
            // initialValues={{
            //  InputValue: currentValue != null ? String(currentValue) : "",
            //  InputValue1:
            //   currentValue1 != null
            //    ? String(currentValue1)
            //    : currentValue != null
            //    ? String(currentValue)
            //    : "",
            //  toggleValue: toggleState,
            // }}
            // enableReinitialize={false}
            validationSchema={
              pageDataKey == "AutoONtemperature"
                ? Double_input_validationSchema
                : Single_input_validationSchema
            }
            onSubmit={updateUsageData}
          >
            {({ handleChange, handleSubmit, setFieldValue, touched, errors }) => (
              <>
                {pageDataKey == "highVoltageConfig" || pageDataKey == "lowVoltageConfig" ? (
                  <>
                    <View style={{ flexDirection: "row" }}>
                      <View
                        style={{
                          paddingVertical: 10,
                          // paddingHorizontal: 20,
                          width: "80%",
                        }}
                      >
                        <Text
                          //  {...enableLowHighText}
                          {...elementProps("lowVoltageConfig_Text_Enable")}
                          style={{
                            fontFamily: "ApercuPro-Regular",
                            fontSize: 15,
                            color: "#fff",
                          }}
                        >
                          {pageDataKey == "highVoltageConfig"
                            ? Globalstrings.highVoltageConfig_Text
                            : Globalstrings.lowVoltageConfig_Text}
                        </Text>
                      </View>
                      <View
                        style={{
                          borderColor: "rgba(255,255,255,0.25)",
                          justifyContent: "center",
                          alignContent: "flex-end",
                          left: 20,
                        }}
                      >
                        <ToggleSwitch
                          onColor={PRIMARY}
                          offColor="#000"
                          size="medium"
                          circleColor="#282828"
                          thumbOnStyle={{ backgroundColor: "#000" }}
                          thumbOffStyle={{ backgroundColor: PRIMARY }}
                          isOn={toggleState}
                          onToggle={(e) => {
                            setFieldValue("toggleValue", e);
                            setToggleState(e);
                            setFieldValue("InputValue", currentValue);
                          }}
                          {...elementProps("AutoPowerON/OFF_Switch")}
                        />
                      </View>
                    </View>
                    {toggleState && (
                      <View style={{ paddingTop: 20 }}>
                        <Text
                          style={{
                            fontFamily: "ApercuPro-Medium",
                            fontSize: 15,
                            color: "white",
                            textAlign: "left",
                            marginBottom: 15,
                          }}
                        >
                          {pageDataKey == "highVoltageConfig"
                            ? Globalstrings.highVoltageConfig_value
                            : Globalstrings.lowVoltageConfig_value}
                        </Text>
                        <TextInput
                          {...TextThresholdBoxConfigId}
                          style={styles.textInputStyle}
                          maxLength={3}
                          //  placeholder={
                          //   currentValue.toString()
                          //    ? currentValue.toString()
                          //    : Globalstrings.formatString(Globalstrings.enterNumber60, minValue, maxValue)
                          //  }
                          placeholder={
                            pageDataKey == "highVoltageConfig"
                              ? Globalstrings.highVoltageConfig_placeholder
                              : Globalstrings.lowVoltageConfig_placeholder
                          }
                          //  defaultValue={currentValue.toString()}
                          //  defaultValue={String(currentValue)}
                          defaultValue={currentValue != null ? String(currentValue) : ""}
                          // defaultValue={"26"}
                          placeholderTextColor="#8e8e8e"
                          onChangeText={handleChange("InputValue")}
                          editable={true}
                          keyboardType="numeric"
                        />
                        <Text style={styles.formErrorText}>
                          {touched.InputValue && errors.InputValue}
                        </Text>
                        <Text style={styles.discriptionTextStyle}>
                          {Globalstrings[maxInputRange]}
                        </Text>
                        {/* <Text style={styles.PriviousDataText}>
                        {Globalstrings.previouslyUpdatedData} {currentValue}{' '}
                        {Globalstrings[unit]}
                      </Text> */}
                      </View>
                    )}
                    <View>
                      <PressableEx
                        {...elementProps("DeviceON/OFF_Ok_Button")}
                        android_ripple={{ color: "#101010", borderless: false }}
                        style={styles.buttonStyle}
                        onPress={handleSubmit}
                      >
                        <Text
                          {...elementProps("DeviceON/OFF_Ok_ButtonText")}
                          style={styles.buttonTextStyle}
                        >
                          {Globalstrings.ok}
                        </Text>
                      </PressableEx>
                    </View>
                  </>
                ) : (
                  <>
                    {pageDataKey == "AutoONtemperature" ||
                    pageDataKey == "AutoOffTemperature" ? (
                      <>
                        <View style={{ flexDirection: "row" }}>
                          <View
                            style={{
                              paddingVertical: 10,
                              // paddingHorizontal: 20,
                              width: "80%",
                            }}
                          >
                            <Text
                              {...elementProps("AutoPowerON/OFF_Enable")}
                              style={{
                                fontFamily: "ApercuPro-Regular",
                                fontSize: 15,
                                color: "#fff",
                              }}
                            >
                              {Globalstrings.autoPowerOnOff}
                            </Text>
                          </View>
                          <View
                            style={{
                              borderColor: "rgba(255,255,255,0.25)",
                              justifyContent: "center",
                              alignContent: "flex-end",
                              left: 20,
                            }}
                          >
                            <ToggleSwitch
                              onColor={PRIMARY}
                              offColor="#000"
                              size="medium"
                              circleColor="#282828"
                              thumbOnStyle={{ backgroundColor: "#000" }}
                              thumbOffStyle={{ backgroundColor: PRIMARY }}
                              isOn={toggleState}
                              onToggle={(e) => {
                                setFieldValue("toggleValue", e);
                                setToggleState(e);
                                setFieldValue("InputValue", currentValue);
                              }}
                              {...elementProps("AutoPowerON/OFF_Switch")}
                            />
                          </View>
                        </View>
                        {toggleState && (
                          <View style={{ paddingTop: 20 }}>
                            <Text
                              style={{
                                fontFamily: "ApercuPro-Medium",
                                fontSize: 15,
                                color: "white",
                                textAlign: "left",
                                marginBottom: 15,
                              }}
                            >
                              {Globalstrings.autoON}
                            </Text>
                            <TextInput
                              style={styles.textInputStyle}
                              maxLength={2}
                              //  placeholder={
                              //   currentValue.toString()
                              //    ? currentValue.toString()
                              //    : Globalstrings.formatString(Globalstrings.enterNumber60, minValue, maxValue)
                              //  }
                              placeholder={Globalstrings.autoONplaceholder}
                              //  defaultValue={currentValue.toString()}
                              //  defaultValue={String(currentValue)}
                              defaultValue={currentValue != null ? String(currentValue) : ""}
                              // defaultValue={"26"}
                              placeholderTextColor="#8e8e8e"
                              onChangeText={handleChange("InputValue")}
                              editable={true}
                              keyboardType="numeric"
                            />

                            {/* <TextInput
               style={styles.textInputStyle}
               maxLength={2}
               placeholder={Globalstrings.autoONplaceholder}
               defaultValue={currentValue.toString()}
               placeholderTextColor="#8e8e8e"
               onChangeText={(text) => {
                const cleanedText = text.replace(/[^0-9]/g, "");
                handleChange("InputValue")(cleanedText);
               }}
               editable={true}
               keyboardType="numeric"
              /> */}

                            <Text style={styles.formErrorText}>
                              {touched.InputValue && errors.InputValue}
                            </Text>
                            <Text style={styles.discriptionTextStyle}>
                              {Globalstrings[maxInputRange]}
                            </Text>
                            {/* <Text style={styles.PriviousDataText}>
                        {Globalstrings.previouslyUpdatedData} {currentValue}{' '}
                        {Globalstrings[unit]}
                      </Text> */}

                            <Text
                              style={{
                                fontFamily: "ApercuPro-Medium",
                                fontSize: 15,
                                color: "white",
                                textAlign: "left",
                                marginBottom: 15,
                              }}
                            >
                              {Globalstrings.autoOFF}
                            </Text>
                            <TextInput
                              style={styles.textInputStyle}
                              maxLength={2}
                              placeholder={Globalstrings.autoOFFplaceholder}
                              //  defaultValue={String(currentValue1)}
                              defaultValue={currentValue1 != null ? String(currentValue1) : ""}
                              // defaultValue={"24"}
                              placeholderTextColor="#8e8e8e"
                              onChangeText={handleChange("InputValue1")}
                              editable={true}
                              keyboardType="numeric"
                            />

                            {/* <TextInput
               style={styles.textInputStyle}
               maxLength={2}
               placeholder={Globalstrings.autoOFFplaceholder}
               defaultValue={currentValue1.toString()}
               placeholderTextColor="#8e8e8e"
               onChangeText={(text) => {
                const cleanedText = text.replace(/[^0-9]/g, "");
                handleChange("InputValue")(cleanedText);
               }}
               editable={true}
               keyboardType="numeric"
              /> */}

                            <Text style={styles.formErrorText}>
                              {touched.InputValue1 && errors.InputValue1}
                            </Text>

                            <Text style={styles.discriptionTextStyle}>
                              {Globalstrings[minInputRange]}
                            </Text>
                          </View>
                        )}
                        <View>
                          <PressableEx
                            {...elementProps("DeviceON/OFF_Ok_Button")}
                            android_ripple={{ color: "#101010", borderless: false }}
                            style={styles.buttonStyle}
                            onPress={handleSubmit}
                          >
                            <Text
                              {...elementProps("DeviceON/OFF_Ok_ButtonText")}
                              style={styles.buttonTextStyle}
                            >
                              {Globalstrings.ok}
                            </Text>
                          </PressableEx>
                        </View>
                      </>
                    ) : (
                      <>
                        {pageDataKey == "heatingDurationOn" ||
                        pageDataKey == "heatingDurationOff" ? (
                          <>
                            <View style={{ flexDirection: "row" }}>
                              <View
                                style={{
                                  paddingVertical: 10,
                                  // paddingHorizontal: 20,
                                  width: "80%",
                                }}
                              >
                                <Text
                                  {...elementProps("DurationForOn_InfinitePowerOn")}
                                  style={{
                                    fontFamily: "ApercuPro-Regular",
                                    fontSize: 15,
                                    color: "#fff",
                                  }}
                                >
                                  {Globalstrings.InfinitePowerON}
                                </Text>
                              </View>
                              <View
                                style={{
                                  borderColor: "rgba(255,255,255,0.25)",
                                  justifyContent: "center",
                                  alignContent: "flex-end",
                                  left: 20,
                                }}
                              >
                                <ToggleSwitch
                                  {...elementProps("Toggle_of_Infinite")}
                                  onColor={PRIMARY}
                                  offColor="#000"
                                  size="medium"
                                  circleColor="#282828"
                                  thumbOnStyle={{ backgroundColor: "#000" }}
                                  thumbOffStyle={{ backgroundColor: PRIMARY }}
                                  isOn={infinityOn}
                                  onToggle={(e) => {
                                    setInfinityOn(e);
                                    // if (!e) {
                                    //   setOnMinutes(20 % 60)
                                    //   setOnHours(Math.trunc(20 / 60))
                                    // }

                                    // setFieldValue("toggleValue", e);
                                    // setToggleState(e);
                                    // setFieldValue("InputValue", currentValue);
                                  }}
                                />
                              </View>
                            </View>
                            {!infinityOn && (
                              <>
                                <View
                                  style={{
                                    flexDirection: "row",
                                  }}
                                >
                                  <Text
                                    style={{
                                      color: text_color,
                                      fontSize: 17,
                                      fontFamily: FONT_FAMILY_BOLD,
                                      width: 70,
                                      top: 10,
                                    }}
                                  >
                                    {Globalstrings.Hours}
                                  </Text>
                                  <View
                                    style={{
                                      flexDirection: "row",
                                      justifyContent: "center",
                                      alignItems: "center",
                                    }}
                                  >
                                    <TouchableOpacity
                                      onPress={() => decrement_hours_on(true)}
                                      onLongPress={() => decrement_hours_on(false)}
                                      onPressOut={() => clearInDec_Interval(false)}
                                    >
                                      <AntDesign
                                        {...elementProps("DurMinusBtn1")}
                                        name="minuscircle"
                                        size={25}
                                        color={onHours == 0 ? ASHCOLOR : SECONDARY}
                                        style={{ paddingRight: 10 }}
                                      />
                                    </TouchableOpacity>
                                    <TextInput
                                      style={styles.durationInputStyle}
                                      // defaultValue="30"
                                      placeholder="Enter a value"
                                      maxLength={2}
                                      placeholderTextColor={"gray"}
                                      value={String(onHours)}
                                      keyboardType="numeric"
                                      name="maxVolume"
                                      editable={false}
                                    />
                                    <TouchableOpacity
                                      onPress={() => increment_hours_on(true)}
                                      onLongPress={() => increment_hours_on(false)}
                                      onPressOut={() => clearInDec_Interval(true)}
                                    >
                                      <AntDesign
                                        {...elementProps("DurPlusBtn1")}
                                        name="pluscircle"
                                        size={25}
                                        color={onHours == 23 ? ASHCOLOR : SECONDARY}
                                        style={{ paddingLeft: 10 }}
                                      />
                                    </TouchableOpacity>
                                  </View>
                                </View>
                                <View
                                  style={{
                                    flexDirection: "row",
                                    paddingTop: 10,
                                  }}
                                >
                                  <Text
                                    style={{
                                      color: text_color,
                                      fontSize: 17,
                                      fontFamily: FONT_FAMILY_BOLD,
                                      width: 70,
                                      top: 10,
                                    }}
                                  >
                                    {Globalstrings.Minutes}
                                  </Text>
                                  <View
                                    style={{
                                      flexDirection: "row",
                                      justifyContent: "center",
                                      alignItems: "center",
                                    }}
                                  >
                                    <TouchableOpacity
                                      onPress={() => decrement_min_on(true)}
                                      onLongPress={() => decrement_min_on(false)}
                                      onPressOut={() => clearInDecMin_Interval(false)}
                                    >
                                      <AntDesign
                                        {...elementProps("DurMinusBtn2")}
                                        name="minuscircle"
                                        size={25}
                                        color={onMinutes == 0 ? ASHCOLOR : SECONDARY}
                                        style={{ paddingRight: 10 }}
                                      />
                                    </TouchableOpacity>
                                    <TextInput
                                      style={styles.durationInputStyle}
                                      // defaultValue="30"
                                      placeholder="Enter a value"
                                      maxLength={2}
                                      placeholderTextColor={"gray"}
                                      value={String(onMinutes)}
                                      keyboardType="numeric"
                                      name="maxVolume"
                                      editable={false}
                                    />
                                    <TouchableOpacity
                                      onPress={() => increment_min_on(true)}
                                      onLongPress={() => increment_min_on(false)}
                                      onPressOut={() => clearInDecMin_Interval(true)}
                                    >
                                      <AntDesign
                                        {...elementProps("DurPlusBtn2")}
                                        name="pluscircle"
                                        size={25}
                                        color={onMinutes == 59 ? ASHCOLOR : SECONDARY}
                                        style={{ paddingLeft: 10 }}
                                      />
                                    </TouchableOpacity>
                                  </View>
                                </View>
                                <View
                                  style={{
                                    justifyContent: "center",
                                    alignItems: "center",
                                    left: 23,
                                  }}
                                >
                                  <Text
                                    style={{
                                      color: "red",
                                      fontFamily: "ApercuPro-Medium",
                                      fontSize: 10,
                                      opacity: 1,
                                    }}
                                  >
                                    {onMinutes == 0 && onHours == 0
                                      ? Globalstrings.durationCannotBeZero
                                      : null}
                                  </Text>
                                </View>
                                <View style={{ flexDirection: "row" }}>
                                  <Text style={styles.discriptionTextStyle}>
                                    {Globalstrings[maxInputRange]}
                                  </Text>
                                </View>
                              </>
                            )}

                            <PressableEx
                              {...elementProps("DurationForON_Ok_Button")}
                              android_ripple={{
                                color: "#101010",
                                borderless: false,
                              }}
                              style={styles.buttonStyle}
                              onPress={updateUsageData_duration}
                            >
                              <Text
                                {...elementProps("DurationForON_Ok_ButtonText")}
                                style={styles.buttonTextStyle}
                              >
                                {Globalstrings.ok}
                              </Text>
                            </PressableEx>
                          </>
                        ) : (
                          <View>
                            <TextInput
                              style={styles.textInputStyle}
                              placeholder={
                                String(currentValue) != null
                                  ? String(currentValue)
                                  : Globalstrings.formatString(
                                      Globalstrings.enterNumber60,
                                      minValue,
                                      maxValue
                                    )
                              }
                              placeholderTextColor="#8e8e8e"
                              onChangeText={(val) => {
                                setFieldValue("InputValue", val),
                                  setFieldValue("InputValue1", val);
                              }}
                              // editable={true}
                              keyboardType="numeric"
                              maxLength={3}
                              //  defaultValue={String(currentValue)}
                              defaultValue={currentValue != null ? String(currentValue) : ""}
                            />
                            <Text style={styles.formErrorText}>
                              {touched.InputValue && errors.InputValue}
                            </Text>
                            {/* <Text style={styles.PriviousDataText}>
                        {Globalstrings.previouslyUpdatedData} {currentValue}{' '}
                        {Globalstrings[unit]}
                      </Text> */}
                            <Text style={styles.discriptionTextStyle}>
                              {Globalstrings[minInputRange]}
                            </Text>
                            <PressableEx
                              android_ripple={{
                                color: "#101010",
                                borderless: false,
                              }}
                              style={styles.buttonStyle}
                              onPress={handleSubmit}
                            >
                              <Text style={styles.buttonTextStyle}>{Globalstrings.ok}</Text>
                            </PressableEx>
                          </View>
                        )}
                      </>
                    )}
                  </>
                )}
              </>
            )}
          </Formik>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  pageContainer: {
    flex: 1,
    marginHorizontal: "2%",
  },
  profile: {
    borderRadius: 25,
    backgroundColor: "#202020",
    // justifyContent: "flex-start",
    padding: "5%",
  },
  textInputStyle: {
    color: "#fff",
    borderWidth: 1,
    borderColor: "rgba(255,255, 255, 0.3)",
    borderRadius: 10,
    fontFamily: "ApercuPro-Medium",
    fontSize: 15,
    paddingVertical: "4.5%",
    paddingHorizontal: 15,
    backgroundColor: "#202020",
  },
  formErrorText: {
    fontFamily: "ApercuPro-Medium",
    fontSize: 13,
    color: "#d64045",
    textAlign: "left",
  },
  PriviousDataText: {
    fontFamily: "ApercuPro-Medium",
    fontSize: 17,
    color: "#ffffff",
    textAlign: "center",
  },
  discriptionTextStyle: {
    fontFamily: "ApercuPro-Medium",
    fontSize: 15,
    color: "#fff",
    paddingBottom: "10%",
  },
  buttonViewStyle: {},
  buttonStyle: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
    backgroundColor: BUTTON_BACKGROUND_COLOR,
    height: 50,
    borderRadius: 35,
    marginTop: "1%",
    width: "50%",
  },
  buttonTextStyle: {
    fontFamily: "ApercuPro-Medium",
    fontSize: 15,
    color: "black",
  },
  durationInputStyle: {
    width: "45%",
    textAlign: "center",
    color: "#fff",
    borderWidth: 1,
    borderColor: "rgba(255,255, 255, 0.3)",
    borderRadius: 10,
    fontFamily: "ApercuPro-Medium",
    fontSize: 15,
    backgroundColor: SECONDARY_COLOR,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 10,
  },
  button: {
    height: 50,
    color: "#fff",
    borderRadius: 35,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 40,
    marginVertical: "3%",
    paddingVertical: 10,
  },
  PriviousDataText_dur: {
    fontFamily: "ApercuPro-Medium",
    fontSize: 17,
    color: "#ffffff",
    // textAlign: "left",
    // paddingLeft: "5%",
    paddingTop: "5%",
  },
});
export default UsageLimit;
