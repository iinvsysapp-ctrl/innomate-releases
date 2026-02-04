import { DEVICE_NAME } from "../config/theme";
export const device_notification = (data) => {
	switch (data) {
		// case "high_flow_detected": //1
		//     var message = "MaximumWaterFlowHasBeenDetectedFromYourDEVICE_NAMAUsage"
		//     var id = 0
		//     break;
		// case "no_water_err":
		//     var message = "ThereIssNoWaterInYourTankSoCanNotTurnOnYourDEVICE_NAMEAndThisAlsoWillAffectInYourDEVICE_NAMEScheduledTimes"
		//     var id = 1
		//     break;
		case "auto_cut_off_due_to_hot_wtr_ready": //1
			var message = "HotWaterIsReadyYouCanTakeBath";
			var id = 2;
			break;
		case "max_vol_exceed_wrn": //1
			var message =
				"FromYourDEVICE_NAMEUsageMaximumWaterUsageVolumeHasBeenDetectedYouAreUsingAboveTheVolume";
			var id = 3;
			break;
		case "auto_cut_off_due_to_high_vol": //1
			var message =
				"HighVoltageHasBeenDetectedFromYourDEVICE_NAMEPowerInputSoCanNotTurOnYourDEVICE_NAMEAndIfItContinuesThisAlsoWillAffectInYourDEVICE_NAMEScheduledTimes";
			var id = 4;
			break;
		case "auto_cut_off_due_to_low_vol": //1
			var message =
				"LowVoltageHasBeenDetectedFromYourDEVICE_NAMEPowerInputSoCanNotTurnOnYourDEVICE_NAMEAndIfItContinuesThisAlsoWillAffectInYourDEVICE_NAMEScheduledTimes";
			var id = 5;
			break;
		case "high_current_detected": //1
			var message =
				"HighCurrentHasBeenDetectedFromYourDEVICE_NAMEPowerInputSoCaNotTurnOnYourDEVICE_NAMEAndIfItContinuesThisAlsoWillAffectInYourDEVICE_NAMEScheduledTimes";
			var id = 6;
			break;
		case "leak_detected_err": //1
			var message = "YourTapIsLeakedStillOpenSoPleaseCloseTheTapProperlyToAvoidWaterWastage";
			var id = 7;
			break;
		case "device_pwr_on":
			var message =
				"YourDeviceHasLostPowerConnectionAndNowItsResumedSoYouWillBeLostSchedulesAtTheTimeSoRescheduleTheTimeForThoseSchedules";
			var id = 8;
			break;
		// case "on_error_relay_sts": //1
		//     var message= "YourDeviceHasSomeMalfunctionErrorCanTurnOneRelayCheckAndRecoverYourDevice"
		//     var id = 9
		//     break;
		// case "temp_sensor_status": //1
		//     var message = "YourDeviceIsNotConnectedWithFlowTemperatureSensorIfItNotConnectedTheAnalyticsUsageDataWonTBeUpdateInApplication"
		//     var id = 10
		//     break;
		case "auto_cut_off_no_load": //1
			var message = "YourDevicehasdetectedNoLoad";
			var id = 11;
			break;
		case "flow_sensor_error": //1
			var message = "flowsensor_error";
			var id = 12;
			break;
		case "no_load_detected": //1
			var message = "no_load_detected";
			var id = 13;
			break;
	}
	return { message, id };
};

// not in use (not calling this function anywhere)
export const application_event = (data) => {
	switch (data.id) {
		case 0:
			var message = "AbnormalVoltageHasBeenDetectedFromYourDEVICE_NAMEPowerInput";
			break;
		case 1:
			var message =
				"YourDeviceDoesNotRespondForYourRequestCommandContactServiceProviderCustomerSupport";
			break;
		case 2:
			var message =
				"YourDevicePowerHasLostPowerConnectionAndNowItsResumedSoYouWillBeLostSchedulesAtTheTimeSoRescheduleTheTimeForThoseSchedules";
			break;
	}
	return message;
};

export const geyser_maintenance_event = (data) => {
	switch (data) {
		// case "geyser_malfunc_err":
		//     var message= "YourDEVICE_NAMEHasSomeMalfunctionErrorSoCanNotTurnOnTheDeviceThisMayHappenDueToInvalidCurrentOutputLoadevelIssues"
		//     var id = 0
		//     break;
		// case "thermostat_malfunc_err":
		//     var message= "YourDEVICE_NAMEThermostatHasDetectedSomeElectricalFailureItDoesnHeatTheWaterPleaseServiceYourDEVICE_NAMEOtherwiseCanProceedSessions"
		//     var id = 1
		//     break;
		case "device_malfunc_err":
			var message =
				"YourSmartDEVICE_NAMEDeviceHasDetectedSomeMalfunctionErrorThisMayHappenDueToInvalidCurrentOutputLoadLevelIssues";
			var id = 2;
			break;
	}
	return message;
};
