// In-memory bridge between the deep-link handler (index.js) and the
// ServerSetupModal. There is exactly one listener — the modal.
//
// A setup link can arrive before the modal has mounted (cold start: the link is
// decoded during bootstrap, the modal mounts later). To avoid persisting the
// payload to storage, we buffer the most recent payload here and hand it to the
// listener as soon as it registers.

let listener = null;
let pendingPayload = null;

/**
 * Register the (single) handler that runs when a setup link arrives. If a link
 * already arrived before the modal mounted, its payload is delivered immediately.
 * Returns an unsubscribe function.
 */
export const setServerSetupListener = (fn) => {
	listener = fn;

	if (pendingPayload != null) {
		const buffered = pendingPayload;
		pendingPayload = null;
		fn(buffered);
	}

	return () => {
		if (listener === fn) listener = null;
	};
};

/** Deliver a setup payload to the modal, buffering it if the modal isn't mounted yet. */
export const notifyServerSetupPending = (payload) => {
	if (typeof listener === "function") {
		listener(payload);
	} else {
		pendingPayload = payload;
	}
};
