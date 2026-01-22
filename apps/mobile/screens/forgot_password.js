import React, { useState } from "react";
import {
  SafeAreaView,
  Text,
  View,
  StyleSheet,
  Keyboard,
  TouchableWithoutFeedback,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { Formik } from "formik";
import * as Yup from "yup";
import { useResponsive } from "../config/responsiveConvert";
import { FONT_FAMILY_REGULAR, PRIMARY_COLOR } from "../config/theme";
import Globalstrings from "../Application_Configuration_Modules/Localisation/Localisation";
import TextInputComponent from "../components/textinput_component";
import User_SVG from "../assets/Svg/user_svg";
import ButtonComponent from "../components/btn_Component";
import { useSelector } from "react-redux";
import { forgotPasswordSchema } from "../config/validator";
import { MODULE_NUMBER } from "../Application_Configuration_Modules/commonConfiguration/commonConstants";
import { toastShow } from "../Application_Configuration_Modules/screenComponents/All_toast";
import { apiService } from "../Application_Configuration_Modules/api/api_service";
import UserName_SVG from "../assets/Svg/user_name_svg";
import { elementProps } from "../helper/elementid";

const ForgotPassword = ({ navigation }) => {
  const { app_theme } = useSelector((state) => state.App_Theme);
  const [loader, setLoader] = useState(false);
  const { isTablet } = useSelector((state) => state.SystemInfo);
  const { wpFromPx, rfFromPx, hpFromPx } = useResponsive();

  const handleForgotPassword = async (values) => {
    setLoader(true);
    const payload = {
      method: "get",
      url: `users/get-user?username=${values.username.toLowerCase()}&signup=false`,
      data: "",
    };

    const response = await apiService(payload);
    if (response?.status >= 200 && response?.status <= 299) {
      const data = {
        user_id: response.data.user_id,
        isRegister: false,
      };
      navigation.navigate("Security", { data });
    }
    setLoader(false);
  };

  const inputField = [
    {
      name: "username",
      placeholder: "Username",
      icon: <UserName_SVG />,
      password: false,
    },
  ];

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      // paddingHorizontal: wpFromPx(20),
    },
    innerContainer: {
      width: isTablet ? wpFromPx(664) : wpFromPx(380),
      alignSelf: "center",
      justifyContent: "center",
      flex: 1,
    },
    title: {
      fontSize: rfFromPx(isTablet ? 40 : 26),
      fontWeight: "bold",
      marginBottom: hpFromPx(24),
      fontFamily: FONT_FAMILY_REGULAR,
      color: PRIMARY_COLOR,
    },
    forgotPassword: {
      textDecorationLine: "underline",
      color: PRIMARY_COLOR,
      fontSize: rfFromPx(isTablet ? 18 : 14),
      fontWeight: "400",
      fontFamily: FONT_FAMILY_REGULAR,
      // backgroundColor: "red",
      padding: 5,
    },
    dont_have_account: {
      color: "#5C6672",
      fontSize: rfFromPx(isTablet ? 18 : 14),
      fontWeight: "400",
      fontFamily: FONT_FAMILY_REGULAR,
    },
  });

  return (
    <SafeAreaView
      {...elementProps("ForgotPassword_SafeAreaView")}
      style={[styles.container, { backgroundColor: app_theme.background }]}
    >
      <TouchableWithoutFeedback
        {...elementProps("ForgotPassword_TouchableWithoutFeedback")}
        onPress={Keyboard.dismiss}
      >
        <KeyboardAvoidingView
          {...elementProps("ForgotPassword_KeyboardAvoidingView")}
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : ""}
        >
          <Formik
            initialValues={{ username: "" }}
            validationSchema={forgotPasswordSchema}
            onSubmit={handleForgotPassword}
          >
            {({ handleChange, handleBlur, handleSubmit, values, errors, touched }) => (
              <View
                {...elementProps("ForgotPassword_FormContainer")}
                style={styles.innerContainer}
              >
                <Text {...elementProps("Forgot_Password_Text")} style={styles.title}>
                  Forgot Password
                </Text>

                <TextInputComponent
                  {...elementProps("ForgotPassword_TextInputBlock")}
                  inputField={inputField}
                  handleChange={handleChange}
                  handleBlur={handleBlur}
                  values={values}
                  errors={errors}
                  touched={touched}
                />

                <View
                  {...elementProps("ForgotPassword_SubmitContainer")}
                  style={{ paddingTop: hpFromPx(30) }}
                >
                  <ButtonComponent
                    {...elementProps("ForgotPassword_SubmitButton")}
                    buttonName={"Submit"}
                    onPress={handleSubmit}
                    loader={loader}
                  />
                </View>

                <View
                  {...elementProps("ForgotPassword_FooterContainer")}
                  style={{
                    flexDirection: "row",
                    justifyContent: "center",
                    alignItems: "center",
                    marginTop: hpFromPx(18),
                  }}
                >
                  <Text {...elementProps("Back_to_Text")} style={styles.dont_have_account}>
                    Back to
                  </Text>
                  <TouchableOpacity
                    {...elementProps("Sign_In_Button")}
                    onPress={() => navigation.navigate("SignIn")}
                  >
                    <Text
                      {...elementProps("Sign_In_Text")}
                      style={[styles.forgotPassword, { paddingLeft: wpFromPx(5) }]}
                    >
                      {" "}
                      Sign In
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </Formik>
        </KeyboardAvoidingView>
      </TouchableWithoutFeedback>
    </SafeAreaView>
  );
};

export default ForgotPassword;
