import { contextBridge, ipcRenderer, shell } from "electron";
import path from "path";
const fs = require("fs");

const { io } = require("socket.io-client");
const { exec } = require("child_process");

import { fileURLToPath } from "url";
import { APP_CONFIG, ENV_Value } from "./URL.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const https = APP_CONFIG.https ? require("https") : require("http");
const os = require("os");

const APP_SERVER = require("https");
// dev url
// const soundPath = "/assets/sounds/BuzzerSound.mp3";
// PRODUCTION SOUND URL
const soundPath = `file://${__dirname}/assets/sounds/onOffSwitch.mp3`;
// console.log("soundPath ===>", soundPath);
// Read the file synchronously

const caCertPath =
	ENV_Value === "PRODUCTION_HOUSE"
		? "/assets/cert/PRODHOUSE_CERT/ca-crt.pem"
		: "/assets/cert/LOCAL_ONPREMISE_INSIG/ca-crt.pem";

const caCert = fs.readFileSync(`${path.join(__dirname, caCertPath)}`, "utf8");
const buffer = Buffer.from(caCert, "utf8");
const httpsAgent = new APP_SERVER.Agent({
	rejectUnauthorized: false,
	keepAlive: true,
	ca: caCert,
});
const MAX_FILE_SIZE_MB = 20;
const RETAIN_SIZE_MB = 10;
var logFuncHit = false;

const getCacheDirectory = () => {
	try {
		if (process.versions.electron) {
			const { app } = require("electron");
			return app.getPath("cache");
		}
	} catch (error) {
		console.warn("Electron app.getPath is unavailable, falling back to OS cache directory");
	}
	return path.join(os.homedir(), ".myAppCache");
};

const LOGS_DIR = path.join(getCacheDirectory(), "logs");
const LOGS_FILE = path.join(LOGS_DIR, "application.log");

const saveConsole = (data) => {
	//  console.log("data ==>", data);
	try {
		if (!fs.existsSync(LOGS_DIR)) {
			fs.mkdirSync(LOGS_DIR, { recursive: true });
		}
		const now = new Date();
		const timestamp = `${now.toLocaleString()}.${now
			.getMilliseconds()
			.toString()
			.padStart(3, "0")}`;
		const logEntry = `[${timestamp}] ${data}\n`;

		// const logEntry = `[${new Date().toLocaleString()}] ${data}\n`;
		console.log(logEntry);
		fs.appendFileSync(LOGS_FILE, logEntry, "utf8");
		// console.log("Log entry added successfully.");
		manageFileSize();
	} catch (error) {
		console.error("Error occurred in saveConsole:", error);
	}
};

// Retrieve Logs Function
const retrieveLogs = () => {
	if (fs.existsSync(LOGS_FILE)) {
		return fs.readFileSync(LOGS_FILE, "utf8");
	}
	return null;
};

// Clear Logs Function
const clearLogs = () => {
	try {
		if (fs.existsSync(LOGS_FILE)) {
			fs.writeFileSync(LOGS_FILE, "", "utf8"); // Overwrite the file with an empty string
			console.log("Log file cleared successfully.");
		} else {
			console.log("Log file does not exist.");
		}
	} catch (error) {
		console.error("Error occurred in clearLogs:", error);
	}
};

const manageFileSize = () => {
	try {
		if (fs.existsSync(LOGS_FILE) && !logFuncHit) {
			const stats = fs.statSync(LOGS_FILE);
			const fileSizeInMB = stats.size / (1024 * 1024); // Convert bytes to MB

			//  console.log("file size =============>", fileSizeInMB);

			if (fileSizeInMB > MAX_FILE_SIZE_MB) {
				console.error("Data entering into the file crop func");
				logFuncHit = true;
				console.log(`File size is ${fileSizeInMB} MB. Trimming the file...`);

				// Read the last RETAIN_SIZE_MB of data
				const retainSizeBytes = RETAIN_SIZE_MB * 1024 * 1024; // Convert MB to bytes
				const fd = fs.openSync(LOGS_FILE, "r");
				const buffer = Buffer.alloc(retainSizeBytes);

				// Move the file pointer to the position where we start retaining
				const startPosition = stats.size - retainSizeBytes;
				fs.readSync(fd, buffer, 0, retainSizeBytes, startPosition);
				fs.closeSync(fd);

				// Overwrite the file with the trimmed content
				fs.writeFileSync(LOGS_FILE, buffer.toString("utf8"), "utf8");
				console.log("Log file trimmed to last 10 MB.");
				logFuncHit = false;
				console.log("aftering changing the state ===>", logFuncHit);
			}
		}
	} catch (error) {
		console.error("Error occurred in manageFileSize:", error);
	}
};

