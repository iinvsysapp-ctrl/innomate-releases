import { saveConsole } from "./console";

const _str = (val) => {
	if (val == null) return "";
	if (typeof val !== "object") return String(val);

	if (val instanceof Error) {
		return JSON.stringify({
			message: val.message,
			name: val.name,
			stack: val.stack ?? "",
		});
	}

	const seen = new WeakSet();
	return JSON.stringify(val, (key, value) => {
		if (typeof value === "object" && value !== null) {
			if (seen.has(value)) return "[Circular]";
			seen.add(value);
		}
		return value;
	});
};

export const log = {
	/**
	 * Logs a system-level message with optional data.
	 * Use for app lifecycle events, state changes, or internal system info.
	 *
	 * @param {string} message - Short description of the system event (uppercased automatically).
	 * @param {*}      [data]  - Optional payload to attach; any type, serialized to string.
	 *
	 * @example
	 * log.sys("app started");
	 * log.sys("config loaded", { theme: "dark", lang: "en" });
	 *
	 * // Output:
	 * // SYS APP STARTED
	 * // SYS CONFIG LOADED DATA: {"theme":"dark","lang":"en"}
	 */
	sys(message, data) {
		const msg = String(message ?? "").toUpperCase();
		const tail = data ? `${" DATA: " + _str(data)}` : "";
		saveConsole(`SYS ${msg}${tail}`);
	},

	/**
	 * Logs an outgoing API request before it is sent.
	 * Use at the point where the HTTP/network call is initiated.
	 *
	 * @param {string} url     - Full endpoint URL being called.
	 * @param {string} reqId   - Unique request ID to correlate request and response logs.
	 * @param {*}      payload - Request body or params; any type, serialized to string.
	 *
	 * @example
	 * log.req("https://api.example.com/login", "req_001", { username: "alice" });
	 *
	 * // Output:
	 * // API_REQ URL:https://api.example.com/login REQ-ID:req_001 PLD:{"username":"alice"}
	 */
	req(url, reqId, payload) {
		const pld = _str(payload);
		saveConsole(`API_REQ URL:${url} REQ-ID:${reqId} PLD:${pld ? pld : '""'}`);
	},

	/**
	 * Logs an incoming API response after it is received.
	 * Use immediately after the HTTP/network call resolves or rejects.
	 * Pair with log.req() using the same reqId to trace the full round-trip.
	 *
	 * @param {number|string} status - HTTP status code (e.g. 200, 404, 500).
	 * @param {string}        url    - Endpoint URL that was called (same as in log.req).
	 * @param {string}        reqId  - Same unique request ID passed to log.req.
	 * @param {*}             data   - Response body; any type, serialized to string.
	 *
	 * @example
	 * log.res(200, "https://api.example.com/login", "req_001", { token: "abc123" });
	 *
	 * // Output:
	 * // API_RES STS:200 URL:https://api.example.com/login REQ-ID:req_001 DATA:{"token":"abc123"}
	 */
	res(status, url, reqId, data) {
		const d = _str(data);
		saveConsole(`API_RES STS:${status} URL:${url} REQ-ID:${reqId} DATA:${d}`);
	},

	/**
	 * Logs an outgoing message sent to a device or service over a transport interface.
	 * Use for socket/BLE/serial/MQTT send operations.
	 *
	 * @param {string|number} serialNo - Device or connection serial number.
	 * @param {string|number} msgId    - Message type or command identifier.
	 * @param {Array|*}       frame    - Raw message frame; arrays are joined with commas.
	 * @param {string|number} transId  - Transaction ID to correlate send and receive logs.
	 * @param {string}        iface    - Transport interface name (e.g. "BLE", "SOCKET", "UART").
	 * @param {*}             data     - Additional structured data to attach; any type, serialized.
	 *
	 * @example
	 * log.send(serial_no, m, f, Trans_Id, interFace, Data);
	 *
	 * // Output:
	 *SEND_MSG S_NO:SPL00020260608AC MSG_ID:47 FRM:170,5,1,97,47,4,0,0,6,2,0,0,0,0,0,0,0,0,0,0,0,14,0,0,124,242,254,158 TRANS_ID:1 IF:undefined DATA:{"setorquery":0,"message":"periodic_status_parameter","energy_ic":6,"Temperature_sensor":2,"Flow_sensor":0,"thermo_stat_sensor":0,"multi_sensor_status":14}
	 */
	send(serialNo, msgId, frame, transId, iface, data) {
		const f = Array.isArray(frame) ? frame.join(",") : frame;
		const d = _str(data);
		saveConsole(
			`SEND_MSG S_NO:${serialNo} MSG_ID:${msgId} FRM:${f} TRANS_ID:${transId} IF:${iface} DATA:${d}`,
		);
	},

	/**
	 * Logs an incoming message received from a device or service over a transport interface.
	 * Use for socket/BLE/serial/MQTT receive operations.
	 * Pair with log.send() using the same transId to trace the full message exchange.
	 *
	 * @param {string|number} serialNo  - Device or connection serial number.
	 * @param {string|number} msgId     - Message type or command identifier.
	 * @param {string|number} transId   - Same transaction ID passed to log.send.
	 * @param {string}        iface     - Transport interface name (e.g. "BLE", "SOCKET", "UART").
	 * @param {string|number} set_query - Indicates whether the message is a SET or QUERY command.
	 * @param {Array|*}       frame     - Raw message frame; arrays are joined with commas.
	 * @param {*}             data      - Parsed or structured response data; any type, serialized.
	 *
	 * @example
	 * log.recv(
				serialNO,
				payload[i]?.id,
				payload[i]?.transactionbit,
				interFace,
				payload[i]?.set_query,
				frame,
				payload[i]?.data,
			);
	 *
	 * // Output:
	 * RECV S_NO:SAC00020260612CB MSG_ID:68 FRM: TRANS_ID:3 IF:4 SET_Q:0  DATA:{"device_ip_address":"192.168.1.132"}
	 */
	recv(serialNo, msgId, transId, iface, set_query, frame = "", data) {
		const m = Array.isArray(frame) ? frame.join(",") : frame;
		const d = _str(data);
		saveConsole(
			`RECV_MSG S_NO:${serialNo} MSG_ID:${msgId} FRM:${m} TRANS_ID:${transId} IF:${iface} SET_Q:${set_query}  DATA:${d}`,
		);
	},

	/**
	 * Logs an error with an optional error object or detail.
	 * Use in catch blocks or wherever an unexpected failure occurs.
	 *
	 * @param {string} message      - Human-readable description of where or what failed.
	 * @param {*}      [error=null] - Optional error object, string, or any value with failure detail.
	 *
	 * @example
	 * log.err("fetchUser failed");
	 * log.err("fetchUser failed", error);
	 * log.err("parseResponse failed", { code: 500, raw: "Internal Server Error" });
	 *
	 * // Output:
	 * // ERR fetchUser failed
	 * // ERR fetchUser failed Error: network timeout
	 * // ERR parseResponse failed {"code":500,"raw":"Internal Server Error"}
	 */
	err(message, error) {
		saveConsole(`ERR ${String(message ?? "")} ${error.message}`);
	},
};
