import { app, BrowserWindow, ipcMain, shell } from "electron";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Auto-detect: packaged = production, otherwise = development
const isDev = !app.isPackaged;
// const isDev = false;

let mainWindow;

function createWindow() {
	mainWindow = new BrowserWindow({
		width: 1280,
		height: 800,
		minWidth: 800,
		minHeight: 600,
		webPreferences: {
			preload: path.join(__dirname, "preload.mjs"),
			nodeIntegration: true,
			contextIsolation: true,
			webSecurity: false, // Disable web security for development (CORS issues), enable in production
			// sandbox: true,
		},
		frame: true,
		show: false,
		// icon: path.join(__dirname, "../build/icon.png"),
	});

	// Show window when ready to prevent visual flash
	mainWindow.once("ready-to-show", () => {
		mainWindow.show();
	});

	// Load the app
	console.log(`Loading app in ${isDev ? "development" : "production"} mode...`);
	if (isDev) {
		// In development, load from desktop's Vite dev server (port 3005)
		mainWindow.loadURL("http://localhost:3005");
		// Open DevTools in development
		mainWindow.webContents.openDevTools();
	} else {
		// In production, load the built files
		mainWindow.loadFile(path.join(__dirname, "../dist/index.html"));
	}

	// Handle external links
	mainWindow.webContents.setWindowOpenHandler(({ url }) => {
		shell.openExternal(url);
		return { action: "deny" };
	});

	mainWindow.on("closed", () => {
		mainWindow = null;
	});
}

// App lifecycle events
app.whenReady().then(() => {
	createWindow();

	app.on("activate", () => {
		// On macOS, re-create window when dock icon is clicked
		if (BrowserWindow.getAllWindows().length === 0) {
			createWindow();
		}
	});
});

app.on("window-all-closed", () => {
	// On macOS, apps stay active until explicitly quit
	if (process.platform !== "darwin") {
		app.quit();
	}
});

// IPC handlers for communication between renderer and main process
ipcMain.handle("get-app-version", () => {
	return app.getVersion();
});

ipcMain.handle("get-platform", () => {
	return process.platform;
});

// Handle app quit request from renderer
ipcMain.on("quit-app", () => {
	app.quit();
});

// Handle window minimize
ipcMain.on("minimize-window", () => {
	if (mainWindow) {
		mainWindow.minimize();
	}
});

// Handle window maximize/restore
ipcMain.on("maximize-window", () => {
	if (mainWindow) {
		if (mainWindow.isMaximized()) {
			mainWindow.restore();
		} else {
			mainWindow.maximize();
		}
	}
});

// Handle fullscreen toggle
ipcMain.on("toggle-fullscreen", () => {
	if (mainWindow) {
		mainWindow.setFullScreen(!mainWindow.isFullScreen());
	}
});
