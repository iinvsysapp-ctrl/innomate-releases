const { contextBridge, ipcRenderer } = require("electron");

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld("electronAPI", {
	// App information
	getAppVersion: () => ipcRenderer.invoke("get-app-version"),
	getPlatform: () => ipcRenderer.invoke("get-platform"),

	// Window controls
	quitApp: () => ipcRenderer.send("quit-app"),
	minimizeWindow: () => ipcRenderer.send("minimize-window"),
	maximizeWindow: () => ipcRenderer.send("maximize-window"),
	toggleFullscreen: () => ipcRenderer.send("toggle-fullscreen"),

	// Device Info

	// Check if running in Electron
	isElectron: true,
	platform: "desktop",
});

// Log that preload script has loaded
console.log("Electron preload script loaded");
