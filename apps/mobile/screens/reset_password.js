import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { useResponsive } from "../config/responsiveConvert";
import { Formik } from "formik";
import * as Yup from "yup";
import { FONT_FAMILY_REGULAR, PRIMARY_COLOR } from "../config/theme";
import Globalstrings from "../Application_Configuration_Modules/Localisation/Localisation";
import TextInputComponent from "../components/textinput_component";
import ButtonComponent from "../components/btn_Component";
import { useDispatch, useSelector } from "react-redux";
import Lock_SVG from "../assets/Svg/lock_svg";
import { resetPasswordSchema } from "../config/validator";
import { MODULE_NUMBER } from "../Application_Configuration_Modules/commonConfiguration/commonConstants";
import { toastShow } from "../Application_Configuration_Modules/screenComponents/All_toast";
import { setAsyncStorage } from "../Application_Configuration_Modules/commonFunctions/common_appStateHandler";
import { SUB_URL, USERTOKEN } from "../constants";
import { setUserToken } from "../Redux_Architecture/actions";
import { useContext, useState } from "react";
import { apiService } from "../Application_Configuration_Modules/api/api_service";
import { AuthContext } from "../Store/context";
import { elementProps } from "../helper/elementid";
import messaging from "@react-native-firebase/messaging";


const Reset_Password = ({ navigation, route }) => {
  const { app_theme } = useSelector((state) => state.App_Theme);
  const dispatch = useDispatch();
  const { user_id } = route.params?.value;
  const [loader, setLoader] = useState(false);
  const { signIn } = useContext(AuthContext);
  const { isTablet } = useSelector((state) => state.SystemInfo);
  const { wpFromPx, rfFromPx, hpFromPx } = useResponsive();

  const inputField = [
    {
      name: "password",
      placeholder: "New Password",
      icon: <Lock_SVG />,
      password: true,
    },
    {
      name: "confirm_password",
      placeholder: "Confirm Password",
      icon: <Lock_SVG />,
      password: true,
    },
  ];

  const handleReset = async (e) => {

    setLoader(true);
    let notification_token = await messaging().getToken();
    const payload = {
      url: SUB_URL.RESET_PASSWORD,
      method: "patch",
      data: {
        user_id: user_id,
        new_password: e.password,
        notification_token: notification_token,

      },
    };
    const response = await apiService(payload);

    if (response?.status >= 200 && response?.status <= 299) {
      toastShow("Password changed successfully");
      dispatch(await setUserToken(response.data?.token));
      signIn(response?.data, response.data?.token);
      navigation.navigate("SignIn");
    }
 
   
    setLoader(false);
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      // paddingHorizontal: wpFromPx(20),
    },
    innerContainer: {
      width: wpFromPx(isTablet ? 664 : 380),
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
    backToSignIn: {
      flexDirection: "row",
      justifyContent: "center",
      marginTop: hpFromPx(18),
    },
    backText: {
      color: "#5C6672",
      fontSize: rfFromPx(isTablet ? 18 : 14),
      fontFamily: FONT_FAMILY_REGULAR,
    },
    linkText: {
      color: PRIMARY_COLOR,
      fontSize: rfFromPx(isTablet ? 18 : 14),
      fontWeight: "400",
      textDecorationLine: "underline",
      fontFamily: FONT_FAMILY_REGULAR,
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
      {...elementProps("ResetPassword_SafeAreaView")}
      style={[styles.container, { backgroundColor: app_theme.background }]}
    >
      <TouchableWithoutFeedback
        {...elementProps("ResetPassword_TouchableWithoutFeedback")}
        onPress={Keyboard.dismiss}
      >
        <KeyboardAvoidingView
          {...elementProps("ResetPassword_KeyboardAvoidingView")}
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : ""}
        >
          <Formik
            initialValues={{ password: "", confirm_password: "" }}
            validationSchema={resetPasswordSchema}
            onSubmit={handleReset}
          >
            {({ handleChange, handleBlur, handleSubmit, values, errors, touched }) => (
              <View
                {...elementProps("ResetPassword_InnerContainer")}
                style={styles.innerContainer}
              >
                <Text {...elementProps("ResetPassword_TitleText")} style={styles.title}>
                  Reset Password
                </Text>

                <TextInputComponent
                  {...elementProps("ResetPassword_InputFields")}
                  inputField={inputField}
                  handleChange={handleChange}
                  handleBlur={handleBlur}
                  values={values}
                  errors={errors}
                  touched={touched}
                />
                <View
                  {...elementProps("ResetPassword_ButtonContainer")}
                  style={{ paddingTop: hpFromPx(30) }}
                >
                  <ButtonComponent
                    {...elementProps("ResetPassword_ContinueButton")}
                    buttonName={"Continue"}
                    onPress={handleSubmit}
                    loader={loader}
                  />
                </View>
                <View
                  {...elementProps("ResetPassword_BackContainer")}
                  style={{
                    flexDirection: "row",
                    justifyContent: "center",
                    alignItems: "center",
                    marginTop: hpFromPx(18),
                  }}
                >
                  <Text
                    {...elementProps("ResetPassword_BackToText")}
                    style={styles.dont_have_account}
                  >
                    Back to
                  </Text>
                  <TouchableOpacity
                    {...elementProps("ResetPassword_BackToSignInLink")}
                    onPress={() => navigation.navigate("SignIn")}
                  >
                    <Text style={[styles.forgotPassword, { paddingLeft: wpFromPx(5) }]}>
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

export default Reset_Password;
