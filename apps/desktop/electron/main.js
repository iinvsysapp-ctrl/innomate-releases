import { app, BrowserWindow, ipcMain, shell } from "electron";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Auto-detect: packaged = production, otherwise = development
const isDev = !app.isPackaged;
// const isDev = false;

let mainWindow;

// Resolve the correct icon format per platform
const appIcon =
	process.platform === "win32"
		? path.join(__dirname, "../build/icon.ico")
		: process.platform === "darwin"
			? path.join(__dirname, "../build/icon.icns")
			: path.join(__dirname, "../build/icon.png");

function createWindow() {
	mainWindow = new BrowserWindow({
		width: 1280,
		height: 800,
		minWidth: 800,
		minHeight: 600,
		icon: appIcon,
		webPreferences: {
			preload: path.join(__dirname, "preload.mjs"),
			nodeIntegration: true,
			contextIsolation: true,
			webSecurity: false, // Disable web security for development (CORS issues), enable in production
			// sandbox: true,
		},
		frame: true,
		show: false,
	});

	mainWindow.once("ready-to-show", () => {
		mainWindow.show();
	});

	// Load the app
	console.log(`Loading app in ${isDev ? "development" : "production"} mode...`);
	if (isDev) {
		mainWindow.loadURL("http://localhost:3005");
		mainWindow.webContents.openDevTools();
	} else {
		mainWindow.loadFile(path.join(__dirname, "../dist/index.html"));
	}

	mainWindow.webContents.setWindowOpenHandler(({ url }) => {
		shell.openExternal(url);
		return { action: "deny" };
	});

	mainWindow.on("closed", () => {
		mainWindow = null;
	});
}

app.whenReady().then(() => {
	createWindow();

	app.on("activate", () => {
		if (BrowserWindow.getAllWindows().length === 0) {
			createWindow();
		}
	});
});

app.on("window-all-closed", () => {
	if (process.platform !== "darwin") {
		app.quit();
	}
});

ipcMain.handle("get-app-version", () => app.getVersion());
ipcMain.handle("get-platform", () => process.platform);

ipcMain.on("quit-app", () => app.quit());

ipcMain.on("minimize-window", () => {
	if (mainWindow) mainWindow.minimize();
});

ipcMain.on("maximize-window", () => {
	if (mainWindow) {
		mainWindow.isMaximized() ? mainWindow.restore() : mainWindow.maximize();
	}
});

ipcMain.on("toggle-fullscreen", () => {
	if (mainWindow) mainWindow.setFullScreen(!mainWindow.isFullScreen());
});
