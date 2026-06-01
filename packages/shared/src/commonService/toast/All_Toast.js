import { log } from "../applicationLog";

let _handler = null;

export const registerToastHandler = (handler) => {
	_handler = handler;
};

const _fallback = (msg) => console.warn("[Toast] No handler registered:", msg);

export const toastShow = (message, type = "error") => {
	if (!message) return;
	if (!_handler) return _fallback(message);
	switch (type) {
		case "success":
			_handler.success(message);
			break;
		case "warning":
			_handler.warning(message);
			break;
		case "error":
		default:
			_handler.error(message);
			break;
	}
};

export const toastSuccess = (message) => {
	if (!message) return;
	_handler ? _handler.success(message) : _fallback(message);
};

export const toastError = (message) => {
	if (!message) return;
	_handler ? _handler.error(message) : _fallback(message);
};

export const toastWarning = (message) => {
	if (!message) return;
	_handler ? _handler.warning(message) : _fallback(message);
};

export const toastShowONOFF = (message, callback = null) => {
	if (!message) return;
	_handler ? _handler.success(message) : _fallback(message);
	if (typeof callback === "function") {
		setTimeout(() => {
			try {
				callback();
			} catch (e) {
				log.err("toastShowONOFF callback", e);
			}
		}, 3000);
	}
};
