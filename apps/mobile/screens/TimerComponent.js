import React, { Component } from "react";
import {
  SafeAreaView,
  View,
  Text,
  Alert,
  NativeModules,
  Platform,
  Linking,
  AppState,
} from "react-native";
import BackgroundTimer from "react-native-background-timer";
import Globalstrings from "../../Localisation/Localisation";
import { elementProps } from "../../../helper/elementid";
import { connect } from "react-redux";
/**
 * timer component
 */
class TimerComponent extends Component {
  constructor(props) {
    super(props);
    this.state = {
      time: this.props.totalTimerSeconds,
    };
  }

  startTimer = () => {
    this.intervelD = BackgroundTimer.setInterval(() => {
      this.setState(
        (pre) => ({ time: pre.time - 1 }),
        () => {
          for (x in this.props.timingNotification) {
            if (
              this.state.time ==
              this.props.totalTimerSeconds - this.props.timingNotification[x]
            ) {
              this.props.timerCallBack(this.props.timingNotification[x]);
            }
          }
        }
      );
    }, this.props.interval);
  };
  getKeyByValue = (object, value) => {
    return Object.keys(object).find((key) => object[key] === value);
  };
  stopTimer = () => {
    if (this.intervelD) {
      BackgroundTimer.clearInterval(this.intervelD);
    }
  };
  resumeTimer = () => {};
  restartTimer = () => {};
  componentDidMount() {}

  componentWillUnmount() {
    if (this.intervelD) {
      BackgroundTimer.clearInterval(this.intervelD);
    }
  }
  render() {
    const { app_theme } = this.props;

    return (
      <View>
        {this.props.showUI ? (
          <Text
            {...elementProps("Timer_Comp_TimeLeft")}
            style={{ color: app_theme?.text || "#fff", fontSize: 25 }}
          >
            {Globalstrings.formatString(
              Globalstrings.TimeLeftThisStateTimeSecs,
              this.state.time
            )}
          </Text>
        ) : (
          <></>
        )}
      </View>
    );
  }
}

export default TimerComponent;
