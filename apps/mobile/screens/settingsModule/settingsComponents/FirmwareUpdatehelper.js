import { frimware_Update_Info } from "../../../Application_Configuration_Modules/commonFunctions/functionJson";
import RetryMsg_Timer from "../../../Application_Configuration_Modules/Pairing_Communication_Module/Communication_Module/retry_Message";
import { sendMessage } from "../../../Application_Configuration_Modules/Pairing_Communication_Module/messageSender/messageSender";
import { toastShow } from "../../../Application_Configuration_Modules/screenComponents/All_toast";
import { socketEmit_Events } from "../../../InstantSocket/InstantSocketIntialize";

export const sendFirmwareScheduledTimeToDevice = async (
	serial_no,
	app_id,
	LatestBuildNumber,
	updateNowFlag,
	url,
	url_length,
	bin_file_size
) => {
	let data = {
		setorquery: 1,
		message: "frimwareUpdateInfo",
		total_bin_size: bin_file_size, // UPDATE BIN SIZE
		url: url, // UPDATE URL
		url_length: url_length,
		updateMode: 0,
		modeOfdata: 0, // CHANGED FROM 2 TO 0
		app_id: app_id,
		build_number: LatestBuildNumber,
		updateNowFlag: updateNowFlag,
	};
	let { frame, trancact } = await frimware_Update_Info(data);
	// await RetryMsg_Timer.retries_Message_Function(
	// 	frame,
	// 	serial_no,
	// 	trancact,
	// 	33,
	// 	undefined,
	// 	true
	// );

	socketEmit_Events({ frame, data: {}, serial_no, readOnly: false }, "8");
};

export const FirmwareUpdateStatusHandler = async (data) => {
	switch (data?.Status) {
		case 0:
			break;
		case 1:
			break;
		case 4:
			break;
		default:
	}
};
