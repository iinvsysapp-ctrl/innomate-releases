import { sendMessage } from "../messageSender/messageSender";
import { log, getAllDeviceList, store } from "@packages/shared";
import { toastShow } from "../../screenComponents/All_toast";
import Globalstrings from "../../Localisation/Localisation";
import { RETRY_MESSAGE_TIMER, MAX_MESSAGE_RETRIES } from "../config/communicationConfig";
// const RETRY_MESSAGE_TIMER = 7000;
// const MAX_MESSAGE_RETRIES = 3;

class Retry_Message_Timer {
	constructor() {
		this.retryMessage_Data = {};
		this.timerID;
	}

	/**
	 * @description Retries function is sending message to device. If device didn't send or recieve response,
	 * Application retries to send message again based on max retries and max timeout.
	 * @param {*} frame
	 * @param {*} serial_no
	 * @param {*} trans_Bit
	 * @param {*} msg_ID
	 * @param {*} interFace
	 * @param {*} noTimer
	 * @param {*} callback
	 * @module retries_Message_Function
	 */
	retries_Message_Function = async (
		frame,
		serial_no,
		trans_Bit,
		msg_ID,
		interFace,
		noTimer,
		callback,
		successAction,
		FailureAction,
	) => {
		log.sys("SEND MESSAGE IN RETRIES FUNCTION", {
			frame,
			serial_no,
			trans_Bit,
			msg_ID,
			interFace,
			noTimer,
			callback,
		});
		let epoch_Starter = Date.now();
		try {
			await sendMessage(frame, serial_no, interFace, 1, 1, msg_ID, trans_Bit, "");
		} catch (error) {
			log.err("retries_Message_Function: sendMessage", error);
		}
		let current_timerID = await this.message_Queue_Manager(epoch_Starter, false);

		this.retryData_Storage_Manager(
			epoch_Starter,
			current_timerID,
			frame,
			serial_no,
			trans_Bit,
			msg_ID,
			true,
			interFace,
			noTimer,
			callback,
			successAction,
			FailureAction,
		);
	};

	/**
	 * @description Storing timers and frame datas
	 * @param {*} epoch_Starter - unique identifier
	 * @param {*} timerID - current message timer ID
	 * @param {*} frame - send message data
	 * @param {*} serial_no - Device serial number
	 * @param {*} trans_Bit - frame Transaction Bit
	 * @param {*} msg_ID - frame message ID
	 * @param {*} create - New structure
	 * @param {*} interFace - Interfaces for sending message
	 */
	retryData_Storage_Manager = (
		epoch_Starter,
		timerID,
		frame,
		serial_no,
		trans_Bit,
		msg_ID,
		create,
		interFace,
		noTimer,
		callback,
		successAction,
		FailureAction,
	) => {
		log.sys("retryData_Storage_Manager Props", {
			epoch_Starter,
			timerID,
			frame,
			serial_no,
			trans_Bit,
			msg_ID,
			create,
			interFace,
		});
		if (this.retryMessage_Data && this.retryMessage_Data[epoch_Starter]) {
			this.retryMessage_Data[epoch_Starter].retryCount += 1;
			this.retryMessage_Data[epoch_Starter].timerID = timerID;
		} else if (create) {
			this.retryMessage_Data[epoch_Starter] = {
				frame: frame,
				serial_no: serial_no,
				trans_Bit: trans_Bit,
				retryCount: 1,
				timerID: timerID,
				msg_ID: msg_ID,
				interFace: interFace,
				noTimer: noTimer,
				callback: callback,
				successAction: successAction,
				FailureAction: FailureAction,
			};
		} else {
			this.deleteTimer_State(epoch_Starter);
		}
	};

	/**
	 *@description It returns the current state of timer data by using unique identifier
	 * @param {*} epoch_Starter
	 * @returns retryMessage_Data
	 */
	getTimer_retrieved_Data = (epoch_Starter) => {
		return this.retryMessage_Data[epoch_Starter] ? this.retryMessage_Data[epoch_Starter] : "";
	};

	/**
	 * @param {*} epoch_Starter -unique identifier
	 */
	deleteTimer_State = (epoch_Starter) => {
		clearTimeout(this.retryMessage_Data[epoch_Starter]?.timerID);
		this.retryMessage_Data[epoch_Starter]?.FailureAction?.();
		this.retryMessage_Data[epoch_Starter]?.callback?.();
		delete this.retryMessage_Data[epoch_Starter];
	};

	/**
	 * @description Getting remaining retry count
	 * @param {*} epoch_Starter
	 * @returns {*} retryCount
	 */
	get_retryCount_State = (epoch_Starter) => {
		return this.retryMessage_Data[epoch_Starter]
			? this.retryMessage_Data[epoch_Starter].retryCount
			: 0;
	};

	/**
	 * @description Removing specific timer data by using data
	 * @param {*} serial_no
	 * @param {*} trans_Bit
	 * @param {*} msg_ID
	 */
	timer_Message_Data_Eliminator = async (serial_no, trans_Bit, msg_ID) => {
		for (const epoch_Starter in this.retryMessage_Data) {
			if (
				this.retryMessage_Data[epoch_Starter].serial_no == serial_no &&
				this.retryMessage_Data[epoch_Starter].trans_Bit == trans_Bit &&
				this.retryMessage_Data[epoch_Starter].msg_ID == msg_ID
			) {
				log.sys("timer_Message_Data_Eliminator Timer cleared", { msg_ID, serial_no, trans_Bit });
				let callback =
					this.retryMessage_Data[epoch_Starter]?.successAction ||
					this.retryMessage_Data[epoch_Starter]?.callback ||
					(() => {});
				callback();
				clearTimeout(this.retryMessage_Data[epoch_Starter]?.timerID);
				delete this.retryMessage_Data[epoch_Starter];
			}
		}
	};