let sockets = null;
let allDevicesList = [];

const socketConnection = (
	associateDevice,
	connect,
	periodicTemperature,
	connectStatus,
	instantOnOffStatus,
	acknowledgeMessage,
	currentDeviceStatus,
	disconnect,
	periodic_status_parameter,
	updatedFirmwareStatus,
	firmwareCurrentStatus,
	connection_Authenticate,
	appIDstatus,
	smokeDetectorFunc,
	lowHighVoltageThreshold,
	energySavingMode,
	userControlParameter,
	schedularConfig,
	devicePowerOn,
	connect_error_func,
	geyserSession,
	Panel_Info,
	offline_info_json,
	factory_default,
	time_Configuration
) => {
	return new Promise((resolve, reject) => {
		console.log("Attempting to establish a secure socket connection...", associateDevice);

		try {
			sockets && sockets?.disconnect();
			sockets = null;
			const socket = io(`${APP_CONFIG.SOCKET_IO_ADDRESS_FALSE}`, {
				secure: true,
				transports: ["websocket"],
				agent: httpsAgent, // Pass the HTTPS agent
				rejectUnauthorized: false, // Enforce strict certificate validation
				path: "/socket.io",
			});
			sockets = socket;

			socket.on("connect", () => {
				try {
					allDevicesList = associateDevice || [];

					if (!Array.isArray(allDevicesList)) {
						return;
					}

					allDevicesList.forEach((element) => {
						if (element && element.serial_no) {
							socket.emit("room", element.serial_no);
							connect(element.serial_no);
						}
					});
				} catch (error) {
					console.error("Error in socket connection handler:", error);
				}
			});
			socket.on("periodicTemperature", periodicTemperature);
			socket.on("geyserSession", geyserSession);

			socket.on("connectstatus", async (status) => {
				connectStatus(status.serial_no, status.connection);
			});

			socket.on("instantOnOffStatus", instantOnOffStatus);
			socket.on("acknowledgeMessage", acknowledgeMessage);
			socket.on("current_devicestatus", currentDeviceStatus);
			socket.on("disconnect", (a) => {
				disconnect(allDevicesList);
			});
			socket.on("periodic_status_parameter", periodic_status_parameter);
			socket.on("firmwareCurrentStatus", firmwareCurrentStatus);
			socket.on("updatedFirmwareStatus", updatedFirmwareStatus);

			socket.on("connection_Authenticate", connection_Authenticate);
			socket.on("appIDstatus", appIDstatus);
			socket.on("smoke_detector", smokeDetectorFunc);
			socket.on("low_high_voltage_threshold", lowHighVoltageThreshold);
			socket.on("energy_saving_mode", energySavingMode);
			socket.on("user_control_parameter", userControlParameter);
			socket.on("schedularConfig", schedularConfig);
			socket.on("devicePowerOn", devicePowerOn);
			socket.on("panel_info", Panel_Info);
			socket.on("offline_msgInfo", offline_info_json);
			socket.on("factory_default", factory_default);
			socket.on("time_Configuration", time_Configuration);
			socket.on("connect_error", (error) => {
				connect_error_func(error);
				console.error("Socket connection error:", error);
			});
		} catch (e) {
			console.error("Error during socket connection setup:", e);
			reject(e);
		}
	});
};

const agent = new https.Agent({
	ca: fs.readFileSync(`${path.join(__dirname, caCertPath)}`),
	rejectUnauthorized: false, // Only for dev/test, not production
});

const sendMessage = (frame, data, serial_no, readOnly) => {
	console.log("Emit the data ==?", frame, data, serial_no, readOnly);
	console.log("sockets **************", sockets);
	var Json = data;
	sockets
		? sockets.emit("message", { frame, Json, serial_no, readOnly })
		: console.log(
				"message not send through socket.io as socket is not available serial number: " +
					serial_no +
					" frame: " +
					frame
			);
};

const socketDisconnect = async () => {
	if (sockets != null) {
		sockets.emit("leave-room", { roomId: "SPL01234567894DG" });

		console.log("Socket disconnect func triggered ==>", sockets);
		sockets.disconnect();
		sockets = null;
	}
};

