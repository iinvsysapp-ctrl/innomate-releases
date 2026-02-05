// electron.js
import updaterPkg from "electron-updater";
const { autoUpdater } = updaterPkg;

import { app, BrowserWindow, dialog, ipcMain, screen } from "electron";
import path from "path";
// import isDev from "electron-is-dev";
import { fileURLToPath } from "url";
import log from "electron-log";
import { createRequire } from "module";
import os from "os";
import fs from "fs";

const isDev = false;

const require = createRequire(import.meta.url);
require("dotenv").config();

const pendingPath = path.join(
	os.homedir(),
	"AppData",
	"Local",
	"Multi_Product_Web_Application",
	"pending",
);

if (fs.existsSync(pendingPath)) {
	fs.rmSync(pendingPath, { recursive: true, force: true });
	console.log("Cleared pending update cache");
}

let mainWindow;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// --- Logging setup ---
log.transports.file.level = "info";
autoUpdater.logger = log;
autoUpdater.forceDevUpdateConfig = true;

// --- Create main window ---
function createMainWindow() {
	const { bounds } = screen.getPrimaryDisplay();

	mainWindow = new BrowserWindow({
		width: bounds.width,
		height: bounds.height,
		resizable: true,
		backgroundColor: "#000000",
		fullscreen: false, // not fullscreen
		autoHideMenuBar: true, // show menu bar
		frame: true,
		webPreferences: {
			preload: path.join(__dirname, "preload.mjs"),
			nodeIntegration: true,
			contextIsolation: true,
		},
	});
	mainWindow.maximize();

	mainWindow.on("closed", () => {
		mainWindow = null;
	});
}

// --- AutoUpdater Events ---
autoUpdater.on("checking-for-update", () => {
	log.info("Checking for updates...");
});
autoUpdater.on("update-available", (info) => {
	console.log("Update info ===>", info); // ADD THIS LINE

	mainWindow.loadFile(path.join(__dirname, "update.html")).then(() => {
		mainWindow.webContents.once("did-finish-load", () => {
			mainWindow.webContents.send("update_available", info);
		});
	});
});

ipcMain.on("start_download", () => {
	autoUpdater.downloadUpdate();
});

autoUpdater.on("update-not-available", () => {
	log.info("No updates available");
	const startURL = isDev
		? "http://localhost:3000"
		: `file://${path.join(__dirname, "../build/index.html")}`;

	//Production
	// const startURL = `file://${path.join(__dirname, "../build/index.html")}`;

	// const startURL = `file://${path.join(__dirname, "../build/index.html")}`;
	mainWindow.loadURL(startURL);
});

autoUpdater.on("download-progress", (progress) => {
	if (mainWindow) {
		mainWindow.webContents.send("update-progress", progress);
	}
});
autoUpdater.on("update-downloaded", () => {
	if (mainWindow) {
		mainWindow.webContents.send(
			"update_status",
			"Click ‘Install and Restart’ to start installing",
		);
		mainWindow.webContents.send("show_install_button"); // renderer shows final OK button
	}
});
autoUpdater.on("error", (err) => {
	log.error("Update error:", err);

	dialog.showErrorBox(
		"Update Check Failed",
		"Could not check for updates right now. Starting the application normally.",
	);

	const startURL = isDev
		? "http://localhost:3000"
		: `file://${path.join(__dirname, "../build/index.html")}`;

	if (mainWindow && !mainWindow.isDestroyed()) {
		mainWindow.loadURL(startURL);
	} else {
		createMainWindow();
		mainWindow.loadURL(startURL);
	}
});

ipcMain.on("quit_and_install", () => {
	autoUpdater.quitAndInstall();
});

// --- App lifecycle ---
app.on("ready", () => {
	createMainWindow();

	if (isDev) {
		autoUpdater.setFeedURL({
			provider: "github",
			owner: "appiinvsys",
			repo: "Multi-Procuct-Web-APP",
			private: true,
		});
		autoUpdater.checkForUpdates();
	} else {
		autoUpdater.checkForUpdatesAndNotify();
	}
});

app.on("window-all-closed", () => {
	app.quit();
});
