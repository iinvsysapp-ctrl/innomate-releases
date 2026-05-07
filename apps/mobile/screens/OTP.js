import React, { Component } from "react";
import {
  View,
  TouchableWithoutFeedback,
  Pressable,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Keyboard,
  ActivityIndicator,
} from "react-native";
import withPreventDoubleClick from "../Application_Configuration_Modules/commonScreen/withPreventDoubleClick";
// import OTPInputView from "/@twotalltotems/react-native-otp-input";
import OTPInputView from "../components/react-native-otp-input/dist";

import LinearGradient from "react-native-linear-gradient";
import {
  getAssociativeDevices,
  otpVerify,
  resendOTP,
} from "../Application_Configuration_Modules/api/auth/http_api";
import { AuthContext } from "../Store/context";
import Globalstrings from "../Application_Configuration_Modules/Localisation/Localisation";
import LottieView from "lottie-react-native";
import { interval, Subject } from "@react-native-community/rxjs";
import {
  startWith,
  takeWhile,
  scan,
  share,
  repeatWhen,
} from "@react-native-community/rxjs/operators";
import {
  BUTTON_BACKGROUND_COLOR,
  BUTTON_TEXT_COLOR,
  COLORED_TEXT,
  COLOR_1,
  COLOR_2,
  PRIMARY,
  SECONDARY,
} from "../config/theme";
import LocalStrings from "../config/localization";
import { saveConsole } from "../Application_Configuration_Modules/applicationLog/console";
import NetInfo from "@react-native-community/netinfo";
import { toastShow } from "../Application_Configuration_Modules/screenComponents/All_toast";
import { _retrieveFCMTokenLocally } from "../components/FcmToken";
import { internetState } from "../Application_Configuration_Modules/Pairing_Communication_Module/helper/NetworkListner";
import { elementProps } from "@packages/shared";
import { MODULE_NUMBER } from "../Application_Configuration_Modules/commonConfiguration/commonConstants";
var infoLog = "[info] ";
var errorLog = "[err ] ";
var warningLog = "[warn] ";
var subscription;
const PressableEx = withPreventDoubleClick(TouchableOpacity);

//const MobileNumber = this.props.route.params
class OTP extends Component {
  static contextType = AuthContext;

  constructor(props) {
    super(props);
    const { MobileNumber, EmailId, _id, isRegister } = this.props.route.params;

    // const { MobileNumber, _id } = this.props.route.params[0];
    // const { field, value, MobileNumberReg, EmailId } = this.props.route.params[1];

    this.countdown$ = interval(1000)
      .pipe(
        startWith(30),
        scan((time) => time - 1),
        takeWhile((time) => time >= 0)
      )
      .pipe(share());
    this.action$ = new Subject();
    this.observable$ = this.countdown$.pipe(repeatWhen(() => this.action$));
    this.state = {
      otp: "",
      token: _id,
      MobileNumber: MobileNumber,
      EmailId: EmailId,
      keyboardView: false,
      internet_Status: "",
      isRegister: isRegister,
      //MobileNumber:MobileNumber,
      loading: false,
      maskedNumber: "",
      maskedEmail: "",
    };
  }

  componentDidMount() {
    const maskedNumber = this.maskPhoneNumber(this.state.MobileNumber);
    const maskedEmail = this.maskEmail(this.state.EmailId);
    this.setState({ maskedNumber, maskedEmail });

    this.sub = this.observable$.subscribe((res) => this.setState({ time: res }));
    this.animation.play();
    this.keyboardDidShowListener = Keyboard.addListener("keyboardDidShow", () => {
      this.setState({
        keyboardView: true,
      });
    });
    this.keyboardDidHideListener = Keyboard.addListener("keyboardDidHide", () => {
      this.setState({
        keyboardView: false,
      });
    });
    subscription = NetInfo.addEventListener(this.hConnectivityChange);
  }

