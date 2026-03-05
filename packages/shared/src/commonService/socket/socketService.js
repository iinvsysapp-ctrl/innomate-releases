/**
 * Socket Service - Unified Socket.IO management
 * Works on Web, Desktop, and React Native platforms
 */
import { io } from "socket.io-client";
import socketEventEmitter from "./eventEmitter";

// Socket state
let socketInstance = null;
let socketId = null;
let requestId = null;
let allowToListen = false;

// Configuration
let socketConfig = {
	url: "",
	path: "/socket.io",
	userId: "",
	options: {
		rejectUnauthorized: false,
		secure: true,
	},
};

// Event handlers registry
const eventHandlers = new Map();

/**
 * Generate UUID for request tracking
 * @returns {string}
 */
const generateUUID = () => {
	return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
		const r = (Math.random() * 16) | 0;
		const v = c === "x" ? r : (r & 0x3) | 0x8;
		return v.toString(16);
	});
};

/**
 * Configure socket settings
 * @param {Object} config - Socket configuration
 * @param {string} config.url - Socket server URL
 * @param {string} config.path - Socket path (default: /socket.io)
 * @param {string} config.userId - User ID for authentication
 * @param {Object} config.options - Additional socket options
 */
const configure = (config) => {
	socketConfig = {
		...socketConfig,
		...config,
		options: {
			...socketConfig.options,
			...(config.options || {}),
		},
	};
};

/**
 * Initialize socket connection
 * @param {Object} callbacks - Optional callbacks for socket events
 * @param {function} callbacks.onConnect - Called when socket connects
 * @param {function} callbacks.onDisconnect - Called when socket disconnects
 * @param {function} callbacks.onError - Called on socket error
 * @returns {Object} - Socket instance
 */
const initialize = (callbacks = {}) => {
	if (socketInstance?.connected) {
		console.log("Socket already connected");
		return socketInstance;
	}

	requestId = generateUUID();
	const { url, path, userId, options } = socketConfig;

	if (!url) {
		console.error("Socket URL not configured. Call socketService.configure() first.");
		return null;
	}

	console.log(`[Socket] Initializing connection to ${url} with X-Request-Id: ${requestId}`);

	socketInstance = io(url, {
		path,
		jsonp: true,
		extraHeaders: {
			"X-Request-Id": requestId,
			userId: userId || "",
		},
		...options,
	});

	socketInstance["X-Request-Id"] = requestId;

	// Setup default listeners
	setupDefaultListeners(callbacks);

	return socketInstance;
};

/**
 * Setup default socket event listeners
 * @param {Object} callbacks
 */
const setupDefaultListeners = (callbacks = {}) => {
	if (!socketInstance) return;

	socketInstance.on("connect", () => {
		socketId = socketInstance.id;
		console.log(`[Socket] Connected with ID: ${socketId}`);
		socketEventEmitter.emit("socket_connected", { socketId, requestId });
		callbacks.onConnect?.({ socketId, requestId });
	});

	socketInstance.on("disconnect", (reason) => {
		console.log(`[Socket] Disconnected: ${reason}`);
		socketEventEmitter.emit("socket_disconnected", { reason, requestId });
		callbacks.onDisconnect?.({ reason, requestId });
	});

	socketInstance.on("connect_error", (error) => {
		console.error(`[Socket] Connection error:`, error);
		socketEventEmitter.emit("socket_error", { error, requestId });
		callbacks.onError?.({ error, requestId });
	});

	// Register stored event handlers
	eventHandlers.forEach((handler, event) => {
		socketInstance.on(event, handler);
	});
};

/**
 * Register a socket event listener
 * @param {string} event - Event name
 * @param {function} handler - Event handler
 */
const on = (event, handler) => {
	const wrappedHandler = async (data) => {
		if (event.startsWith("firmware") && !allowToListen) {
			return;
		}
		handler(data);
		socketEventEmitter.emit(event, data);
	};

	eventHandlers.set(event, wrappedHandler);

	if (socketInstance) {
		socketInstance.on(event, wrappedHandler);
	}
};

/**
 * Remove a socket event listener
 * @param {string} event - Event name
 */
const off = (event) => {
	eventHandlers.delete(event);
	if (socketInstance) {
		socketInstance.off(event);
	}
};

/**
 * Emit a socket event
 * @param {string} event - Event name
 * @param {any} data - Data to send
 */
const emit = (event, data) => {
	if (!socketInstance?.connected) {
		console.warn(`[Socket] Cannot emit "${event}" - socket not connected`);
		return false;
	}
	socketInstance.emit(event, data);
	return true;
};

/**
 * Predefined emit events (matching mobile app pattern)
 */
const EMIT_EVENTS = {
	SHARE_VIA_SCAN: "1",
	SCANNER_CONNECT: "2",
	SCENE: "3",
	PERIODIC_ON_OFF: "4",
	REFRESH_ANALYTICS: "5",
	ROUTER_CHANGE: "6",
	ROOM: "7",
	MESSAGE: "8",
};

/**
 * Emit predefined events by ID
 * @param {any} data - Data to send
 * @param {string} eventId - Event ID from EMIT_EVENTS
 */
const emitByEventId = (data, eventId) => {
	const eventMap = {
		1: "shareViaScan",
		2: "scannerConnect",
		3: "scene",
		4: "periodic_On_Off",
		5: "refresh_analytics",
		6: "router_change",
		7: "room",
		8: "message",
	};

	const event = eventMap[eventId];
	if (event) {
		return emit(event, data);
	}
	console.warn(`[Socket] Unknown event ID: ${eventId}`);
	return false;
};

/**
 * Join a room
 * @param {string} roomId - Room ID to join
 */
const joinRoom = (roomId) => {
	return emit("room", roomId);
};

/**
 * Join multiple rooms
 * @param {string[]} roomIds - Array of room IDs
 */
const joinRooms = async (roomIds) => {
	for (const roomId of roomIds) {
		if (!socketInstance?.[roomId]) {
			joinRoom(roomId);
		}
	}
	return true;
};

/**
 * Set allow to listen for firmware events
 * @param {boolean} value
 */
const setAllowToListen = (value) => {
	allowToListen = value;
};

/**
 * Get current socket ID
 * @returns {string|null}
 */
const getSocketId = () => socketId;

/**
 * Get current request ID
 * @returns {string|null}
 */
const getRequestId = () => requestId;

/**
 * Check if socket is connected
 * @returns {boolean}
 */
const isConnected = () => socketInstance?.connected || false;

/**
 * Disconnect socket
 */
const disconnect = () => {
	if (socketInstance) {
		socketInstance.disconnect();
		socketInstance = null;
		socketId = null;
		console.log("[Socket] Disconnected manually");
	}
};

/**
 * Reconnect socket
 */
const reconnect = () => {
	if (socketInstance && !socketInstance.connected) {
		socketInstance.connect();
	} else if (!socketInstance) {
		initialize();
	}
};

/**
 * Get socket instance (for advanced usage)
 * @returns {Object|null}
 */
const getSocket = () => socketInstance;

// Socket service API
const socketService = {
	// Configuration
	configure,

	// Connection management
	initialize,
	disconnect,
	reconnect,
	isConnected,

	// Event handling
	on,
	off,
	emit,
	emitByEventId,

	// Room management
	joinRoom,
	joinRooms,

	// State getters
	getSocketId,
	getRequestId,
	getSocket,

	// Control
	setAllowToListen,

	// Event constants
	EMIT_EVENTS,

	// Event emitter for subscribing to events outside socket
	eventEmitter: socketEventEmitter,
};

// export default socketService;
export { socketService, socketEventEmitter, EMIT_EVENTS };