const clientOptions = {
	ca: fs.readFileSync(`${path.join(__dirname, caCertPath)}`), // CA certificate to verify the server
};

console.log("clientOptions", clientOptions);
// const https = require("https");

const makeHttpsGetRequestWithBaseUrl = (baseUrl, subUrl) => {
	return new Promise((resolve, reject) => {
		const url = require("url");

		// Parse the URL parts (hostname, path, etc.)
		const parsedUrl = url.parse(baseUrl + subUrl);

		const options = {
			hostname: parsedUrl.hostname,
			path: parsedUrl.path,
			method: "GET",
			// port: parsedUrl.port || 443,
		};

		const req = https.request(options, (res) => {
			let data = "";

			res.on("data", (chunk) => {
				data += chunk;
			});

			res.on("end", () => {
				if (!data || data.trim() === "") {
					console.log("Empty response received");
					resolve({
						statusCode: res.statusCode,
						headers: res.headers,
						body: null,
					});
					return;
				}

				try {
					const parsedData = JSON.parse(data);
					resolve({
						statusCode: res.statusCode,
						headers: res.headers,
						body: parsedData,
					});
				} catch (err) {
					console.error("JSON parsing error:", err);
					reject(err);
				}
			});
		});

		req.on("error", (err) => {
			console.error("Request error:", err);
			reject(err);
		});

		req.end();
	});
};

const makeHttpsGetRequest = (path) => {
	return new Promise((resolve, reject) => {
		const req = https.request(
			{
				hostname: `${APP_CONFIG.DOMAIN}`,
				port: `${APP_CONFIG.PORT}`,
				method: "GET",
				path: `${APP_CONFIG.CORE_API_URL}` + path,
				// ...clientOptions,
			},
			(res) => {
				let data = "";

				res.on("data", (chunk) => {
					data += chunk;
				});

				res.on("end", () => {
					if (!data || data.trim() === "") {
						console.log("Empty response received");
						resolve({
							statusCode: res.statusCode,
							headers: res.headers,
							body: null, // No data to parse
						});
						return;
					}
					console.log("Received response for path:", path);
					try {
						const parsedData = JSON.parse(data);
						resolve({
							statusCode: res.statusCode,
							headers: res.headers,
							body: parsedData,
						});
					} catch (err) {
						console.error("JSON parsing error:", res, err);
						reject(err);
					}
				});
			}
		);

		req.on("error", (err) => {
			console.error("Request error:", err);
			reject(err);
		});

		req.end();
	});
};

function makeHttpsPostRequestLoginLogout(path, postData, token) {
	const serializedData = JSON.stringify(postData);
	console.log("gettting user info 1111", APP_CONFIG);
	console.log("makeHttpsPostRequestLoginLogout", {
		hostname: APP_CONFIG.DOMAIN,
		port: APP_CONFIG.PORT,
		method: "POST",
		path: APP_CONFIG.CORE_API_URL + path,
	});
	console.log("gettting user info ");
	const options = {
		hostname: APP_CONFIG.DOMAIN,
		port: APP_CONFIG.PORT,
		method: "POST",
		path: APP_CONFIG.CORE_API_URL + path,
		headers: {
			"Content-Type": "application/json", // Set appropriate headers
			"Content-Length": Buffer.byteLength(serializedData), // Calculate body length
			"x-auth-token": postData?.user_id ? postData?.user_id : "",
			Authorization: `Bearer ${token}`,
		},
		// ...clientOptions,
	};
	return new Promise((resolve, reject) => {
		const req = https.request(options, (res) => {
			let data = "";

			res.on("data", (chunk) => {
				data += chunk;
			});

			// Resolve the Promise when the response ends
			res.on("end", () => {
				const parsedData = JSON.parse(data);
				resolve({
					statusCode: res.statusCode,
					headers: res.headers,
					body: data,
					body: parsedData,
				});
			});
		});

		// Handle request errors
		req.on("error", (err) => {
			if (err instanceof AggregateError) {
				err.errors.forEach((e, i) => console.error(`Error ${i + 1}:`, e));
			} else {
				console.error("Error:", err);
			}
			reject(err);
		});

		// Write the serialized POST data to the request body
		if (serializedData) {
			req.write(serializedData);
		}

		// End the request
		req.end();
	});
}

