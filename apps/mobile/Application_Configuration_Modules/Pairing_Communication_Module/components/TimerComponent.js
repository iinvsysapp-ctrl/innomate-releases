import React, { Component } from "react";
import { View, Text } from "react-native";
import BackgroundTimer from "react-native-background-timer";
import Globalstrings from "../../Localisation/Localisation";
import { elementProps } from "@packages/shared";
import { useResponsive } from "../../Scheduler_Module/scheduler_component/config";
import { FONT_FAMILY_REGULAR } from "../../common_constants";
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
				},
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
		const { theme, isTablet } = this.props;
		const { rfFromPx } = useResponsive("class");

		return (
			<View>
				{this.props.showUI ? (
					<Text
						{...elementProps("Timer_Comp_TimeLeft")}
						style={{
							color: theme.colors.textPrimary,
							fontSize: rfFromPx(isTablet ? 24 : 20),
							fontFamily: FONT_FAMILY_REGULAR,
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
