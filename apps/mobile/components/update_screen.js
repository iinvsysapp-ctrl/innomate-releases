import { elementProps } from "@packages/shared";
import { Platform, SafeAreaView, Text, TouchableOpacity, View } from "react-native";
// import ButtonComponent from "./button_comp";
// import { common_strings } from "../common_localization";
// import { APP_STYLES } from "../../utils/constant";
import AnimatedLottieView from "lottie-react-native";
import GlobalStrings from "../Application_Configuration_Modules/Localisation/Localisation";
import { useState } from "react";
import { Button_Text_Font, height, PRIMARY, width } from "../config/theme";
import { openAppStore, openPlayStore } from "../helper/app_update_helper";
import SingleButton from "../Application_Configuration_Modules/Component_Layer/dialogueBox_Wrapper/singleButton";
import RNExitApp from "react-native-exit-app";
import { saveConsole } from "../Application_Configuration_Modules/applicationLog/console";
import {
 CONSOLE_MODE,
 LOG_TYPE,
} from "../Application_Configuration_Modules/commonConfiguration/commonConstants";
import { useTheme } from "@packages/shared";


const UpdateScreen = () => {
 const [LottieRun, setLottieRun] = useState(false);

 const { theme } = useTheme();

 const handleUpdate = () => {
  if (LottieRun) {
   if (Platform.OS === "android") {
    openPlayStore();
   } else {
    openAppStore();
   }
  } else {
   setLottieRun(true);
   setTimeout(() => {
    if (Platform.OS === "android") {
     openPlayStore();
    } else {
     openAppStore();
    }
   }, 2000);
  }
 };

 const closeApp = async () => {
  try {
   RNExitApp.exitApp();
  } catch (error) {
   saveConsole(`Error during closing app closeApplication: ${error}`);
  }
 };

 const handleCloseApp = async () => {
  //    await WriteLogBeforeExit();
  closeApp();
 };

 return (
  <SafeAreaView
   style={{
    flex: 1,
    justifyContent: "flex-end",
    alignItems: "center",
    backgroundColor: theme.colors.background,
   }}
  >
   {LottieRun ? (
    <AnimatedLottieView
     //  {...elementProps("UpdateLottie")}
     source={require("../assets/Lottie/update_now_animation.json")}
     autoPlay
     loop={true}
     // onAnimationFinish={onAnimationEnd}
     style={{
      height: height / 2,
      width: width,
      backgroundColor: "transparent",
     }}
    />
   ) : (
    <AnimatedLottieView
     //  {...elementProps("UpdateLottie")}
     source={require("../assets/Lottie/update_now_animation.json")}
     progress={0.2}
     autoPlay={false}
     loop={false}
     // onAnimationFinish={onAnimationEnd}
     style={{
      height: height / 2,
      width: width,
      backgroundColor: "transparent",
     }}
    />
   )}
   <View
    style={{
     height: "50%",
     width: "100%",
     justifyContent: "center",
     alignItems: "center",
    }}
   >
    <View
     style={{
      height: "40%",
      width: "100%",
      justifyContent: "space-around",
      alignItems: "center",
     }}
    >
     <Text
      //   {...elementProps("UpdateTitle")}
      style={{
       color: theme.colors.primaryBrand,
       fontFamily: Button_Text_Font,
       fontSize: 20,
      }}
     >
      {GlobalStrings.new_update_title}
     </Text>
     <Text
      //   {...elementProps("UpdateDes")}
      style={{
       width: "60%",
       textAlign: "center",
       color: theme.colors.textSecondary,
       fontFamily: Button_Text_Font,
       fontSize: 14,
      }}
     >
      {GlobalStrings.new_update_des}
     </Text>
    </View>
    <View
     style={{
      height: "35%",
      width: "100%",
      justifyContent: "space-around",
      alignItems: "center",
      flexDirection: "column",
     }}
    >
     <View style={{ width: "90%" }}>
      {/* <ButtonComponent
       buttonName={common_strings.update_now}
       backgroundColor={"rgba(0, 0, 0, 1)"}
       borderWidth={1}
       color={"white"}
       onPress={() => handleUpdate()}
      />   */}

      <View
       style={{
        // marginRight: "5%",
        // marginBottom: "4%",
        width: "100%",
        justifyContent: "center",
        alignItems: "center",
       }}
      >
       <TouchableOpacity
       	{...elementProps("UpdateScreen_Button1")}
        style={{
         padding: 5,
         width: "70%",
         backgroundColor: theme.colors.primaryBrand,
         justifyContent: "center",
         alignItems: "center",
         borderRadius: 36,
        }}
        onPress={() => handleUpdate()}
       >
        <Text
         style={{
          color: theme.colors.textButton ,
          fontSize: 15,
          padding: "2%",
         }}
        >
         update now
        </Text>
       </TouchableOpacity>
      </View>
     </View>
     <TouchableOpacity {...elementProps("UpdateScreen_Button2")} onPress={() => handleCloseApp()}>
      <Text
       //    {...elementProps("NoThanksCloseAPP")}
       style={{
        textAlign: "center",
        color: theme.colors.primaryBrand,
        fontFamily: "Urbanist-Bold",
        fontSize: 15,
       }}
      >
       {GlobalStrings.no_thanks_close_app}
      </Text>
     </TouchableOpacity>
    </View>
   </View>
  </SafeAreaView>
 );
};

export default UpdateScreen;
