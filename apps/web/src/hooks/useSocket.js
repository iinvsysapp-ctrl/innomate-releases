// hooks/useSocket.js
import { useEffect, useCallback } from "react";
import socket from "../InstantSocket/socket";
import SOCKET_EVENTS from "../InstantSocket/socketEvent";
import { saveSocketId, clearAllSession } from "../InstantSocket/socketStorage";

const useSocket = ({ userId, onForceLogout, onSessionUpdated }) => {
	// ─── Connect & Register ───────────────────────────────────────────
	const connectSocket = useCallback(() => {
		if (!userId) return;

		// Connect to server
		socket.connect();

		// Once connected, register userId so server can link socket.id → userId
		socket.on("connect", () => {
			console.log("Socket connected. ID:", socket.id); //
			// socket.emit(SOCKET_EVENTS.REGISTER, userId);
		});

		// Server confirms registration and sends back socket ID
		socket.on(SOCKET_EVENTS.SESSION_REGISTERED, ({ socketId }) => {
			console.log("Registered with socket ID:", socketId);

			// Save socket ID locally — send this to your API to store in DB
			saveSocketId(socketId);

			// ─── Send socketId to your REST API to persist in DB ───
			// This is how your API knows which socket belongs to which session
			fetch("/api/sessions/register", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					userId,
					socketId,
					deviceInfo: navigator.userAgent, // browser or Electron user agent
					platform: navigator.platform,
				}),
			});
		});

		// ─── Force Logout Listener ────────────────────────────────────
		// Server calls io.to(socketId).emit('force-logout') to kick this session
		socket.on(SOCKET_EVENTS.FORCE_LOGOUT, ({ reason }) => {
			console.warn("Force logged out. Reason:", reason);

			clearAllSession(); // clear localStorage
			socket.disconnect(); // disconnect socket

			// Call parent logout handler (redirect to login, clear Redux state, etc.)
			if (onForceLogout) onForceLogout(reason);
		});

		// ─── Session List Updated ─────────────────────────────────────
		// Server notifies when any session is added/removed — refresh list
		socket.on(SOCKET_EVENTS.SESSION_UPDATED, () => {
			if (onSessionUpdated) onSessionUpdated();
		});

		// ─── Connection Error ─────────────────────────────────────────
		socket.on("connect_error", (err) => {
			//console.error("Socket connection error:", err.message);
		});

		socket.on("disconnect", (reason) => {
			console.log("Socket disconnected:", reason);
		});
	}, [userId, onForceLogout, onSessionUpdated]);

	// ─── Disconnect Socket ────────────────────────────────────────────
	const disconnectSocket = useCallback(() => {
		// Remove only the specific listeners registered by this hook
		socket.off("connect");
		socket.off(SOCKET_EVENTS.SESSION_REGISTERED);
		socket.off(SOCKET_EVENTS.FORCE_LOGOUT);
		socket.off(SOCKET_EVENTS.SESSION_UPDATED);
		socket.off("connect_error");
		socket.off("disconnect");
		socket.disconnect();
	}, []);

	// ─── Get current socket ID ────────────────────────────────────────
	const getSocketId = useCallback(() => {
		return socket.id || null;
	}, []);

	useEffect(() => {
		connectSocket();
		return () => disconnectSocket(); // cleanup on unmount
	}, [connectSocket, disconnectSocket]);

	return { socket, getSocketId, disconnectSocket };
};

export default useSocket;