  maskPhoneNumber(phoneNumber) {
    if (phoneNumber && phoneNumber?.toString().length >= 4) {
      return (
        "*".repeat(phoneNumber?.toString().length - 4) + phoneNumber?.toString().slice(-4)
      );
    }

    return phoneNumber || ""; // Return an empty string if undefined/null
  }
  maskEmail(email) {
    if (!email) return ""; // Return empty string if email is undefined/null
    const parts = email.split("@");
    if (parts.length === 2) {
      const [user, domain] = parts;
      if (user.length > 2) {
        return `${user[0]}***${user[user.length - 1]}@${domain}`;
      }
      return email;
    }
    return email;
  }
  componentWillUnmount() {
    this.sub.unsubscribe();
    this.keyboardDidHideListener.remove();
    this.keyboardDidShowListener.remove();
    if (subscription) subscription();
    if (this.loaderTimeOut) {
      clearTimeout(this.loaderTimeOut);
    }
  }
  hConnectivityChange = (state) => {
    if (state.isConnected) {
      this.setState({ internet_Status: true });
    } else {
      this.setState({ internet_Status: false });
    }
  };

  functionCombined = () => {
    // this.action$.next("repeat");
    this.handleResend();
    this.clearText();
  };
  clearText = () => {
    this.setState({ otp: "" });
  };
  handleTextChange = (e) => {
    this.setState({
      otp: e,
    });
  };

  handleResend = () => {
    var data = {
      _id: this.state.token,
      isRegister: this.state.isRegister,
    };
    resendOTP(data, MODULE_NUMBER[17] + "5")
      .then((response) => {
        if (response?.status == "success") {
          // saveConsole(infoLog, response.message, "message");
          toastShow(Globalstrings.newOtpSent);
          this.action$.next("repeat");
        } else {
          if (this.state.internet_Status == false) {
            toastShow(Globalstrings.CheckYourInternetConnection);
          } else if (response?.message == "Request failed with status code 403") {
            toastShow("User not found");
          } else {
            if (!internetState) {
              toastShow(Globalstrings.CheckYourInternetConnection);
            } else {
              toastShow(Globalstrings.CheckYourInternetConnection);
            }
          }
        }
      })
      .catch((error) => {
        if (!internetState) {
          toastShow(Globalstrings.CheckYourInternetConnection);
        } else {
          toastShow(Globalstrings.CheckYourInternetConnection);
        }
      });
  };

  handleSubmit = async (e) => {
    // retrieve fcm-token for passing with otp payload
    var token = await _retrieveFCMTokenLocally();

    // saveConsole(
    //  `${LOG_TYPE[0]} ${CONSOLE_MODE[6]} ${MODULE_NUMBER[6]}15 Data: FCM-TOKEN Retrieved in OTP API call ${token}`
    // );
    this.keyBoardDismiss();
    const { signIn } = this.context;

    if (this.state.otp.length == 4) {
      var data = {
        otp1: this.state.otp,
        _id: this.state.token,
        pushNotifyToken: token,
      };
      //  saveConsole(
      //   LOG_TYPE[0],
      //   CONSOLE_MODE[3],
      //   MODULE_NUMBER[17] + "7",
      //   "SEND " + `API_ID: ${203} ` + `Data: ${data}`
      //  );

      this.changeLoaderState(true);
      otpVerify(data, MODULE_NUMBER[17] + "3")
        .then(async (response) => {
          //  saveConsole(
          //   LOG_TYPE[0],
          //   CONSOLE_MODE[3],
          //   MODULE_NUMBER[17] + "8",
          //   "RECV " + `API_ID: ${203} ` + `Data: ${response}`
          //  );
          if (response?.status == "success") {
            // saveConsole(
            //  "OTPResponse OTP.js signIn",
            //  response,
            //  "Response?.user ==> ",
            //  response?.user
            // );
            var userDetailsAPI_Data = { user_id: response.user._id };
            // saveConsole(
            //  LOG_TYPE[0],
            //  CONSOLE_MODE[3],
            //  MODULE_NUMBER[17] + "10",
            //  "SEND " + `API_ID: ${3} ` + `Data: ${userDetailsAPI_Data}`
            // );
            getAssociativeDevices(userDetailsAPI_Data, MODULE_NUMBER[17] + "4")
              .then(async (userDetailsResp) => {
                // saveConsole(
                //  LOG_TYPE[0],
                //  CONSOLE_MODE[3],
                //  MODULE_NUMBER[17] + "11",
                //  "RECV " + `API_ID: ${3} ` + `Data: ${userDetailsResp}`
                // );
                // saveConsole(
                //  "getAssociativeDevices response otp.js SignIn",
                //  userDetailsResp,
                //  JSON.stringify(userDetailsResp?.user.associative_devices)
                // );
                signIn(userDetailsResp, response.user._id);
                this.changeLoaderState(false);
              })
              .catch((error) => {
                // saveConsole(
                //  LOG_TYPE[2],
                //  CONSOLE_MODE[3],
                //  MODULE_NUMBER[17] + "12",
                //  "RECV " + `API_ID: ${3} ` + `Data: ${error}`
                // );
                if (!internetState) {
                  toastShow(Globalstrings.CheckYourInternetConnection);
                } else {
                  toastShow(error);
                }
                this.changeLoaderState(false);
              });
          } else {
            if (
              "AxiosError: Request failed with status code 429" == response.toString() ||
              response?.message == "Request failed with status code 429"
            ) {
              toastShow("Too many wrong OTP attempts. Please try after some time");
            } else if (response?.message == "Request failed with status code 403") {
              toastShow("User not found");
            } else {
              if (!internetState) {
                toastShow(Globalstrings.CheckYourInternetConnection);
              } else {
                toastShow(response.message);
              }
            }
            this.changeLoaderState(false);
          }
        })
        .catch((error) => {
          //  saveConsole(
          //   LOG_TYPE[2],
          //   CONSOLE_MODE[3],
          //   MODULE_NUMBER[17] + "9",
          //   "RECV " + `API_ID: ${203} ` + `Data: ${error}`
          //  );
          if (!internetState) {
            toastShow(Globalstrings.CheckYourInternetConnection);
          } else {
            toastShow(Globalstrings.CheckYourInternetConnection);
          }
          this.changeLoaderState(false);
        });
    } else {
      toastShow(Globalstrings.enterCorrectOtp);
    }
  };
  loaderTimeOut = undefined;
  changeLoaderState = (value) => {
    this.setState({
      loading: value,
    });
    if (value) {
      this.loaderTimeOut = setTimeout(() => {
        this.setState({
          loading: false,
        });
      }, 30000);
    }
  };
  keyBoardDismiss = () => {
    if (this.state.keyboardView) {
      //  saveConsole(infoLog, "keyboard", "dismissed");
      Keyboard.dismiss();
    }
  };

