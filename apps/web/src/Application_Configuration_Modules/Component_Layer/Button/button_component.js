import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { elementProps } from "../../../helper/elementid";
import withPreventDoubleClick from "../../commonScreen/withPreventDoubleClick";
import {
  hpFromPx,
  rfFromPx,
  useResponsive,
} from "../../Scheduler_Module/scheduler_component/config";
import { FONT_FAMILY_BOLD, FONT_FAMILY_REGULAR, PRIMARY_COLOR } from "../../common_constants";
import { useSelector } from "react-redux";
const PressableEx = withPreventDoubleClick(TouchableOpacity);
const ButtonComponent = (props) => {
  const { isTablet } = useSelector((state) => state.SystemInfo);
  const { wpFromPx, rfFromPx, hpFromPx } = useResponsive();

  const Styles = StyleSheet.create({
    main_view: {
      height: hpFromPx(isTablet ? 62 : 55),
      width: wpFromPx(isTablet ? 460 : 380),
      alignSelf: "center",
    },
    button_view: {
      alignItems: "center",
      justifyContent: "center",
      height: "100%",
      width: "100%",
      backgroundColor: PRIMARY_COLOR,
      borderRadius: 10,
    },
    button_text: {
      fontFamily: FONT_FAMILY_BOLD,
      color: "white",
      fontSize: rfFromPx(isTablet ? 22 : 16),
      // fontWeight: APP_STYLES.TITLE_FONT_WEIGHT,
    },
  });

  return (
    <View style={Styles.main_view}>
      <PressableEx
        {...elementProps(`${props.buttonName}Button`)}
        disabled={props.disabled ? true : false}
        onPress={() => (props.loader ? () => {} : props.onPress())}
        style={[
          Styles.button_view,
          {
            backgroundColor: props.backgroundColor || PRIMARY_COLOR,
            opacity: props.loader ? 0.8 : 1,
          },
        ]}
      >
        {props.loader ? (
          <Text
            {...elementProps(`${props.buttonName}Text`)}
            style={[Styles.button_text, { color: props.color || "white" }]}
          >
            {"Loading..."}
          </Text>
        ) : (
          <Text
            {...elementProps(`${props.buttonName}Text`)}
            style={[Styles.button_text, { color: props.color || "white" }]}
          >
            {props.buttonName}
          </Text>
        )}
      </PressableEx>
    </View>
  );
};

export default ButtonComponent;
