// logManager.js

import toast from "react-hot-toast";

// Array to hold captured logs
const logs = [];

// Override console methods to capture logs
export function initializeLogManager() {
 const originalConsole = {
  log: console.log,
  warn: console.warn,
  error: console.error,
 };

 console.log = (...args) => {
  addLog("log", args);
  originalConsole.log(...args);
 };

 console.warn = (...args) => {
  addLog("warn", args);
  originalConsole.warn(...args);
 };

 console.error = (...args) => {
  addLog("error", args);
  originalConsole.error(...args);
 };
}

// Function to add a log to the `logs` array
function addLog(type, args) {
 // new Date().toLocaleString();
 const formatter = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false, // Set to true for 12-hour format
 });

 const localTime = formatter.format(new Date());
 //     {
 //   type,
 //   message: args.join(" "),
 //   timestamp: new Date().toISOString(),
 //  }
 //  window.electron.saveConsole(localTime + " " + type.toUpperCase() + " " + args.join(" "));
 //  logs.push(localTime + " " + type.toUpperCase() + " " + args.join(" "));

 // Save logs to cache after every addition
 //  saveLogsToCache();
}

// Save logs to browser cache (localStorage)
function saveLogsToCache() {
 localStorage.setItem("appLogs", JSON.stringify(logs));
}

// Retrieve logs from browser cache
export function getLogs() {
 const cachedLogs = localStorage.getItem("appLogs");
 return cachedLogs ? JSON.parse(cachedLogs) : [];
}

export const saveConsoles = async (data) => {
 //  console.log(data);
 window?.electron?.saveConsole(data);
};
// Download logs as a JSON file
export function downloadLogs() {
 var logs = window.electron.retrieveLogs();

 console.log("const openApp = () => {  ===>", typeof logs);
 const blob = new Blob([logs, null, 2], { type: "application/json" });
 const url = URL.createObjectURL(blob);
 const link = document.createElement("a");
 link.href = url;
 link.download = "logs.txt";
 link.click();
 URL.revokeObjectURL(url);

 //  window.electron.retrieveConsole();
 //  const logs = getLogs();
 //  const blob = new Blob([JSON.stringify(logs, null, 2)], { type: "application/json" });
 //  const url = URL.createObjectURL(blob);
 //  const link = document.createElement("a");
 //  link.href = url;
 //  link.download = "logs.txt";
 //  link.click();
 //  URL.revokeObjectURL(url);
}

// Clear all logs from memory and cache
export function clearLogs() {
 toast.dismiss();
 window.electron.clearLogs();
 toast.success("Logs cleared successfully");
 //  logs.length = 0; // Clear in-memory logs
 //  localStorage.removeItem("appLogs"); // Clear cached logs
}
