import { createContext, useContext, useCallback, useState, useRef, useEffect } from "react";
import ToastContainer from "./Toast";
import { registerToastHandler } from "@packages/shared/src/commonService/toast/All_Toast";
import { elementProps } from "@packages/shared";

const ToastContext = createContext(null);

let _globalToastRef = null;

export const ToastProvider = ({ children }) => {
	const [toasts, setToasts] = useState([]);
	const idCounter = useRef(0);

	const addToast = useCallback((type, message) => {
		const id = ++idCounter.current;
		setToasts((prev) => {
			// Max 5 toasts visible at once
			const updated =
				prev.length >= 1
					? [...prev.slice(1), { id, type, message }]
					: [...prev, { id, type, message }];
			return updated;
		});
		return id;
	}, []);

	const removeToast = useCallback((id) => {
		setToasts((prev) => prev.filter((t) => t.id !== id));
	}, []);

	const api = useRef({
		success: (msg) => addToast("success", msg),
		error: (msg) => addToast("error", msg),
		warning: (msg) => addToast("warning", msg),
	});

	// Keep the ref functions pointing to the latest addToast
	api.current.success = (msg) => addToast("success", msg);
	api.current.error = (msg) => addToast("error", msg);
	api.current.warning = (msg) => addToast("warning", msg);

	// Expose globally for non-component usage
	_globalToastRef = api.current;

	useEffect(() => {
		registerToastHandler(api.current);
	}, []);

	return (
		<ToastContext.Provider value={api.current}>
			{children}
			<ToastContainer toasts={toasts} removeToast={removeToast} />
		</ToastContext.Provider>
	);
};

export const useToast = () => {
	const ctx = useContext(ToastContext);
	if (!ctx) {
		throw new Error("useToast must be used within a <ToastProvider>");
	}
	return ctx;
};

export const toast = {
	success: (msg) => _globalToastRef?.success(msg),
	error: (msg) => _globalToastRef?.error(msg),
	warning: (msg) => _globalToastRef?.warning(msg),
};