	/**
	 * @description Removing timer data by serial number
	 * @param {*} serial_no
	 */
	destroySpecific_deviceTimer = async (serial_no) => {
		try {
			for (const epoch_Starter in this.retryMessage_Data) {
				if (this.retryMessage_Data[epoch_Starter].serial_no == serial_no) {
					clearTimeout(this.retryMessage_Data[epoch_Starter]?.timerID);
					delete this.retryMessage_Data[epoch_Starter];
				}
			}

			log.sys("destroySpecific_deviceTimer Clear Timer", serial_no);
		} catch (e) {
			log.err("destroySpecific_deviceTimer", e);
		}
	};

	/**
	 * @description destroy all timer data
	 * @module destroyAll_deviceTimer
	 */
	destroyAll_deviceTimer = async () => {
		try {
			for (const epoch_Starter in this.retryMessage_Data) {
				clearTimeout(this.retryMessage_Data[epoch_Starter]?.timerID);
				delete this.retryMessage_Data[epoch_Starter];
			}
			log.sys("clearing all timer in destroyAll_deviceTimer function");
		} catch (e) {
			log.err("destroyAll_deviceTimer", e);
		}
	};

	/**
	 * @description Application retry message timer
	 * @param {*} epoch_Starter
	 * @param {*} is_retryLoop
	 * @returns timer ID
	 */
	message_Queue_Manager = async (epoch_Starter, is_retryLoop) => {
		log.sys("message_Queue_Manager props", { epoch_Starter, is_retryLoop });
		this.timerID = setTimeout(
			async (epoch_Starter) => {
				let data = this.getTimer_retrieved_Data(epoch_Starter);
				if (this.get_retryCount_State(epoch_Starter) == MAX_MESSAGE_RETRIES) {
					log.sys("RETRY MAXIMUM EXCEEDS");

					// toastShow(Globalstrings.deviceRetryMessage);
					toastShow("Device is not responding. Please check the connection and try again.");

					this.deleteTimer_State(epoch_Starter);
				} else {
					if (
						data &&
						data?.frame &&
						data?.serial_no &&
						"trans_Bit" in data &&
						"msg_ID" in data &&
						epoch_Starter
					) {
						await this.transmitMessage_OnDevice_Connectivity(
							data.frame,
							data.serial_no,
							data.trans_Bit,
							data.msg_ID,
							epoch_Starter,
							data?.interFace,
						);
						this.message_Queue_Manager(epoch_Starter, true);
					} else {
						this.deleteTimer_State(epoch_Starter);
					}
				}
			},
			RETRY_MESSAGE_TIMER,
			epoch_Starter,
		);

		is_retryLoop ? this.retryData_Storage_Manager(epoch_Starter, this.timerID) : "";

		return this.timerID;
	};

	/**
	 * @description Transmitting message to device and check connectivity berfore send
	 * @param {*} frame
	 * @param {*} serial_no
	 * @param {*} trans_Bit
	 * @param {*}msg_ID
	 * @param {*} epoch_Starter
	 * @param {*} interFace
	 */
	transmitMessage_OnDevice_Connectivity = async (
		frame,
		serial_no,
		trans_Bit,
		msg_ID,
		epoch_Starter,
		interFace,
	) => {
		let All_Devices = await getAllDeviceList();
		let selectedDevice = All_Devices?.findIndex(function (element) {
			return element?.serial_no == serial_no;
		});

		const connectivity = store.getState().deviceStatus_state.connection[serial_no]?.connection;
		if (selectedDevice != -1) {
			log.sys(
				"transmitMessage_OnDevice_Connectivity RETRY PENDING MESSAGE ",
				this.retryMessage_Data,
			);
			if (msg_ID == 39) {
				try {
					await sendMessage(frame, serial_no, interFace, 1, 1, msg_ID, trans_Bit, "");
				} catch (error) {
					log.err(" transmitMessage_OnDevice_Connectivity: sendMessage (msg_ID 39)", error);
				}
			} else if (connectivity) {
				log.sys("transmitMessage_OnDevice_Connectivity", connectivity);
				try {
					await sendMessage(frame, serial_no, interFace, 1, 1, msg_ID, trans_Bit, "");
				} catch (error) {
					log.err(" transmitMessage_OnDevice_Connectivity: sendMessage (connectivity)", error);
				}
			} else {
				log.sys("transmitMessage_OnDevice_Connectivity: DESTROY TIMER", serial_no);
				this.destroySpecific_deviceTimer(serial_no);
			}
		} else {
			log.sys("transmitMessage_OnDevice_Connectivity: DESTROY TIMER 1", serial_no);
			this.destroySpecific_deviceTimer(serial_no);
		}
	};
}

const RetryMsg_Timer = new Retry_Message_Timer();
export default RetryMsg_Timer;
