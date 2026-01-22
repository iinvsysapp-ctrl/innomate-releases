import { View, Text } from "react-native";
import React from "react";
import { elementProps } from "../../../helper/elementid";
import { FONT_FAMILY_REGULAR } from "../../common_constants";
import { useResponsive } from "../scheduler_component/config";
import { useSelector } from "react-redux";

const DurationTime = (props) => {
  const { isTablet } = useSelector((state) => state.SystemInfo);
  const { wpFromPx, rfFromPx, hpFromPx } = useResponsive();
  return (
    <View
      style={{
        flexDirection: "row",
        gap: 10,
      }}
    >
      <Text
        {...elementProps("Edit_Schedule_HeatingDuration")}
        style={{
          fontFamily: FONT_FAMILY_REGULAR,
          color:
            props?.app_theme?.mode == "dark"
              ? "rgba(242, 242, 242, 1)"
              : "rgba(50, 50, 50, 1)",
          fontSize: rfFromPx(isTablet ? 22 : 16),
        }}
      >
        Duration:
      </Text>
      <Text
        {...elementProps("Edit_Schedule_Duration_Hours_Minutes")}
        style={{
          fontFamily: FONT_FAMILY_REGULAR,
          color:
            props?.app_theme?.mode == "dark"
              ? "rgba(121, 121, 121, 1)"
              : "rgba(121, 121, 121, 1)",
          fontSize: rfFromPx(isTablet ? 22 : 16),
        }}
      >
        {props.hourss + "h  "}
        {props.minutess + "m"}
      </Text>
      {/* <View
        style={{
          flexDirection: "column",
          //  height: "60%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          //  borderBottomColor: "#908181",
          //  borderBottomWidth: 1,
          paddingTop: 0,
        }}
      >
        <View
          style={{
            flexDirection: "column",
            display: "flex",
            alignItems: "start",
            justifyContent: "center",
            width: "100%",
          }}
        >
          <View
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "flex-start",
              flexDirection: "row",
              //    height: "45%",
              width: "90%",
            }}
          >
            <View style={{ marginRight: 13 }}>
              <ScheduleInfo />
            </View>
            <Text
              {...elementProps("Edit_Schedule_Hours")}
              style={{
                textAlign: "left",
                fontFamily: "ApercuPro-Medium",
                color: "white",
                // fontWeight: "400",
                fontSize: 12,
                // width: width / 5.3,
              }}
            >
              {Globalstrings.schedulerInfotext}
            </Text>
          </View>
        </View>
      </View> */}
    </View>
  );
};

export default DurationTime;
