import { socketService, socketEventEmitter } from "@packages/shared";
import {
	SERVER,
	SOCKETIOADDRESSFALSE,
	SOCKETIOADDRESSTRUE,
} from "../Application_Configuration_Modules/Pairing_Communication_Module/config/communicationConfig";
import { messageDistributer } from "../Application_Configuration_Modules/Common_MessageDistributer/MessageDistributer";
import { decodePayload } from "../Application_Configuration_Modules/encode_decode_Module/decode/decode";
import {
	getUserDetails,
	setSocketInfo,
} from "../Application_Configuration_Modules/pojoFile/common_pojo";
import { saveConsole } from "../Application_Configuration_Modules/applicationLog/console";
import {
	CONSOLE_MODE,
	HARDWARE_TYPE,
	LOG_TYPE,
} from "../Application_Configuration_Modules/commonConfiguration/commonConstants";

// Re-export event emitter for backward compatibility
export { socketEventEmitter as EventEmitter };

/**
 * Initialize socket connection
 */
const socketIntialize_Func = () => {
	const status = false;
	const user_id = getUserDetails()?.user_id || "";
	const socketIOAddress = status ? SOCKETIOADDRESSTRUE : SOCKETIOADDRESSFALSE;

	// Configure socket service
	socketService.configure({
		url: socketIOAddress,
		path: "/socket.io",
		userId: user_id,
		options: {
			rejectUnauthorized: false,
			secure: true,
		},
	});

	// Initialize with callbacks
	socketService.initialize({
		onConnect: ({ socketId, requestId }) => {
			setSocketInfo(socketId);
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE[7],
				HARDWARE_TYPE.SOCKETIO,
				`Socket connected with ID: ${socketId}, X-Request-Id: ${requestId}`,
			);
		},
		onDisconnect: ({ reason, requestId }) => {
			saveConsole(
				LOG_TYPE[1],
				CONSOLE_MODE[7],
				HARDWARE_TYPE.SOCKETIO,
				`Socket disconnected: ${reason}, X-Request-Id: ${requestId}`,
			);
		},
		onError: ({ error }) => {
			saveConsole(
				LOG_TYPE[1],
				CONSOLE_MODE[7],
				HARDWARE_TYPE.SOCKETIO,
				`Socket error: ${error?.message}`,
			);
		},
	});

	// Register event handlers
	setupSocketListeners();

	// Log initialization
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[7],
		HARDWARE_TYPE.SOCKETIO,
		`CREATE A SOCKET.IO FOR COMMON USES WITH X-Request-Id: ${socketService.getRequestId()}`,
	);
};

/**
 * Setup socket event listeners
 */
const setupSocketListeners = () => {
	// Scanner joined info
	socketService.on("scannerJoinedInfo", (data) => {
		socketEventEmitter.emit("share_scan", data?.name);
	});

	// Refresh analytics status
	socketService.on("refresh_analytics_status", (data) => {
		socketEventEmitter.emit("refresh_analytics_update_status", data);
	});

	// Router change status
	socketService.on("router_change_status", (data) => {
		socketEventEmitter.emit("router_change_update_status", data);
	});

	// Firmware current status
	socketService.on("firmwareCurrentStatus", async (data) => {
		const Jsondata = await decodePayload(data.payload, data.serial_no);
		messageDistributer(Jsondata, data.serial_no, SERVER);
	});

	// Firmware updated status
	socketService.on("updatedFirmwareStatus", async (data) => {
		const Jsondata = await decodePayload(data.payload, data.serial_no);
		messageDistributer(Jsondata, data.serial_no, SERVER);
	});
};

/**
 * Emit socket events by ID (backward compatible)
 * @param {any} data - Data to send
 * @param {string} id - Event ID
 */
const socketEmit_Events = (data, id) => {
	socketService.emitByEventId(data, id);
};

/**
 * Join rooms for devices
 * @param {string[]} Devices - Array of device/room IDs
 */
const room_Join = async (Devices) => {
	return socketService.joinRooms(Devices);
};

/**
 * Set allow to listen for firmware events
 * @param {boolean} value
 */
const allowToListenFunc = (value) => {
	socketService.setAllowToListen(value);
};

/**
 * Get socket ID
 */
const getSocketId = () => socketService.getSocketId();

/**
 * Check if socket is connected
 */
const isConnected = () => socketService.isConnected();

/**
 * Disconnect socket
 */
const disconnect = () => socketService.disconnect();

/**
 * Reconnect socket
 */
const reconnect = () => socketService.reconnect();

export {
	socketEmit_Events,
	socketIntialize_Func,
	room_Join,
	allowToListenFunc,
	getSocketId,
	isConnected,
	disconnect,
	reconnect,
	socketService,
	socketEventEmitter,
};
