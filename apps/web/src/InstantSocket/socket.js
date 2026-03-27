// // // socket/socket.js
// // import { io } from "socket.io-client";

// // // Detect environment — works same in browser and Electron
// // const status = false;
// // const user_id = "";
// // const socketIOAddress = status
// // 	? "http://ftp.iinvsys.com:55540/false"
// // 	: "http://ftp.iinvsys.com:55540/true";

// // const socket = io(socketIOAddress, {
// // 	autoConnect: false, // manually connect after login
// // 	reconnection: true, // auto reconnect if dropped
// // 	reconnectionAttempts: 5,
// // 	reconnectionDelay: 2000,
// // 	transports: ["websocket"], // skip polling, go straight to websocket
// // });

// // export default socket;
// import { APP_CONFIG } from "../constant";

// import { io } from "socket.io-client";
// const status = false;

// const Address = status ? APP_CONFIG.SOCKET_IO_TRUE : APP_CONFIG.SOCKET_IO_FALSE;
// const socket = io(Address, {
// 	path: "/socket.io",
// 	jsonp: true,
// 	transports: ["websocket"],
// });

// // ─── Add these listeners right here ───
// socket.on("connect", () => {
// 	console.log("✅ Socket Connected! ID:", socket.id);
// 	localStorage.setItem("socket_id", socket.id); // Store socket ID for later use
// });

// socket.on("disconnect", (reason) => {
// 	console.warn("❌ Socket Disconnected:", reason);
// });

// socket.on("connect_error", (err) => {
// 	//console.error("Connection Error:", err.message);
// });

// socket.on("reconnect", (attempt) => {
// 	console.log("🔄 Reconnected after", attempt, "attempts");
// });

// socket.on("reconnect_failed", () => {
// 	//console.error("💀 Reconnection Failed — giving up");
// });

// export default socket;
