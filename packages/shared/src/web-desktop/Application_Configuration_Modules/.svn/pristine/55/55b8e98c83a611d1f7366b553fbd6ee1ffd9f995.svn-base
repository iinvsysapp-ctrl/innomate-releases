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
import { useResponsive } from "../../Scheduler_Module/scheduler_component/config";
import { FONT_FAMILY_REGULAR } from "../../common_constants";
import { PRODUCT_TYPE } from "../../../constants";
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
						if (this.state.time == this.props.totalTimerSeconds - this.props.timingNotification[x]) {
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
		const { app_theme, isTablet } = this.props;
		const { rfFromPx } = useResponsive("class");

		return (
			<View>
				{this.props.showUI ? (
					<Text
						{...elementProps("Timer_Comp_TimeLeft")}
						style={{
							color: app_theme?.text || "#fff",
							fontSize: rfFromPx(isTablet ? 24 : 20),
							fontFamily: PRODUCT_TYPE == "5" ? FONT_FAMILY_REGULAR : "ApercuPro-Regular",
						}}
					>
						{Globalstrings.formatString(Globalstrings.TimeLeftThisStateTimeSecs, this.state.time)}
					</Text>
				) : (
					<></>
				)}
			</View>
		);
	}
}

export default TimerComponent;
