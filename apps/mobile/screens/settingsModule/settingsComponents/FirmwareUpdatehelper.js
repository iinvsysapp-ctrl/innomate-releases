import { frimware_Update_Info, socketioEmit_Events } from "@packages/shared";

export const sendFirmwareScheduledTimeToDevice = async (
	serial_no,
	app_id,
	LatestBuildNumber,
	updateNowFlag,
	url,
	url_length,
	bin_file_size,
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

	socketioEmit_Events(
		{ frame, data: { ...data, msg_id: 33 }, serial_no, readOnly: false },
		"8",
	);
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