  render() {
    return (
      <SafeAreaView {...elementProps("OTP_SafeAreaView")} style={styles.container}>
        {this.state.loading && (
          <View
            {...elementProps("OTP_LoadingOverlay")}
            style={{
              height: "100%",
              position: "absolute",
              zIndex: 1,
              justifyContent: "center",
              alignItems: "center",
              width: "100%",
              // backgroundColor: "rgba(0,0,0,0)",
            }}
          >
            <ActivityIndicator size="large" color={PRIMARY} />
          </View>
        )}
        <TouchableWithoutFeedback
          {...elementProps("OTP_TouchableWithoutFeedback")}
          style={{ zIndex: -1 }}
          onPress={this.keyBoardDismiss}
        >
          <LinearGradient
            {...elementProps("OTP_LinearGradient")}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            colors={["#000", "#000"]}
            style={{
              width: "100%",
              height: "100%",
              paddingVertical: 40,
              paddingHorizontal: 30,
            }}
          >
            <View
              {...elementProps("OTP_AnimationContainer")}
              style={{
                width: "100%",
                height: "20%",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <LottieView
                ref={(animation) => {
                  this.animation = animation;
                }}
                source={require("../Application_Configuration_Modules/commonAssets/lottie/otp.json")}
                loop
              />
            </View>
            <View {...elementProps("OTP_v1Container")} style={styles.v1}>
              <Text {...elementProps("OTP_VerifyText")} style={styles.text}>
                {Globalstrings.optVerification}
              </Text>
              <Text {...elementProps("OTP_Send_Text")} style={styles.otp_num}>
                {this.state.MobileNumber
                  ? `One Time Password (OTP) has been sent to your Mobile Number ${this.state.maskedNumber} and Email Id ${this.state.maskedEmail}`
                  : `One Time Password (OTP) has been sent to your Email Id ${this.state.maskedEmail}`}
              </Text>

              {/* <OTPInput
                inputCount={4}
                containerStyle={styles.textInputContainer}
                tintColor={PRIMARY}
                offTintColor={SECONDARY}
                textInputStyle={styles.roundedTextInput}
                keyboardType="numeric"
                //ref={e=>(Otp=e)}
                ref={(e) => (this.otpInput = e)}
                handleTextChange={this.handleTextChange}
              /> */}
              <OTPInputView
                {...elementProps("OTP_Num")}
                style={{ width: "80%", height: 200 }}
                pinCount={4}
                code={this.state.otp}
                keyboardType="number-pad"
                onCodeChanged={this.handleTextChange}
                autoFocusOnLoad={false}
                codeInputFieldStyle={{
                  width: 35,
                  height: 45,
                  borderWidth: 0,
                  borderBottomWidth: 1,
                  fontSize: 22,
                  color: PRIMARY,
                  fontFamily: "ApercuPro-Medium",
                }}
                selectionColor={PRIMARY}
                codeInputHighlightStyle={{ borderColor: PRIMARY }}
              />
              <View
                {...elementProps("OTP_Number")}
                style={{ overflow: "hidden", borderRadius: 30, width: 140 }}
              >
                <PressableEx
                  // style={styles.rectangle}
                  onPress={this.handleSubmit}
                  {...elementProps("OTP_Button")}
                  // android_ripple={{
                  //   color: "rgba(0,0,0,0.1)",
                  //   borderless: false,
                  // }}
                >
                  <LinearGradient
                    // start={{ x: 0, y: 0 }}
                    // end={{ x: 1, y: 1 }}
                    colors={[COLOR_1, COLOR_2]}
                    style={styles.rectangle}
                  >
                    <Text
                      {...elementProps("OTP_ButtonText")}
                      style={{
                        fontFamily: "ApercuPro-Medium",
                        fontSize: 18,
                        color: BUTTON_TEXT_COLOR,
                      }}
                    >
                      {Globalstrings.submit}
                    </Text>
                  </LinearGradient>
                </PressableEx>
              </View>
              {/* <View>
                <TouchableOpacity {...elementProps("OTP_Button")} 
                            style={styles.rectangle}
                            onPress={this.handleSubmit}
                            >          
                            <Text style={styles.text2}>SUBMIT</Text>
                        </TouchableOpacity>

                  
                </View> */}
              <View {...elementProps("OTP_v1_1Container")} style={styles.v1_1}>
                <Text {...elementProps("OTP_DintGetOtp")} style={styles.text1}>
                  {Globalstrings.dintGetOtp}{" "}
                </Text>

                {this.state.time != 0 ? (
                  <PressableEx>
                    <Text
                      {...elementProps("OTP_ResendCountdown")}
                      style={{
                        fontSize: 14,
                        color: COLORED_TEXT,
                        fontFamily: "ApercuPro-Regular",
                      }}
                    >
                      {Globalstrings.resendOtp}in {this.state.time}s
                    </Text>
                  </PressableEx>
                ) : (
                  <PressableEx onPress={this.functionCombined}>
                    <Text
                      {...elementProps("OTP_ResendLink")}
                      style={{
                        fontSize: 14,
                        color: COLORED_TEXT,
                        fontFamily: "ApercuPro-Regular",
                      }}
                    >
                      {Globalstrings.resendOtp}
                    </Text>
                  </PressableEx>
                )}
              </View>
            </View>
          </LinearGradient>
        </TouchableWithoutFeedback>
      </SafeAreaView>
    );
  }
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  otp_num: {
    fontFamily: "ApercuPro-Regular",
    textAlign: "center",
    paddingHorizontal: 40,
    color: "rgba(255, 255, 255, 0.8)",
    //fontSize:20,
  },
  text: {
    textAlign: "center",
    fontSize: 20,
    marginVertical: 10,
    fontFamily: "ApercuPro-Medium",
    color: "#fff",
  },
  rectangle: {
    backgroundColor: BUTTON_BACKGROUND_COLOR,
    height: 40,
    color: "#fff",
    width: 140,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 15,
    shadowOffset: { width: 2, height: 2 },
    shadowColor: "black",
    shadowOpacity: 0.2,
  },
  v1: {
    alignItems: "center",
    justifyContent: "space-between",
    // backgroundColor:"lightblue",
  },
  v1_1: {
    //flex:0.3,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    //paddingLeft:"3%",
    //fontFamily:"ApercuPro-Regular",
  },
  text1: {
    fontFamily: "ApercuPro-Regular",
    color: "#fff",
    fontSize: 14,
  },
  text1_1: {
    fontFamily: "ApercuPro-Regular",
    color: "blue",
  },
  text2: {
    fontWeight: "bold",
  },
  textInputContainer: {
    marginVertical: 20,
    marginHorizontal: 20,
  },
  roundedTextInput: {
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.5)",
    borderBottomWidth: 1,
    backgroundColor: "#000",
    // opacity:0.1,
    fontFamily: "ApercuPro-Medium",
    color: PRIMARY,
  },
});
export default OTP;
