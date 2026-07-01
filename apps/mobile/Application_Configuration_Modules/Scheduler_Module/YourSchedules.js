import { View, Text } from "react-native";
import React from "react";
import { elementProps } from "@packages/shared";
import Globalstrings from "../Localisation/Localisation";
import { height, FONT_FAMILY_SEMIBOLD } from "../../config/theme";

const YourSchedules = (props) => {
  return (
    <>
      {(() => {
        var data = props.scheduledata ? props.scheduledata : [];

        var len = data.filter(function (element) {
          return element.appid == props.userid;
        }).length;

        if (len == 0 && props.indexselected == 0) {
          return (
            <View
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                height: height - 220,
              }}
            >
              <Text
                {...elementProps("Scheduler_YouDoNotHaveAnySchedules")}
                style={{
                  color: "white",
                  fontFamily: FONT_FAMILY_SEMIBOLD,
                  fontWeight: "bold",
                }}
              >
                {Globalstrings.YouDoNotHaveAnySchedules}
              </Text>
            </View>
          );
        }
      })()}
    </>
  );
};

export default YourSchedules;
