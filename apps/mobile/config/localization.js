import LocalizedStrings from "react-native-localization";
import { DEVICE_NAME, APP_NAME } from "./theme";

export default LocalStrings = new LocalizedStrings({
	English: {
		// AnUpdateToSmartGeyserIsRequiredToContinue: `An update to Smart ${DEVICE_NAME} is required to continue.`, // duplicate
		geyserInfo: `${DEVICE_NAME} Info`,
		GeyserAdmin: `${DEVICE_NAME} Admin`,
		deviceName: `${DEVICE_NAME} Device Name`,
		English: {
			// AnUpdateToSmartGeyserIsRequiredToContinue: `An update to Smart ${DEVICE_NAME} is required to continue.`, // duplicate
			geyserInfo: `${DEVICE_NAME} Info`,
			GeyserAdmin: `${DEVICE_NAME} Admin`,
			deviceName: `${DEVICE_NAME} Device Name`,
			maintenanceDescription: `By clicking "RECOVER NOW",${DEVICE_NAME} will proceed to turn your AC back ON despite any malfunctions or recovery done. Proceeding to recover without maintenance leads to potential product damage. It is advised to recover only after maintenance.`,
			qRPrivateMessage: `This QR code is confidential, sharing it enables others to scan it using their smart ${DEVICE_NAME} camera to add the device.`,
			flowsessionDurationValueInUnits: `Duration value for ${DEVICE_NAME} flow session, specified in units.`, // not in use
			flowSessionDurationPageDescription: `Setting the ${DEVICE_NAME} Auto ON Temperature limit will update the device with the specified value. You will receive notifications when the limit is reached. Please ensure that the input value falls within the range of 23 to 35.`, // not in use
			AutoONOFFTemperatureDescription: `Configuring the ${DEVICE_NAME} Auto ON/OFF Temperature limit will update the device with the specified value. `,
			geyserONDurationEmpty: `${DEVICE_NAME} ON duration field cannot be empty`, // not in use
			minGeyserONDuration: `${DEVICE_NAME} ON duration must be less than 60 Minutes`, // not in use
			maxGeyserONDuration: `${DEVICE_NAME} ON duration must more than 0 Minute`, // not in use
			geyserONDurationMustBe: `${DEVICE_NAME} ON duration must be a number`, // not in use
			defaultGeyserOnDuration: `Default ${DEVICE_NAME} ON duration (Minutes)`, // not in use
			AnUpdateToSmartGeyserIsRequiredToContinue: `An update to Smart ${DEVICE_NAME} is required to continue.`,
			geyserHeating: `${DEVICE_NAME}`, // not in use
			selectGeyserHeatingDuration: `select ${DEVICE_NAME} heating duration`, // not in use
			geyserHeatingDuration: `${DEVICE_NAME} Duration`, // not in use
			resetAllScheduleDescription: `By clicking Reset all schedule your all current schedules for ${DEVICE_NAME} will be deleted`, // not in use
			exitSmaZer: `Exit ${APP_NAME}`,
			exitSmaZerDescription: `Are you sure you want to exit ${APP_NAME}?`,
			DoYouWantToRemoveYourGeyserAdminProvisioning: `Do you want to remove ${DEVICE_NAME} Admin provisions for the logged in account?`,
			geyserNotification: `${DEVICE_NAME} Notification`, // not in use
			geyserMaintenance: `${DEVICE_NAME} Maintenance`, // not in use
			RecoverYourGeyser: `Recover your ${DEVICE_NAME}`,
			ByClickingContinueTheWorkFlowYourGeyzerWillContinue: `By clicking continue the work flow, your ${DEVICE_NAME} will continue the working flow even though if the malfunction occurs.It may cause your product damage so,kindly service your ${DEVICE_NAME}.`, // not in use
			deviceRemovedOnwithoutConnection: `Removing ${DEVICE_NAME} device from application now won't reflect in settings. This ${DEVICE_NAME} device can be paired again by pressing it's power button for 5 seconds`,
			// PleaseCheckYourDeviceConnection: `Please check your device's connection. All values of ${DEVICE_NAME} data will be set as default.You can edit them from settings page`,

			ThereIssNoWaterInYourTankSoCanNotTurnOnYourDEVICE_NAMEAndThisAlsoWillAffectInYourDEVICE_NAMEScheduledTimes: `Your tank is currently empty, which means the ${DEVICE_NAME} cannot be turned on, and this will also impact the scheduled times for your ${DEVICE_NAME}.`, // not in use
			FromYourDEVICE_NAMEUsageMaximumWaterUsageVolumeHasBeenDetectedYouAreUsingAboveTheVolume: `Based on your ${DEVICE_NAME} usage, a maximum water usage volume has been detected, and it appears that you are exceeding the allowed volume.`, // not in use
			HighVoltageHasBeenDetectedFromYourDEVICE_NAMEPowerInputSoCanNotTurOnYourDEVICE_NAMEAndIfItContinuesThisAlsoWillAffectInYourDEVICE_NAMEScheduledTimes: `Elevated voltage levels have been detected in the power input of your ${DEVICE_NAME}, preventing it from turning on. If this continues, it may also impact the scheduled times for your ${DEVICE_NAME}.`,
			LowVoltageHasBeenDetectedFromYourDEVICE_NAMEPowerInputSoCanNotTurnOnYourDEVICE_NAMEAndIfItContinuesThisAlsoWillAffectInYourDEVICE_NAMEScheduledTimes: `Low voltage has been detected in the power input of your ${DEVICE_NAME}, which is preventing it from turning on. If this issue persists, it may also disrupt the scheduled times for your ${DEVICE_NAME}.`,
			HighCurrentHasBeenDetectedFromYourDEVICE_NAMEPowerInputSoCaNotTurnOnYourDEVICE_NAMEAndIfItContinuesThisAlsoWillAffectInYourDEVICE_NAMEScheduledTimes: `${DEVICE_NAME} detected excessive current in the power input and presented your appliance from turning ON. If this condition persists, it may affect the schedules set.`,
			YourDeviceHasSomeMalfunctionErrorCanTurnOneRelayCheckAndRecoverYourDevice: `Your AC had encountered a malfunction and ${DEVICE_NAME} cannot turn it back on without recovery. Please proceed with recovery steps before turning ON your AC`,
			AbnormalVoltageHasBeenDetectedFromYourDEVICE_NAMEPowerInput: `Unusual voltage levels have been identified in the power input of your ${DEVICE_NAME}.`,
			YourDEVICE_NAMEHasSomeMalfunctionErrorSoCanNotTurnOnTheDeviceThisMayHappenDueToInvalidCurrentOutputLoadevelIssues: `${DEVICE_NAME} detected a malfunction encountered by your AC and prevented it from turning ON. this could be related to invalid current or output load.`, // not in use
			YourDEVICE_NAMEThermostatHasDetectedSomeElectricalFailureItDoesnHeatTheWaterPleaseServiceYourDEVICE_NAMEOtherwiseCanProceedSessions: `The thermostat in your ${DEVICE_NAME} has detected an electrical failure, and it is unable to heat the water. Please arrange for servicing or repair of your ${DEVICE_NAME} as sessions cannot proceed until this issue is addressed.`, // not in use
			YourSmartDEVICE_NAMEDeviceHasDetectedSomeMalfunctionErrorThisMayHappenDueToInvalidCurrentOutputLoadLevelIssues: `Your smart ${DEVICE_NAME} device has detected a malfunction error, which may be a result of invalid current or output load level issues.`,
			// ByClickingOKAPPNAMEWillAutomaticallyTurnOnTheBluetooth: `By clicking OK ${APP_NAME} will automatically turn on the Bluetooth`, // duplicate
			VerifyingSmaZer: `Verifying  ${APP_NAME}...`,
			ZeroWillBeDefaultOnDurationOfYour: `Without duration, ${DEVICE_NAME} remains ON indefinitely`, // not in use
			allowCameraPermissionDes1: `App uses Camera to Pair device. It can enable under SETTINGS > PRIVACY & SECURITY > CAMERA > ${APP_NAME}`,
			ByClickingOKAPPNAMEWillAutomaticallyTurnOnTheBluetooth: `By clicking OK ${APP_NAME} will automatically turn ON the Bluetooth`,
			smConfigPoductTypeMismatch: `You are trying to pair {0} device with ${APP_NAME}, please try to pair with {0} Application`,
		},

		maintenanceDescription: `By clicking "RECOVER NOW",${DEVICE_NAME} will proceed to turn your AC back ON despite any malfunctions or recovery done. Proceeding to recover without maintenance leads to potential product damage. It is advised to recover only after maintenance.`,
		qRPrivateMessage: `This QR code is confidential, sharing it enables others to scan it using their smart ${DEVICE_NAME} camera to add the device.`,
		flowsessionDurationValueInUnits: `Duration value for ${DEVICE_NAME} flow session, specified in units.`, // not in use
		flowSessionDurationPageDescription: `Setting the ${DEVICE_NAME} Auto ON Temperature limit will update the device with the specified value. You will receive notifications when the limit is reached. Please ensure that the input value falls within the range of 23 to 35.`, // not in use
		AutoONOFFTemperatureDescription: `Configuring the ${DEVICE_NAME} Auto ON/OFF Temperature limit will update the device with the specified value. `,
		geyserONDurationEmpty: `${DEVICE_NAME} ON duration field cannot be empty`, // not in use
		minGeyserONDuration: `${DEVICE_NAME} ON duration must be less than 60 Minutes`, // not in use
		maxGeyserONDuration: `${DEVICE_NAME} ON duration must more than 0 Minute`, // not in use
		geyserONDurationMustBe: `${DEVICE_NAME} ON duration must be a number`, // not in use
		defaultGeyserOnDuration: `Default ${DEVICE_NAME} ON duration (Minutes)`, // not in use
		AnUpdateToSmartGeyserIsRequiredToContinue: `An update to Smart ${DEVICE_NAME} is required to continue.`,
		geyserHeating: `${DEVICE_NAME}`, // not in use
		selectGeyserHeatingDuration: `select ${DEVICE_NAME} heating duration`, // not in use
		geyserHeatingDuration: `${DEVICE_NAME} Duration`, // not in use
		resetAllScheduleDescription: `By clicking Reset all schedule your all current schedules for ${DEVICE_NAME} will be deleted`, // not in use
		exitSmaZer: `Exit ${APP_NAME}`,
		Logout: `Logout!`,
		LogoutDescription: `Your account has been logged in from another device. You've been logged out to keep your account secure`,
		exitSmaZerDescription: `Are you sure you want to exit ${APP_NAME}?`,
		DoYouWantToRemoveYourGeyserAdminProvisioning: `Do you want to remove ${DEVICE_NAME} Admin provisions for the logged in account?`,
		geyserNotification: `${DEVICE_NAME} Notification`, // not in use
		geyserMaintenance: `${DEVICE_NAME} Maintenance`, // not in use
		RecoverYourGeyser: `Recover your ${DEVICE_NAME}`,
		ByClickingContinueTheWorkFlowYourGeyzerWillContinue: `By clicking continue the work flow, your ${DEVICE_NAME} will continue the working flow even though if the malfunction occurs.It may cause your product damage so,kindly service your ${DEVICE_NAME}.`, // not in use
		deviceRemovedOnwithoutConnection: `Removing ${DEVICE_NAME} device from application now won't reflect in settings. This ${DEVICE_NAME} device can be paired again by pressing it's power button for 5 seconds`,
		PleaseCheckYourDeviceConnection: `All values of ${DEVICE_NAME} data will be set as default.You can edit them from settings page`,
		ThereIssNoWaterInYourTankSoCanNotTurnOnYourDEVICE_NAMEAndThisAlsoWillAffectInYourDEVICE_NAMEScheduledTimes: `Your tank is currently empty, which means the ${DEVICE_NAME} cannot be turned on, and this will also impact the scheduled times for your ${DEVICE_NAME}.`, // not in use
		FromYourDEVICE_NAMEUsageMaximumWaterUsageVolumeHasBeenDetectedYouAreUsingAboveTheVolume: `Based on your ${DEVICE_NAME} usage, a maximum water usage volume has been detected, and it appears that you are exceeding the allowed volume.`, // not in use
		HighVoltageHasBeenDetectedFromYourDEVICE_NAMEPowerInputSoCanNotTurOnYourDEVICE_NAMEAndIfItContinuesThisAlsoWillAffectInYourDEVICE_NAMEScheduledTimes: `Elevated voltage levels have been detected in the power input of your ${DEVICE_NAME}, preventing it from turning on. If this continues, it may also impact the scheduled times for your ${DEVICE_NAME}.`,
		LowVoltageHasBeenDetectedFromYourDEVICE_NAMEPowerInputSoCanNotTurnOnYourDEVICE_NAMEAndIfItContinuesThisAlsoWillAffectInYourDEVICE_NAMEScheduledTimes: `Low voltage has been detected in the power input of your ${DEVICE_NAME}, which is preventing it from turning on. If this issue persists, it may also disrupt the scheduled times for your ${DEVICE_NAME}.`,
		HighCurrentHasBeenDetectedFromYourDEVICE_NAMEPowerInputSoCaNotTurnOnYourDEVICE_NAMEAndIfItContinuesThisAlsoWillAffectInYourDEVICE_NAMEScheduledTimes: `${DEVICE_NAME} detected excessive current in the power input and presented your AC from turning ON. If this condition persists, it may affect the schedules set.`,
		YourDeviceHasSomeMalfunctionErrorCanTurnOneRelayCheckAndRecoverYourDevice: `Your AC had encountered a malfunction and ${DEVICE_NAME} cannot turn it back on without recovery. Please proceed with recovery steps before turning ON your AC`,
		AbnormalVoltageHasBeenDetectedFromYourDEVICE_NAMEPowerInput: `Unusual voltage levels have been identified in the power input of your ${DEVICE_NAME}.`,
		YourDEVICE_NAMEHasSomeMalfunctionErrorSoCanNotTurnOnTheDeviceThisMayHappenDueToInvalidCurrentOutputLoadevelIssues: `${DEVICE_NAME} detected a malfunction encountered by your AC and prevented it from turning ON. this could be related to invalid current or output load.`, // not in use
		YourDEVICE_NAMEThermostatHasDetectedSomeElectricalFailureItDoesnHeatTheWaterPleaseServiceYourDEVICE_NAMEOtherwiseCanProceedSessions: `The thermostat in your ${DEVICE_NAME} has detected an electrical failure, and it is unable to heat the water. Please arrange for servicing or repair of your ${DEVICE_NAME} as sessions cannot proceed until this issue is addressed.`, // not in use
		YourSmartDEVICE_NAMEDeviceHasDetectedSomeMalfunctionErrorThisMayHappenDueToInvalidCurrentOutputLoadLevelIssues: `Your smart ${DEVICE_NAME} device has detected a malfunction error, which may be a result of invalid current or output load level issues.`,
		// ByClickingOKAPPNAMEWillAutomaticallyTurnOnTheBluetooth: `By clicking OK ${APP_NAME} will automatically turn on the Bluetooth`, // duplicate
		VerifyingSmaZer: `Verifying  ${APP_NAME}...`,
		ZeroWillBeDefaultOnDurationOfYour: `Without duration, ${DEVICE_NAME} remains ON indefinitely`, // not in use
		allowCameraPermissionDes1: `App uses Camera to Pair device. It can enable under SETTINGS > PRIVACY & SECURITY > CAMERA > ${APP_NAME}`,
		ByClickingOKAPPNAMEWillAutomaticallyTurnOnTheBluetooth: `By clicking OK ${APP_NAME} will automatically turn ON the Bluetooth`,
		smConfigPoductTypeMismatch: `You are trying to pair {0} device with ${APP_NAME}, please try to pair with {0} Application`,

		// newly added
		ChooseYourDevice: "Choose your device based on the installation requirements.",
	},

	Tamil: {
		qRPrivateMessage: `இந்த QR குறியீடு ரகசியமானது, இதைப் பகிர்வதன் மூலம் மற்றவர்கள் தங்கள் ஸ்மார்ட் ${DEVICE_NAME} கேமராவைப் பயன்படுத்தி அதை ஸ்கேன் செய்து சாதனத்தைச் சேர்க்க முடியும்.`,
		geyserInfo: `${DEVICE_NAME} தகவல்`,

		DoYouWantToRemoveYourGeyserAdminProvisioning:
			"உள்நுழைந்த கணக்கிற்கான ${DEVICE_NAME} நிர்வாக விதிகளை அகற்ற விரும்புகிறீர்களா?",
		smConfigPoductTypeMismatch: `நீங்கள் ${APP_NAME} உடன் {0} சாதனத்தை இணைக்க முயற்சிக்கிறீர்கள், தயவுசெய்து {0} பயன்பாட்டுடன் இணைக்க முயற்சிக்கவும்`,
		ByClickingOKAPPNAMEWillAutomaticallyTurnOnTheBluetooth: `சரி என்பதைக் கிளிக் செய்வதன் மூலம் ${APP_NAME} தானாகவே புளூடூத்தை இயக்கும்`,
		AnUpdateToSmartGeyserIsRequiredToContinue: `தொடர்வதற்கு Smart ${DEVICE_NAME} இல் புதுப்பித்தல் தேவை.`,
		ZeroWillBeDefaultDurationOfYour: `பூஜ்ஜியம் என்பது உங்கள் ${DEVICE_NAME} இன் இயல்புநிலை காலமாகும்`,
		deviceName: `${DEVICE_NAME} சாதனத்தின் பெயர்`,
		ZeroWillBeDefaultOnDurationOfYour: `காலம் இல்லாமல், ${DEVICE_NAME} காலவரையின்றி இயக்கத்தில் இருக்கும்`,
		AnUpdateToSmartGeyserIsRequiredToContinue: `தொடர்வதற்கு Smart ${DEVICE_NAME} இல் புதுப்பித்தல் தேவை.`,
		AutoONOFFTemperatureDescription: `${DEVICE_NAME} ஐ தானாக ஆன்/ஆஃப் வெப்பநிலை வரம்பை அமைப்பதன் மூலம், உள்ளிட்ட மதிப்புடன் சாதனம் புதுப்பிக்கப்படும்.`,
		exitSmaZer: `${APP_NAME} இல் இருந்து வெளியேறு`,
		exitSmaZerDescription: `நீங்கள் ${APP_NAME} இலிருந்து நிச்சயமாக வெளியேற விரும்புகிறீர்களா?`,
		ByClickingContinueTheWorkFlowYourGeyzerWillContinue: `பணி ஓட்டத்தைத் தொடரவும் என்பதைக் கிளிக் செய்வதன் மூலம், செயலிழப்பு ஏற்பட்டாலும், உங்கள் ${DEVICE_NAME} இயங்கும் செயல்பாட்டைத் தொடரும். இது உங்கள் தயாரிப்புக்கு சேதத்தை ஏற்படுத்தக்கூடும், எனவே உங்கள் ${DEVICE_NAME}க்கு சேவை செய்யவும்.`,
		deviceRemovedOnwithoutConnection: `இப்போது பயன்பாட்டிலிருந்து ${DEVICE_NAME} சாதனத்தை அகற்றுவது அமைப்புகளில் பிரதிபலிக்காது. இந்த ${DEVICE_NAME} சாதனத்தின் பவர் பட்டனை 5 வினாடிகளுக்கு அழுத்துவதன் மூலம் மீண்டும் இணைக்க முடியும்`,
		PleaseCheckYourDeviceConnection: `உங்கள் சாதன இணைப்பைச் சரிபார்க்கவும்!. எல்லா ${DEVICE_NAME} தரவும் இயல்புநிலை மதிப்பாக அமைக்கப்படும், நீங்கள் மாற்ற விரும்பினால், அதை அமைப்புகள் பக்கத்திலிருந்து மாற்றலாம்`,
		ThereIssNoWaterInYourTankSoCanNotTurnOnYourDEVICE_NAMEAndThisAlsoWillAffectInYourDEVICE_NAMEScheduledTimes: `உங்கள் டேங்கில் தண்ணீர் இல்லை, எனவே உங்கள் ${DEVICE_NAME}ஐ ஆன் செய்ய முடியாது, மேலும் இது உங்களின் ${DEVICE_NAME} திட்டமிடப்பட்ட நேரத்திலும் பாதிக்கப்படும்.`,
		FromYourDEVICE_NAMEUsageMaximumWaterUsageVolumeHasBeenDetectedYouAreUsingAboveTheVolume: `உங்கள் ${DEVICE_NAME} உபயோகத்திலிருந்து, வால்யூமிற்கு மேல் நீங்கள் பயன்படுத்தும் அதிகபட்ச நீர் உபயோகத்தின் அளவு கண்டறியப்பட்டது.`,
		HighVoltageHasBeenDetectedFromYourDEVICE_NAMEPowerInputSoCanNotTurOnYourDEVICE_NAMEAndIfItContinuesThisAlsoWillAffectInYourDEVICE_NAMEScheduledTimes: `உங்கள் ${DEVICE_NAME} பவர் உள்ளீட்டில் உயர் மின்னழுத்தம் கண்டறியப்பட்டுள்ளது, எனவே உங்கள் ${DEVICE_NAME}ஐ இயக்க முடியாது, மேலும் இது தொடர்ந்தால் உங்கள் ${DEVICE_NAME} திட்டமிடப்பட்ட நேரத்திலும் இது பாதிக்கப்படும்.`,
		LowVoltageHasBeenDetectedFromYourDEVICE_NAMEPowerInputSoCanNotTurnOnYourDEVICE_NAMEAndIfItContinuesThisAlsoWillAffectInYourDEVICE_NAMEScheduledTimes: `உங்கள் ${DEVICE_NAME} பவர் உள்ளீட்டில் குறைந்த மின்னழுத்தம் கண்டறியப்பட்டுள்ளது, எனவே உங்கள் ${DEVICE_NAME}ஐ ஆன் செய்ய முடியாது மேலும் இது தொடர்ந்தால் ${DEVICE_NAME} திட்டமிடப்பட்ட நேரத்திலும் இது பாதிக்கப்படும்.`,
		HighCurrentHasBeenDetectedFromYourDEVICE_NAMEPowerInputSoCaNotTurnOnYourDEVICE_NAMEAndIfItContinuesThisAlsoWillAffectInYourDEVICE_NAMEScheduledTimes: `உங்கள் ${DEVICE_NAME} பவர் உள்ளீட்டில் அதிக மின்னோட்டம் கண்டறியப்பட்டுள்ளது, எனவே உங்கள் ${DEVICE_NAME}ஐ இயக்க முடியாது, மேலும் இது தொடர்ந்தால் ${DEVICE_NAME} திட்டமிடப்பட்ட நேரத்திலும் இது பாதிக்கப்படும்.`,
		AbnormalVoltageHasBeenDetectedFromYourDEVICE_NAMEPowerInput: `உங்கள் ${DEVICE_NAME} பவர் உள்ளீட்டில் அசாதாரண மின்னழுத்தம் கண்டறியப்பட்டது.`,
		YourDEVICE_NAMEHasSomeMalfunctionErrorSoCanNotTurnOnTheDeviceThisMayHappenDueToInvalidCurrentOutputLoadevelIssues: `உங்கள் ${DEVICE_NAME} இல் சில செயலிழப்புப் பிழை உள்ளது, எனவே சாதனத்தை இயக்க முடியாது. இது தவறான மின்னோட்டம்/வெளியீட்டு ஏற்ற நிலைச் சிக்கல்களால் நிகழலாம்.`,
		YourDEVICE_NAMEThermostatHasDetectedSomeElectricalFailureItDoesnHeatTheWaterPleaseServiceYourDEVICE_NAMEOtherwiseCanProceedSessions: `உங்கள் ${DEVICE_NAME} தெர்மோஸ்டாட் சில மின் செயலிழப்பைக் கண்டறிந்துள்ளது. அது தண்ணீரைச் சூடாக்கவில்லை, உங்கள் ${DEVICE_NAME}க்கு சேவை செய்யவும், இல்லையெனில் அமர்வுகளைத் தொடர முடியாது.`,
		YourSmartDEVICE_NAMEDeviceHasDetectedSomeMalfunctionErrorThisMayHappenDueToInvalidCurrentOutputLoadLevelIssues: `உங்கள் ஸ்மார்ட் ${DEVICE_NAME} சாதனம் சில செயலிழப்புப் பிழையைக் கண்டறிந்துள்ளது. இது தவறான மின்னோட்டம்/வெளியீட்டு ஏற்ற நிலைச் சிக்கல்களால் நிகழலாம்`,
		ByClickingOKAPPNAMEWillAutomaticallyTurnOnTheBluetooth: `சரி என்பதைக் கிளிக் செய்வதன் மூலம் ${APP_NAME} தானாகவே புளூடூத்தை இயக்கும்`,
		VerifyingSmaZer: `${APP_NAME}ஐச் சரிபார்க்கிறது...`,
		allowCameraPermissionDes1: `சாதனத்தை இணைக்க கேமராவை ஆப்ஸ் பயன்படுத்துகிறது. இது அமைப்புகள் > தனியுரிமை & பாதுகாப்பு > கேமராவின் கீழ் இயக்க முடியும் > ${APP_NAME}`,
	},

	Malayalam: {
		qRPrivateMessage: `ഈ QR കോഡ് രഹസ്യാത്മകമാണ്, ഇത് പങ്കിടുന്നത് മറ്റുള്ളവരെ അവരുടെ സ്മാർട്ട് ${DEVICE_NAME} ക്യാമറ ഉപയോഗിച്ച് ഉപകരണം ചേർക്കുന്നതിന് ഇത് സ്‌കാൻ ചെയ്യാൻ പ്രാപ്‌തമാക്കുന്നു.`,
		geyserInfo: `${DEVICE_NAME} വിവരം`,

		DoYouWantToRemoveYourGeyserAdminProvisioning:
			"ലോഗിൻ ചെയ്‌ത അക്കൗണ്ടിനായുള്ള ${DEVICE_NAME} അഡ്‌മിൻ വ്യവസ്ഥകൾ നീക്കംചെയ്യാൻ നിങ്ങൾ ആഗ്രഹിക്കുന്നുണ്ടോ?",
		ZeroWillBeDefaultDurationOfYour: `പൂജ്യം നിങ്ങളുടെ ${DEVICE_NAME}-ന്റെ ഡിഫോൾട്ട് ദൈർഘ്യമായിരിക്കും`,
		ZeroWillBeDefaultOnDurationOfYour: `കാലാവധി ഇല്ലാതെ, ${DEVICE_NAME} അനിശ്ചിതമായി ഓണായി തുടരുന്നു`,
		AnUpdateToSmartGeyserIsRequiredToContinue: `തുടരുന്നതിന് Smart ${DEVICE_NAME}-ലേക്ക് ഒരു അപ്‌ഡേറ്റ് ആവശ്യമാണ്.`,
		AutoONOFFTemperatureDescription: `${DEVICE_NAME} ഓട്ടോ ഓൺ/ഓഫ് താപനില പരിധി സജ്ജീകരിക്കുന്നതിലൂടെ, നൽകിയ മൂല്യം ഉപയോഗിച്ച് ഉപകരണം അപ്‌ഡേറ്റ് ചെയ്യും.`,
		exitSmaZer: `${APP_NAME}-ൽ നിന്ന് പുറത്തുകടക്കുക`,
		exitSmaZerDescription: `നിങ്ങൾക്ക് ${APP_NAME}-ൽ നിന്ന് പുറത്തുകടക്കാൻ താൽപ്പര്യമുണ്ടെന്ന് ഉറപ്പാണോ`,
		ByClickingContinueTheWorkFlowYourGeyzerWillContinue: `വർക്ക് ഫ്ലോ തുടരുക ക്ലിക്കുചെയ്യുന്നതിലൂടെ, തകരാർ സംഭവിച്ചാലും നിങ്ങളുടെ ${DEVICE_NAME} പ്രവർത്തിക്കുന്ന ഫ്ലോ തുടരും. ഇത് നിങ്ങളുടെ ഉൽപ്പന്നത്തിന് കേടുപാടുകൾ വരുത്തിയേക്കാം, അതിനാൽ ദയവായി നിങ്ങളുടെ ${DEVICE_NAME} എന്ന ഉപകരണത്തിന് സേവനം നൽകുക.`,
		deviceRemovedOnwithoutConnection: `ഇപ്പോൾ അപ്ലിക്കേഷനിൽ നിന്ന് ${DEVICE_NAME} ഉപകരണം നീക്കംചെയ്യുന്നത് ക്രമീകരണങ്ങളിൽ പ്രതിഫലിക്കില്ല. ഈ ${DEVICE_NAME} ഉപകരണത്തിൻ്റെ പവർ ബട്ടൺ 5 സെക്കൻഡ് അമർത്തി വീണ്ടും ജോടിയാക്കാനാകും`,
		PleaseCheckYourDeviceConnection: `നിങ്ങളുടെ ഉപകരണ കണക്ഷൻ പരിശോധിക്കുക!. എല്ലാ ${DEVICE_NAME} ഡാറ്റയും ഡിഫോൾട്ട് മൂല്യമായി സജ്ജീകരിക്കും, നിങ്ങൾക്ക് മാറ്റണമെങ്കിൽ, ക്രമീകരണ പേജിൽ നിന്ന് അത് മാറ്റാവുന്നതാണ്`,
		ThereIssNoWaterInYourTankSoCanNotTurnOnYourDEVICE_NAMEAndThisAlsoWillAffectInYourDEVICE_NAMEScheduledTimes: `നിങ്ങളുടെ ടാങ്കിൽ വെള്ളമില്ല, അതിനാൽ നിങ്ങളുടെ ${DEVICE_NAME} ഓണാക്കാൻ കഴിയില്ല, ഇത് നിങ്ങളുടെ ${DEVICE_NAME} ഷെഡ്യൂൾ ചെയ്ത സമയത്തെയും ബാധിക്കും.`,
		FromYourDEVICE_NAMEUsageMaximumWaterUsageVolumeHasBeenDetectedYouAreUsingAboveTheVolume: `നിങ്ങളുടെ ${DEVICE_NAME} ഉപയോഗത്തിൽ നിന്ന്, വോളിയത്തിന് മുകളിൽ നിങ്ങൾ ഉപയോഗിക്കുന്ന ജലത്തിന്റെ പരമാവധി അളവ് കണ്ടെത്തി.`,
		HighVoltageHasBeenDetectedFromYourDEVICE_NAMEPowerInputSoCanNotTurOnYourDEVICE_NAMEAndIfItContinuesThisAlsoWillAffectInYourDEVICE_NAMEScheduledTimes: `നിങ്ങളുടെ ${DEVICE_NAME} പവർ ഇൻപുട്ടിൽ നിന്ന് ഉയർന്ന വോൾട്ടേജ് കണ്ടെത്തി, അതിനാൽ നിങ്ങളുടെ ${DEVICE_NAME} ഓണാക്കാൻ കഴിയില്ല, ഇത് തുടർന്നാൽ നിങ്ങളുടെ ${DEVICE_NAME} ഷെഡ്യൂൾ ചെയ്ത സമയത്തെയും ഇത് ബാധിക്കും.`,
		LowVoltageHasBeenDetectedFromYourDEVICE_NAMEPowerInputSoCanNotTurnOnYourDEVICE_NAMEAndIfItContinuesThisAlsoWillAffectInYourDEVICE_NAMEScheduledTimes: `നിങ്ങളുടെ ${DEVICE_NAME} പവർ ഇൻപുട്ടിൽ നിന്ന് കുറഞ്ഞ വോൾട്ടേജ് കണ്ടെത്തി, അതിനാൽ നിങ്ങളുടെ ${DEVICE_NAME} ഓണാക്കാൻ കഴിയില്ല, ഇത് തുടർന്നാൽ ഇത് നിങ്ങളുടെ ${DEVICE_NAME} ഷെഡ്യൂൾ ചെയ്ത സമയത്തെയും ബാധിക്കും.`,
		HighCurrentHasBeenDetectedFromYourDEVICE_NAMEPowerInputSoCaNotTurnOnYourDEVICE_NAMEAndIfItContinuesThisAlsoWillAffectInYourDEVICE_NAMEScheduledTimes: `നിങ്ങളുടെ ${DEVICE_NAME} പവർ ഇൻപുട്ടിൽ നിന്ന് ഉയർന്ന കറന്റ് കണ്ടെത്തിയിരിക്കുന്നു, അതിനാൽ നിങ്ങളുടെ ${DEVICE_NAME} ഓണാക്കാൻ കഴിയില്ല, ഇത് തുടർന്നാൽ ഇത് നിങ്ങളുടെ ${DEVICE_NAME} ഷെഡ്യൂൾ ചെയ്ത സമയത്തെയും ബാധിക്കും.`,
		AbnormalVoltageHasBeenDetectedFromYourDEVICE_NAMEPowerInput: `നിങ്ങളുടെ ${DEVICE_NAME} പവർ ഇൻപുട്ടിൽ നിന്ന് അസാധാരണമായ വോൾട്ടേജ് കണ്ടെത്തി.`,
		YourDEVICE_NAMEHasSomeMalfunctionErrorSoCanNotTurnOnTheDeviceThisMayHappenDueToInvalidCurrentOutputLoadevelIssues: `നിങ്ങളുടെ ${DEVICE_NAME}-ന് ചില തകരാറുകൾ ഉണ്ട്, അതിനാൽ ഉപകരണം ഓണാക്കാൻ കഴിയില്ല. അസാധുവായ നിലവിലെ/ഔട്ട്‌പുട്ട് ലോഡ് ലെവൽ പ്രശ്‌നങ്ങൾ കാരണം ഇത് സംഭവിക്കാം.`,
		YourDEVICE_NAMEThermostatHasDetectedSomeElectricalFailureItDoesnHeatTheWaterPleaseServiceYourDEVICE_NAMEOtherwiseCanProceedSessions: `നിങ്ങളുടെ ${DEVICE_NAME} തെർമോസ്റ്റാറ്റ് ചില വൈദ്യുത തകരാർ കണ്ടെത്തി. ഇത് വെള്ളം ചൂടാക്കുന്നില്ല, ദയവായി നിങ്ങളുടെ ${DEVICE_NAME} എന്നതിന് സേവനം നൽകുക, അല്ലാത്തപക്ഷം സെഷനുകൾ തുടരാനാവില്ല.`,
		YourSmartDEVICE_NAMEDeviceHasDetectedSomeMalfunctionErrorThisMayHappenDueToInvalidCurrentOutputLoadLevelIssues: `നിങ്ങളുടെ സ്‌മാർട്ട് ${DEVICE_NAME} ഉപകരണം ചില തകരാർ പിശക് കണ്ടെത്തി. അസാധുവായ നിലവിലെ/ഔട്ട്‌പുട്ട് ലോഡ് ലെവൽ പ്രശ്‌നങ്ങൾ കാരണം ഇത് സംഭവിക്കാം`,
		ByClickingOKAPPNAMEWillAutomaticallyTurnOnTheBluetooth: `ശരി ക്ലിക്കുചെയ്യുന്നതിലൂടെ ${APP_NAME} സ്വയമേവ ബ്ലൂടൂത്ത് ഓണാക്കും`,
		VerifyingSmaZer: `${APP_NAME} പരിശോധിക്കുന്നു...`,
		allowCameraPermissionDes1: `ആപ്പ് ക്യാമറ ടു പെയർ ഉപകരണം ഉപയോഗിക്കുന്നു. ഇതിന് ക്രമീകരണങ്ങൾ > സ്വകാര്യതയും സുരക്ഷയും > ക്യാമറ എന്നതിന് കീഴിൽ പ്രവർത്തനക്ഷമമാക്കാനാകും > ${APP_NAME}`,
		deviceName: `${DEVICE_NAME} ഉപകരണത്തിന്റെ പേര്`,
		ByClickingOKAPPNAMEWillAutomaticallyTurnOnTheBluetooth: `ശരി ക്ലിക്കുചെയ്യുന്നതിലൂടെ ${APP_NAME} സ്വയമേവ ബ്ലൂടൂത്ത് ഓണാക്കും`,
		smConfigPoductTypeMismatch: `നിങ്ങൾ ${APP_NAME}-മായി {0} ഉപകരണം ജോടിയാക്കാൻ ശ്രമിക്കുന്നു, ദയവായി {0} ആപ്ലിക്കേഷനുമായി ജോടിയാക്കാൻ ശ്രമിക്കുക`,
	},

	Telugu: {
		qRPrivateMessage: `ఈ QR కోడ్ గోప్యమైనది, దీన్ని భాగస్వామ్యం చేయడం వలన పరికరాన్ని జోడించడానికి ఇతరులు తమ స్మార్ట్ ${DEVICE_NAME} కెమెరాను ఉపయోగించి దీన్ని స్కాన్ చేయగలరు.`,
		geyserInfo: `${DEVICE_NAME} సమాచారం`,

		DoYouWantToRemoveYourGeyserAdminProvisioning:
			"మీరు లాగిన్ చేసిన ఖాతా కోసం ${DEVICE_NAME} నిర్వాహక నిబంధనలను తీసివేయాలనుకుంటున్నారా?",
		ZeroWillBeDefaultDurationOfYour: `జీరో అనేది మీ ${DEVICE_NAME}కి డిఫాల్ట్ వ్యవధి అవుతుంది.`,
		deviceName: `${DEVICE_NAME} పరికరం పేరు`,
		ZeroWillBeDefaultOnDurationOfYour: `వ్యవధి లేకుండా, ${DEVICE_NAME} నిరవధికంగా ఆన్‌లో ఉంటుంది`,
		AutoONOFFTemperatureDescription: `${DEVICE_NAME} ఉష్ణోగ్రత పరిమితిని స్వయంచాలకంగా ఆన్/ఆఫ్ సెట్ చేయడం ద్వారా, పరికరం నమోదు చేయబడిన విలువతో నవీకరించబడుతుంది.`,
		exitSmaZer: `${APP_NAME} నుండి నిష్క్రమించండి`,
		exitSmaZerDescription: `మీరు ఖచ్చితంగా ${APP_NAME} నుండి నిష్క్రమించాలనుకుంటున్నారా`,
		ByClickingContinueTheWorkFlowYourGeyzerWillContinue: `వర్క్ ఫ్లోను కొనసాగించు క్లిక్ చేయడం ద్వారా, మీ ${DEVICE_NAME} పని చేయడాన్ని కొనసాగిస్తుంది, ఒకవేళ లోపం సంభవించినప్పటికీ. ఇది మీ ఉత్పత్తికి నష్టం కలిగించవచ్చు కాబట్టి, దయచేసి మీ ${DEVICE_NAME}కి సేవ చేయండి.`,
		deviceRemovedOnwithoutConnection: `ఇప్పుడు అప్లికేషన్ నుండి ${DEVICE_NAME} పరికరాన్ని తీసివేయడం సెట్టింగ్‌లలో ప్రతిబింబించదు. ఈ ${DEVICE_NAME} పరికరాన్ని దాని పవర్ బటన్‌ను 5 సెకన్ల పాటు నొక్కడం ద్వారా మళ్లీ జత చేయవచ్చు`,
		PleaseCheckYourDeviceConnection: `దయచేసి మీ పరికర కనెక్షన్ని తనిఖీ చేయండి!. మొత్తం ${DEVICE_NAME} డేటా డిఫాల్ట్ విలువగా సెట్ చేయబడుతుంది, మీరు మార్చాలనుకుంటే, మీరు సెట్టింగ్ల పేజీ నుండి మార్చవచ్చు`,
		ThereIssNoWaterInYourTankSoCanNotTurnOnYourDEVICE_NAMEAndThisAlsoWillAffectInYourDEVICE_NAMEScheduledTimes: `మీ ట్యాంక్‌లో నీరు లేదు, కాబట్టి మీ ${DEVICE_NAME}ని ఆన్ చేయలేరు మరియు ఇది మీ ${DEVICE_NAME} షెడ్యూల్ చేసిన సమయాల్లో కూడా ప్రభావం చూపుతుంది.`,
		FromYourDEVICE_NAMEUsageMaximumWaterUsageVolumeHasBeenDetectedYouAreUsingAboveTheVolume: `మీ ${DEVICE_NAME} వినియోగం నుండి, మీరు వాల్యూమ్ కంటే ఎక్కువగా ఉపయోగిస్తున్న నీటి గరిష్ట పరిమాణం గుర్తించబడింది.`,
		HighVoltageHasBeenDetectedFromYourDEVICE_NAMEPowerInputSoCanNotTurOnYourDEVICE_NAMEAndIfItContinuesThisAlsoWillAffectInYourDEVICE_NAMEScheduledTimes: `మీ ${DEVICE_NAME} పవర్ ఇన్‌పుట్ నుండి అధిక వోల్టేజ్ కనుగొనబడింది, కాబట్టి మీ ${DEVICE_NAME}ని ఆన్ చేయడం సాధ్యపడదు మరియు ఇది కొనసాగితే ఇది మీ ${DEVICE_NAME} షెడ్యూల్ చేసిన సమయాల్లో కూడా ప్రభావం చూపుతుంది.`,
		LowVoltageHasBeenDetectedFromYourDEVICE_NAMEPowerInputSoCanNotTurnOnYourDEVICE_NAMEAndIfItContinuesThisAlsoWillAffectInYourDEVICE_NAMEScheduledTimes: `మీ ${DEVICE_NAME} పవర్ ఇన్‌పుట్ నుండి తక్కువ వోల్టేజ్ కనుగొనబడింది, కాబట్టి మీ ${DEVICE_NAME}ని ఆన్ చేయలేరు మరియు ఇది కొనసాగితే ఇది మీ ${DEVICE_NAME} షెడ్యూల్ చేసిన సమయాల్లో కూడా ప్రభావం చూపుతుంది.`,
		HighCurrentHasBeenDetectedFromYourDEVICE_NAMEPowerInputSoCaNotTurnOnYourDEVICE_NAMEAndIfItContinuesThisAlsoWillAffectInYourDEVICE_NAMEScheduledTimes: `మీ ${DEVICE_NAME} పవర్ ఇన్‌పుట్ నుండి అధిక కరెంట్ కనుగొనబడింది, కాబట్టి మీ ${DEVICE_NAME}ని ఆన్ చేయలేరు మరియు ఇది కొనసాగితే ఇది మీ ${DEVICE_NAME} షెడ్యూల్ చేసిన సమయాల్లో కూడా ప్రభావం చూపుతుంది.`,
		AbnormalVoltageHasBeenDetectedFromYourDEVICE_NAMEPowerInput: `మీ ${DEVICE_NAME} పవర్ ఇన్‌పుట్ నుండి అసాధారణ వోల్టేజ్ కనుగొనబడింది.`,
		YourDEVICE_NAMEHasSomeMalfunctionErrorSoCanNotTurnOnTheDeviceThisMayHappenDueToInvalidCurrentOutputLoadevelIssues: `మీ ${DEVICE_NAME}లో కొంత లోపం ఉంది, కాబట్టి పరికరాన్ని ఆన్ చేయడం సాధ్యపడదు. ఇది చెల్లని కరెంట్/అవుట్‌పుట్ లోడ్ స్థాయి సమస్యల కారణంగా జరగవచ్చు.`,
		YourDEVICE_NAMEThermostatHasDetectedSomeElectricalFailureItDoesnHeatTheWaterPleaseServiceYourDEVICE_NAMEOtherwiseCanProceedSessions: `మీ ${DEVICE_NAME} థర్మోస్టాట్ కొంత విద్యుత్ వైఫల్యాన్ని గుర్తించింది. ఇది నీటిని వేడి చేయదు, దయచేసి మీ ${DEVICE_NAME}కి సేవ చేయండి, లేకుంటే సెషన్‌లను కొనసాగించలేరు.`,
		YourSmartDEVICE_NAMEDeviceHasDetectedSomeMalfunctionErrorThisMayHappenDueToInvalidCurrentOutputLoadLevelIssues: `మీ స్మార్ట్ ${DEVICE_NAME} పరికరం కొంత లోపం లోపం ఉన్నట్లు గుర్తించింది. ఇది చెల్లని కరెంట్/అవుట్‌పుట్ లోడ్ స్థాయి సమస్యల కారణంగా జరగవచ్చు`,
		ByClickingOKAPPNAMEWillAutomaticallyTurnOnTheBluetooth: `సరే క్లిక్ చేయడం ద్వారా ${APP_NAME} స్వయంచాలకంగా బ్లూటూత్ ఆన్ అవుతుంది`,
		VerifyingSmaZer: `${APP_NAME}ని ధృవీకరిస్తోంది...`,
		allowCameraPermissionDes1: `యాప్ కెమెరా టు పెయిర్ పరికరాన్ని ఉపయోగిస్తుంది. ఇది సెట్టింగ్‌లు > గోప్యత & భద్రత > కెమెరా > కింద ప్రారంభించవచ్చు ${APP_NAME}`,
		ByClickingOKAPPNAMEWillAutomaticallyTurnOnTheBluetooth: `సరే క్లిక్ చేయడం ద్వారా ${APP_NAME} స్వయంచాలకంగా బ్లూటూత్ ఆన్ అవుతుంది`,
		smConfigPoductTypeMismatch: `మీరు ${APP_NAME}తో {0} పరికరాన్ని జత చేయడానికి ప్రయత్నిస్తున్నారు, దయచేసి {0} అప్లికేషన్‌తో జత చేయడానికి ప్రయత్నించండి`,
	},

	Hindi: {
		qRPrivateMessage: `यह QR कोड गोपनीय है, इसे साझा करने से अन्य लोग डिवाइस को जोड़ने के लिए अपने स्मार्ट ${DEVICE_NAME} कैमरे का उपयोग करके इसे स्कैन कर सकते हैं।`,
		geyserInfo: `${DEVICE_NAME} जानकारी`,

		DoYouWantToRemoveYourGeyserAdminProvisioning:
			"क्या आप लॉग इन खाते के लिए ${DEVICE_NAME} व्यवस्थापक प्रावधानों को हटाना चाहते हैं?",
		ZeroWillBeDefaultDurationOfYour: `शून्य आपके ${DEVICE_NAME} की डिफ़ॉल्ट अवधि होगी`,
		deviceName: `${DEVICE_NAME} डिवाइस का नाम`,
		ZeroWillBeDefaultOnDurationOfYour: `बिना अवधि के, ${DEVICE_NAME} अनिश्चित काल तक चालू रहता है`,
		AutoONOFFTemperatureDescription: `${DEVICE_NAME} ऑटो ऑन/ऑफ तापमान सीमा सेट करके, डिवाइस को दर्ज किए गए मान के साथ अपडेट किया जाएगा.`,
		exitSmaZerDescription: `क्या आप वाकई ${APP_NAME} से बाहर निकलना चाहते हैं?`,
		ByClickingContinueTheWorkFlowYourGeyzerWillContinue: `वर्क फ्लो जारी रखें पर क्लिक करने से, आपका ${DEVICE_NAME} खराब होने पर भी काम करना जारी रखेगा। इससे आपके उत्पाद को नुकसान हो सकता है, इसलिए कृपया अपने ${DEVICE_NAME} की सेवा करें।`,
		deviceRemovedOnwithoutConnection: `अब एप्लिकेशन से ${DEVICE_NAME} डिवाइस को हटाने पर यह सेटिंग में दिखाई नहीं देगा। इस ${DEVICE_NAME} डिवाइस को इसके पावर बटन को 5 सेकंड तक दबाकर दोबारा जोड़ा जा सकता है`,
		PleaseCheckYourDeviceConnection: `कृपया अपना डिवाइस कनेक्शन जांचें! सभी ${DEVICE_NAME} डेटा को डिफ़ॉल्ट मान के रूप में सेट किया जाएगा, अगर आप बदलना चाहते हैं, तो आप इसे सेटिंग पेज से बदल सकते हैं`,
		ThereIssNoWaterInYourTankSoCanNotTurnOnYourDEVICE_NAMEAndThisAlsoWillAffectInYourDEVICE_NAMEScheduledTimes: `आपके टैंक में पानी नहीं है, इसलिए आपका ${DEVICE_NAME} चालू नहीं हो सकता और यह आपके ${DEVICE_NAME} के निर्धारित समय पर भी प्रभावित होगा।`,
		FromYourDEVICE_NAMEUsageMaximumWaterUsageVolumeHasBeenDetectedYouAreUsingAboveTheVolume: `आपके ${DEVICE_NAME} के उपयोग से, पानी के अधिकतम उपयोग का पता चला है जिसे आप मात्रा से अधिक उपयोग कर रहे हैं।`,
		HighVoltageHasBeenDetectedFromYourDEVICE_NAMEPowerInputSoCanNotTurOnYourDEVICE_NAMEAndIfItContinuesThisAlsoWillAffectInYourDEVICE_NAMEScheduledTimes: `आपके ${DEVICE_NAME} पावर इनपुट से उच्च वोल्टेज का पता चला है, इसलिए आपका ${DEVICE_NAME} चालू नहीं हो सकता है और अगर यह जारी रहता है तो यह आपके ${DEVICE_NAME} के निर्धारित समय पर भी प्रभावित होगा।`,
		LowVoltageHasBeenDetectedFromYourDEVICE_NAMEPowerInputSoCanNotTurnOnYourDEVICE_NAMEAndIfItContinuesThisAlsoWillAffectInYourDEVICE_NAMEScheduledTimes: `आपके ${DEVICE_NAME} पावर इनपुट से कम वोल्टेज का पता चला है, इसलिए आपका ${DEVICE_NAME} चालू नहीं हो सकता और अगर यह जारी रहता है तो यह आपके ${DEVICE_NAME} के निर्धारित समय पर भी प्रभावित होगा।`,
		HighCurrentHasBeenDetectedFromYourDEVICE_NAMEPowerInputSoCaNotTurnOnYourDEVICE_NAMEAndIfItContinuesThisAlsoWillAffectInYourDEVICE_NAMEScheduledTimes: `आपके ${DEVICE_NAME} पावर इनपुट से उच्च करंट का पता चला है, इसलिए आपका ${DEVICE_NAME} चालू नहीं हो सकता है और अगर यह जारी रहता है तो यह आपके ${DEVICE_NAME} के निर्धारित समय पर भी प्रभावित होगा।`,
		AbnormalVoltageHasBeenDetectedFromYourDEVICE_NAMEPowerInput: `आपके ${DEVICE_NAME} के पावर इनपुट से असामान्य वोल्टेज का पता चला है।`,
		YourDEVICE_NAMEHasSomeMalfunctionErrorSoCanNotTurnOnTheDeviceThisMayHappenDueToInvalidCurrentOutputLoadevelIssues: `आपके ${DEVICE_NAME} में कुछ खराबी है, इसलिए डिवाइस को चालू नहीं कर सकते। यह अमान्य वर्तमान/आउटपुट लोड स्तर की समस्याओं के कारण हो सकता है।`,
		YourDEVICE_NAMEThermostatHasDetectedSomeElectricalFailureItDoesnHeatTheWaterPleaseServiceYourDEVICE_NAMEOtherwiseCanProceedSessions: `आपके ${DEVICE_NAME} थर्मोस्टेट ने कुछ विद्युत विफलता का पता लगाया है। यह पानी को गर्म नहीं करता है, कृपया अपने ${DEVICE_NAME} की सेवा करें, अन्यथा सत्र आगे नहीं बढ़ सकते।`,
		YourSmartDEVICE_NAMEDeviceHasDetectedSomeMalfunctionErrorThisMayHappenDueToInvalidCurrentOutputLoadLevelIssues: `आपके स्मार्ट ${DEVICE_NAME} डिवाइस में कुछ खराबी का पता चला है। यह अमान्य वर्तमान/आउटपुट लोड स्तर की समस्याओं के कारण हो सकता है`,
		ByClickingOKAPPNAMEWillAutomaticallyTurnOnTheBluetooth: `ओके पर क्लिक करने से ${APP_NAME} अपने आप ब्लूटूथ चालू हो जाएगा`,
		VerifyingSmaZer: `${APP_NAME} का सत्यापन किया जा रहा है...`,
		allowCameraPermissionDes1: `ऐप डिवाइस को पेयर करने के लिए कैमरा का उपयोग करता है। इसे सेटिंग्स > गोपनीयता और सुरक्षा > कैमरा > के अंतर्गत सक्षम किया जा सकता है ${APP_NAME}`,
		ByClickingOKAPPNAMEWillAutomaticallyTurnOnTheBluetooth: `ओके पर क्लिक करने से ${APP_NAME} अपने आप ब्लूटूथ चालू हो जाएगा`,
		smConfigPoductTypeMismatch: `आप {0} डिवाइस को ${APP_NAME} के साथ पेयर करने का प्रयास कर रहे हैं, कृपया {0} एप्लिकेशन के साथ पेयर करने का प्रयास करें`,
	},
});
