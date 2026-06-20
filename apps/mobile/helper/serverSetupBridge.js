// Single-consumer bridge between the deep-link handler (index.js) and the
// ServerSetupModal. There is exactly one listener — the modal — so a global
// EventEmitter is unnecessary; the modal registers a callback and the deep-link
// handler calls it directly when a warm setup link arrives.

let listener = null;

/**
 * Register the (single) handler that should run when a setup link arrives while
 * the app is already open. Returns an unsubscribe function.
 */
export const setServerSetupListener = (fn) => {
	listener = fn;
	return () => {
		if (listener === fn) listener = null;
	};
};

/** Notify the registered listener (no-op if the modal isn't mounted yet). */
export const notifyServerSetupPending = (payload) => {
	if (typeof listener === "function") listener(payload);
};
