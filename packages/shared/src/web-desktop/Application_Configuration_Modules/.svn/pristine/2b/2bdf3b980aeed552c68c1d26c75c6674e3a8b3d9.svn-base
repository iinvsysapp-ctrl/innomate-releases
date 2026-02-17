import { View, Text, TouchableOpacity } from "react-native";
import React from "react";
import { ScrollView } from "react-native-gesture-handler";
import { PRIMARY } from "../../config/theme";
import Syncoff from "react-native-vector-icons/MaterialCommunityIcons";
import ToggleSwitch from "toggle-switch-react-native";
import Otherschedules from "./Otherschedules";
import withPreventDoubleClick from "../commonScreen/withPreventDoubleClick";
import { elementProps } from "../../helper/elementid";
import Globalstrings from "../Localisation/Localisation";
import { isSpecificScheduleRunning, scheduleEndTime_Func } from "./Schedule_Operation";
import { isScheduleRunningNow } from "./Schedule_Operation";
import DialogService from "../Component_Layer/DialogBox/popUpClass";
import { useSelector } from "react-redux";

const PressableEx = withPreventDoubleClick(TouchableOpacity);

const ScheduleList = (props) => {
  let setON = props.setON;
  const onOff = useSelector((state) => state.OnOff_status?.onOff_data[props.serial_no]);
 

  const handleToggleSwitch = async (hh, mm, index, currentToggleState, e) => {
    if (currentToggleState) {
      const isRunning = await isSpecificScheduleRunning(e);
      if (isRunning && onOff) {
        DialogService.show({
          model: 3,
          title: "Schedule In Progress",
          desc: Globalstrings.disableScheduleWillTurnOffDevice,
          but1Text: Globalstrings.cancel,
          but2Text: Globalstrings.TurnOffs,
          but1Func: () => {},
          but2Func: () => {
            turnOffDevice();
            props.toggleSwitch(hh, mm, index, currentToggleState);
          },
        });
        return;
      }
    }

    props.toggleSwitch(hh, mm, index, currentToggleState);
  };

  const turnOffDevice = () => {
    setON();
  };

  return (
    <ScrollView
      style={{ paddingHorizontal: 15 }}
      showsVerticalScrollIndicator={false}
      showsHorizontalScrollIndicator={false}
    >
      {props.scheduledata &&
        props.indexselected == 0 &&
        props.scheduledata
          .filter(function (element) {
            return element.appid == props.userid;
          })
          .map((e, i) => {
            e.id = i;
            var hour = e.heatingduration / 60;
            var minutes = e.heatingduration % 60;

            return (
              <PressableEx
                key={e.id}
                onPress={() => {
                  props.setOnCreate(false);
                  props.schedule_edit(e);
                  props.setScheduleType(e.endAction ? "OFF" : "ON");
                }}
              >
                <View
                  key={e.id}
                  style={{
                    borderBottomWidth: 0.5,
                    borderBottomColor: "#716F81",
                    paddingVertical: 5,
                    paddingBottom: 10,
                  }}
                >
                  {e.synced == false && (
                    <View
                      style={{
                        alignItems: "center",
                        justifyContent: "flex-end",
                      }}
                    >
                      <Text
                        style={{
                          color: "#801336",
                          fontSize: 10,
                          fontFamily: "ApercuPro-Medium",
                        }}
                      >
                        {Globalstrings.YourScheduleIsNotSyncedWithYourDevice}
                      </Text>
                    </View>
                  )}
                  <View
                    style={{
                      flexDirection: "row",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <View
                      style={{
                        alignItems: "flex-end",
                        flexDirection: "row",
                      }}
                    >
                      {(() => {
                        var hour = new Date(e.selectedtime).getHours();
                        var min = new Date(e.selectedtime).getMinutes();
                        return (
                          <Text
                            {...elementProps("Scheduler_Time")}
                            style={{
                              fontSize: 35,
                              textDecorationLine:
                                e.enable_disable == 0 && e.synced == false
                                  ? "line-through"
                                  : "none",
                              opacity: e.enable_disable == 1 ? 1 : 0.5,
                              fontFamily: "ApercuPro-Medium",
                              color: e.toggle ? PRIMARY : "#716F81",
                              fontWeight: "500",
                            }}
                          >
                            {((hour + 11) % 12) + 1}:{min > 9 ? min : "0" + min}
                          </Text>
                        );
                      })()}
                      {(() => {
                        var hour = new Date(e.selectedtime).getHours();
                        return (
                          <>
                            <Text
                              {...elementProps("Scheduler_Meridian")}
                              style={{
                                fontFamily: "ApercuPro-Medium",
                                paddingLeft: 3,
                                textDecorationLine:
                                  e.enable_disable == 0 && e.synced == false
                                    ? "line-through"
                                    : "none",
                                opacity: e.enable_disable == 1 ? 1 : 0.5,
                                paddingVertical: 5,
                                color: e.toggle ? PRIMARY : "#716F81",
                                fontWeight: "400",
                              }}
                            >
                              {hour >= 12 ? "PM" : "AM"}
                            </Text>
                          </>
                        );
                      })()}
                      {(() => {
                        let endtime = scheduleEndTime_Func(e.selectedtime, e.heatingduration);
                        return (
                          <>
                            <Text
                              {...elementProps("Scheduler_Time")}
                              style={{
                                fontSize: 35,
                                textDecorationLine:
                                  e.enable_disable == 0 && e.synced == false
                                    ? "line-through"
                                    : "none",
                                opacity: e.enable_disable == 1 ? 1 : 0.5,
                                fontFamily: "ApercuPro-Medium",
                                color: e.toggle ? PRIMARY : "#716F81",
                                fontWeight: "500",
                              }}
                            >
                              {" "}
                              -{" "}
                              {`${endtime.endHour}:${
                                endtime.endMinute > 9
                                  ? endtime.endMinute
                                  : "0" + endtime.endMinute
                              }`}
                            </Text>
                            <Text
                              {...elementProps("Scheduler_Meridian")}
                              style={{
                                fontFamily: "ApercuPro-Medium",
                                paddingLeft: 3,
                                textDecorationLine:
                                  e.enable_disable == 0 && e.synced == false
                                    ? "line-through"
                                    : "none",
                                opacity: e.enable_disable == 1 ? 1 : 0.5,
                                paddingVertical: 5,
                                color: e.toggle ? PRIMARY : "#716F81",
                                fontWeight: "400",
                              }}
                            >
                              {`${endtime.endMeridiem}`}
                            </Text>
                          </>
                        );
                      })()}
                      {e.synced == false && (
                        <View
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            height: 35,
                            width: 30,
                          }}
                        >
                          <Syncoff name="sync-off" size={28} color="#801336" />
                        </View>
                      )}
                    </View>
                    <View
                      style={{
                        flexDirection: "column",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        top: 10,
                      }}
                    >
                      <View
                        style={{
                          flexDirection: "column",
                          opacity: e.enable_disable == 1 ? 1 : 0.5,
                        }}
                      >
                        <ToggleSwitch
                          {...elementProps("Scheduler_Switch")}
                          isOn={e.toggle}
                          onColor={PRIMARY}
                          offColor="#716F81"
                          size="medium"
                          circleColor="#000"
                          //  onToggle={() => props.toggleSwitch(e.hh, e.mm, i, e.toggle)}
                          onToggle={() => handleToggleSwitch(e.hh, e.mm, i, e.toggle, e)}
                        />
                      </View>
                    </View>
                  </View>
                  <View style={{ flexDirection: "column", top: 2 }}>
                    {(() => {
                      if (e.weekdays.length === 7 && e.repeat == true) {
                        return (
                          <Text
                            style={{
                              fontFamily: "ApercuPro",
                              opacity: e.enable_disable == 1 ? 1 : 0.5,
                              textDecorationLine:
                                e.enable_disable == 0 && e.synced == false
                                  ? "line-through"
                                  : "none",
                              color: e.toggle
                                ? e.synced == false
                                  ? "#801336"
                                  : PRIMARY
                                : e.synced == false
                                ? "#801336"
                                : "#716F81",
                              paddingLeft: 5,
                              fontWeight: "400",
                            }}
                          >
                            {Globalstrings.HeatingDuration}
                            {": "}
                            {hour == 0 && minutes == 0 ? Globalstrings.alwayson : ""}
                            {hour >= 1 ? Math.trunc(hour) + " " + Globalstrings.hrs : ""}{" "}
                            {minutes >= 1
                              ? Math.trunc(minutes) + " " + Globalstrings.mins
                              : ""}
                            {"\n"}
                            <Text
                              style={{
                                fontFamily: "ApercuPro-Medium",
                                opacity: e.enable_disable == 1 ? 1 : 0.5,
                                textDecorationLine:
                                  e.enable_disable == 0 && e.synced == false
                                    ? "line-through"
                                    : "none",
                                color: e.toggle ? "#FFFFFF" : "#716F81",
                                paddingLeft: 5,
                                fontWeight: "400",
                              }}
                            >
                              {Globalstrings.everyday}
                            </Text>
                          </Text>
                        );
                      } else if (e.weekdays.length > 0 && e.repeat == true) {
                        var days = [" Sun", " Mon", " Tue", " Wed", " Thu", " Fri", " Sat"];

                        var t = days.filter((el, i) => e.weekdays.some((j) => i === j));
                        return (
                          <Text
                            style={{
                              fontFamily: "ApercuPro-Medium",
                              opacity: e.enable_disable == 1 ? 1 : 0.5,
                              textDecorationLine:
                                e.enable_disable == 0 && e.synced == false
                                  ? "line-through"
                                  : "none",
                              color: e.toggle
                                ? e.synced == false
                                  ? "#801336"
                                  : PRIMARY
                                : e.synced == false
                                ? "#801336"
                                : "#716F81",
                              paddingLeft: 5,
                              fontWeight: "400",
                            }}
                          >
                            {Globalstrings.HeatingDuration}
                            {": "}
                            {hour == 0 && minutes == 0 ? Globalstrings.alwayson : ""}
                            {hour >= 1 ? Math.trunc(hour) + " " + Globalstrings.hrs : ""}{" "}
                            {minutes >= 1
                              ? Math.trunc(minutes) + " " + Globalstrings.mins
                              : ""}
                            {"\n"}
                            <Text
                              style={{
                                fontFamily: "ApercuPro-Medium",
                                opacity: e.enable_disable == 1 ? 1 : 0.5,
                                textDecorationLine:
                                  e.enable_disable == 0 && e.synced == false
                                    ? "line-through"
                                    : "none",
                                color: e.toggle ? "#FFFFFF" : "#716F81",
                                paddingLeft: 5,
                                fontWeight: "400",
                              }}
                            >
                              {Globalstrings.every} {t.join(" |")}
                            </Text>
                          </Text>
                        );
                      } else if (e.weekdays.length == 0) {
                        var t1 = Number(e.hh) * 60 + Number(e.mm) + e.heatingduration;
                        var now = new Date();
                        var nowhh = now.getHours();
                        var nowmm = now.getMinutes();
                        var tmin = nowhh * 60 + nowmm;
                        var day =
                          t1 > tmin
                            ? t1 < tmin
                              ? Globalstrings.tomorrow
                              : Globalstrings.today
                            : Globalstrings.tomorrow;
                        return (
                          <Text
                            style={{
                              fontFamily: "ApercuPro-Medium",
                              opacity: e.enable_disable == 1 ? 1 : 0.5,
                              textDecorationLine:
                                e.enable_disable == 0 && e.synced == false
                                  ? "line-through"
                                  : "none",
                              color: e.toggle
                                ? e.synced == false
                                  ? "#801336"
                                  : PRIMARY
                                : e.synced == false
                                ? "#801336"
                                : "#716F81",
                              paddingLeft: 5,
                              fontWeight: "400",
                            }}
                          >
                            {Globalstrings.HeatingDuration}
                            {": "}
                            {hour == 0 && minutes == 0 ? Globalstrings.alwayson : ""}
                            {hour >= 1 ? Math.trunc(hour) + " " + Globalstrings.hrs : ""}{" "}
                            {minutes >= 1
                              ? Math.trunc(minutes) + " " + Globalstrings.mins
                              : ""}
                            {"\n"}
                            <Text
                              style={{
                                fontFamily: "ApercuPro-Medium",
                                opacity: e.enable_disable == 1 ? 1 : 0.5,
                                textDecorationLine:
                                  e.enable_disable == 0 && e.synced == false
                                    ? "line-through"
                                    : "none",
                                color: e.toggle ? "#FFFFFF" : "#716F81",
                                paddingLeft: 5,
                                fontWeight: "400",
                              }}
                            >
                              {day}
                            </Text>
                          </Text>
                        );
                      } else if (e.weekdays.length > 0 && e.repeat == false) {
                        var days = [" Sun", " Mon", " Tue", " Wed", " Thu", " Fri", " Sat"];
                        var today = new Date().getDay();
                        var hh = new Date(e.selectedtime).getHours();
                        var mm = new Date(e.selectedtime).getMinutes();
                        var tmin = hh * 60 + mm;
                        var tminnow = new Date().getHours() * 60 + new Date().getMinutes();
                        let tendmin = tmin + e.heatingduration;
                        if (tmin < tminnow && tendmin < tminnow) {
                        } else {
                          days[today] = "Today";
                        }
                        var h = days.filter((el, i) => e.weekdays.some((j) => i === j));
                        return (
                          <Text
                            style={{
                              fontFamily: "ApercuPro-Medium",
                              opacity: e.enable_disable == 1 ? 1 : 0.5,
                              textDecorationLine:
                                e.enable_disable == 0 && e.synced == false
                                  ? "line-through"
                                  : "none",
                              color: e.toggle
                                ? e.synced == false
                                  ? "#801336"
                                  : PRIMARY
                                : e.synced == false
                                ? "#801336"
                                : "#716F81",
                              paddingLeft: 5,
                              fontWeight: "400",
                              width: "75%",
                            }}
                          >
                            {Globalstrings.HeatingDuration}
                            {": "}
                            {hour == 0 && minutes == 0 ? Globalstrings.alwayson : ""}
                            {hour >= 1 ? Math.trunc(hour) + " " + Globalstrings.hrs : ""}{" "}
                            {minutes >= 1
                              ? Math.trunc(minutes) + " " + Globalstrings.mins
                              : ""}
                            {"\n"}
                            <Text
                              style={{
                                fontFamily: "ApercuPro-Medium",
                                opacity: e.enable_disable == 1 ? 1 : 0.5,
                                textDecorationLine:
                                  e.enable_disable == 0 && e.synced == false
                                    ? "line-through"
                                    : "none",
                                color: e.toggle ? "#FFFFFF" : "#716F81",
                                paddingLeft: 5,
                                fontWeight: "400",
                              }}
                            >
                              {h.join(" |")}
                            </Text>
                          </Text>
                        );
                      }
                    })()}
                  </View>
                </View>
              </PressableEx>
            );
          })}
      {props.indexselected == 1 && (
        <Otherschedules others={props.scheduledata} appid={props.userid} />
      )}
    </ScrollView>
  );
};

export default ScheduleList;
