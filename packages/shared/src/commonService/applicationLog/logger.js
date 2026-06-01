import { saveConsole } from "./console";

const _str = (val) => {
	if (val == null) return "";
	if (typeof val === "object") return JSON.stringify(val);
	return String(val);
};

export const log = {
	sys(message, data) {
		const msg = String(message ?? "").toUpperCase();
		const tail = data != null ? " DATA:" + _str(data) : "";
		saveConsole(`SYS ${msg}${tail}`);
	},

	req(url, reqId, payload) {
		const pld = _str(payload);
		saveConsole(`REQ URL:${url} REQ-ID:${reqId} PLD:${pld ? pld : '""'}`);
	},

	res(status, url, reqId, data) {
		const d = _str(data);
		saveConsole(`RES STS:${status} URL:${url} REQ-ID:${reqId} DATA:${d}`);
	},

	send(serialNo, msgId, frame, transId, iface, data) {
		const f = Array.isArray(frame) ? frame.join(",") : _str(frame);
		const d = _str(data);
		saveConsole(
			`SEND S_NO:${serialNo} MSG_ID:${msgId} FRM:${f} TRANS_ID:${transId} IF:${iface} DATA:${d}`,
		);
	},

	recv(serialNo, msgId, transId, iface, set_query, frame, data) {
		const m = Array.isArray(frame) ? frame.join(",") : _str(frame);
		const d = _str(data);
		saveConsole(
			`RECV S_NO:${serialNo} MSG_ID:${msgId} FRM:${m} TRANS_ID:${transId} IF:${iface} SET_Q:${set_query}  DATA:${d}`,
		);
	},

	err(message, error) {
		const e = error != null ? " " + _str(error) : "";
		saveConsole(`ERR ${String(message ?? "")}${e}`);
	},
};