function makeHttpsDeleteRequest(path, deleteData = {}, token = "") {
	const serializedData = JSON.stringify(deleteData);
	console.log("makeHttpsDeleteRequest", {
		hostname: APP_CONFIG.DOMAIN,
		port: APP_CONFIG.PORT,
		method: "DELETE",
		path: path,
	});

	return new Promise((resolve, reject) => {
		const req = https.request(
			{
				hostname: "acprodhouse.iinvsys.com",
				port: 8443,
				method: "DELETE",
				path: "/core1" + path,
				headers: {
					"Content-Type": "application/json",
					"Content-Length": Buffer.byteLength(serializedData),
					"x-auth-token": deleteData?.user_id || "",
					Authorization: `Bearer ${token}`,
				},
				// ...clientOptions,
			},
			(res) => {
				console.log("DELETE response status:", res.statusCode);
				let data = "";

				res.on("data", (chunk) => {
					data += chunk;
				});

				res.on("end", () => {
					try {
						const parsedData = JSON.parse(data);
						resolve({
							statusCode: res.statusCode,
							headers: res.headers,
							body: parsedData,
						});
					} catch (err) {
						console.error("DELETE JSON parse error:", err);
						resolve({
							statusCode: res.statusCode,
							headers: res.headers,
							body: data,
						});
					}
				});
			}
		);

		req.on("error", (err) => {
			console.error("DELETE request error:", err);
			reject(err);
		});

		if (serializedData) {
			req.write(serializedData);
		}

		req.end();
	});
}

function makeHttpsPostRequestStatistics(path, postData, token) {
	const serializedData = JSON.stringify(postData);
	console.log("makeHttpsPostRequestStatistics", {
		hostname: APP_CONFIG.DOMAIN,
		port: APP_CONFIG.ANLY_PORT,
		method: "POST",
		path: path,
	});
	return new Promise((resolve, reject) => {
		const req = https.request(
			{
				hostname: APP_CONFIG.DOMAIN,
				port: APP_CONFIG.ANLY_PORT,
				method: "POST",
				path: `${APP_CONFIG.ANALYTICS_API_URL}` + path,
				headers: {
					"Content-Type": "application/json", // Set appropriate headers
					"Content-Length": Buffer.byteLength(serializedData), // Calculate body length
					"x-auth-token": postData?.user_id ? postData?.user_id : "",
					Authorization: `Bearer ${token}`,
				},
				// ...clientOptions,
			},
			(res) => {
				let data = "";

				// Accumulate data chunks
				res.on("data", (chunk) => {
					data += chunk;
				});

				// Resolve the Promise when the response ends
				res.on("end", () => {
					resolve({
						statusCode: res.statusCode,
						headers: res.headers,
						body: data,
					});
				});
			}
		);

		// Handle request errors
		req.on("error", (err) => {
			reject(err);
		});

		// Write the serialized POST data to the request body
		if (serializedData) {
			req.write(serializedData);
		}

		// End the request
		req.end();
	});
}

const openApp = (data) => {
	console.log("Entering into the application open ==>");

	exec(`"${data}`, (error) => {
		if (error) {
			console.error(`Failed to open Notepad: ${error.message}`);
		}
	});
};

contextBridge.exposeInMainWorld("electron", {
	// fs,
	https,
	path,
	caCert,
	buffer,
	agent,
	makeHttpsPostRequestLoginLogout,
	makeHttpsPostRequestStatistics,
	makeHttpsDeleteRequest,
	makeHttpsGetRequest,
	makeHttpsGetRequestWithBaseUrl,
	socketConnection,
	sendMessage,
	socketDisconnect,
	soundPath,
	openApp,
	saveConsole,
	retrieveLogs,
	clearLogs,

	getPath: (relativePath) => path.join(__dirname, relativePath),
	startDownload: () => ipcRenderer.send("start_download"),
	quitAndInstall: () => ipcRenderer.send("quit_and_install"),
	onUpdateAvailable: (callback) => ipcRenderer.on("update_available", callback),
	onUpdateProgress: (callback) => ipcRenderer.on("update-progress", callback),
	onUpdateStatus: (callback) => ipcRenderer.on("update_status", callback),
	ipcRenderer: {
		send: (channel, data) => ipcRenderer.send(channel, data),
		on: (channel, callback) => {
			ipcRenderer.on(channel, (event, data) => callback(data));
		},
		removeAllListeners: (channel) => {
			ipcRenderer.removeAllListeners(channel);
		},
	},
});
