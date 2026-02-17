import { SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { FONT_FAMILY_BOLD, FONT_FAMILY_REGULAR, height } from "../../common_constants";
import ReloadSVG from "../../commonAssets/svg/reload_svg";
import { elementProps } from "../../../helper/elementid";
import { useSelector } from "react-redux";

const NetworkErrorScreen = (props) => {
 const THEME = useSelector((state) => state.App_Theme.app_theme);

 return (
  <SafeAreaView style={Styles.container}>
   <View style={Styles.body}>
    <Text
     {...elementProps("SomethingWentWrongText")}
     style={[Styles.title, { color: THEME.text }]}
    >
     something went wrong!
    </Text>
    <Text
     {...elementProps("TryAgainText")}
     style={[
      Styles.title,
      {
       fontFamily: FONT_FAMILY_REGULAR,
       paddingTop: 5,
       fontSize: 16,
       marginTop: 10,
      },
     ]}
    >
     Try again
    </Text>
    <TouchableOpacity
     {...elementProps("RetryButton")}
     style={Styles.button_view}
     onPress={() => props?.Reload()}
    >
     <ReloadSVG {...elementProps("ReloadSVG")} color={THEME.text} />
    </TouchableOpacity>
   </View>
  </SafeAreaView>
 );
};

const Styles = StyleSheet.create({
 container: {
  height: height,
 },
 body: {
  flex: 1,
  alignItems: "center",
  justifyContent: "center",
 },
 title: {
  fontFamily: FONT_FAMILY_BOLD,
  fontSize: 18,
 },
 button_view: {
  alignItems: "center",
  justifyContent: "center",
  marginTop: height * 0.03,
 },
 button_text: {
  fontFamily: FONT_FAMILY_BOLD,

  fontSize: 16,
 },
});

export default NetworkErrorScreen;
