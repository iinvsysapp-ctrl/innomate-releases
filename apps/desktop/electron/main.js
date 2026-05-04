import { app, BrowserWindow, Tray, Menu, nativeImage, ipcMain, shell } from "electron";
import { fileURLToPath } from "url";
import path from "path";

// ─── ESM __dirname fix (not available natively in ESM) ───────────────────────
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const isDev = process.env.NODE_ENV === "development" || !app.isPackaged;
const DEV_URL = "http://localhost:3005";

// ─── Single instance lock ─────────────────────────────────────────────────────
// If exe is launched while already running in tray → just show the window
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
	app.quit();
	process.exit(0);
}

// ─── Globals ──────────────────────────────────────────────────────────────────
let mainWindow = null;
let tray = null;

// ─── Resolve icon path for both dev and packaged builds ──────────────────────
function getIconPath() {
	if (isDev) {
		// During dev, icon sits in build/ at project root
		return path.join(__dirname, "../build/logo.ico");
	}
	// In packaged app, electron-builder puts build resources in process.resourcesPath
	return path.join(process.resourcesPath, "logo.ico");
}

function getTrayIcon() {
	try {
		const img = nativeImage.createFromPath(getIconPath());
		if (!img.isEmpty()) return img;
	} catch (_) {}
	// Absolute fallback: empty 16×16 transparent image so tray never crashes
	return nativeImage.createEmpty();
}

// ─── Create the browser window ────────────────────────────────────────────────
function createWindow() {
	mainWindow = new BrowserWindow({
		width: 1280,
		height: 800,
		minWidth: 900,
		minHeight: 600,
		show: false, // show only after paint (no white flash)
		icon: getIconPath(),
		webPreferences: {
			nodeIntegration: false,
			contextIsolation: true,
			preload: path.join(__dirname, "preload.mjs"),
		},
	});

	if (isDev) {
		mainWindow.loadURL(DEV_URL);
		// mainWindow.webContents.openDevTools();  // uncomment if needed
	} else {
		mainWindow.loadFile(path.join(__dirname, "../dist/index.html"));
	}

	// Show window only after it has fully rendered (no blank flash on startup)
	mainWindow.once("ready-to-show", () => {
		mainWindow.show();
		mainWindow.focus();
	});

	// ── CRITICAL: intercept the close button → hide to tray instead of quitting
	mainWindow.on("close", (e) => {
		if (app.isQuiting) return; // real quit from tray menu — let it through
		e.preventDefault();
		mainWindow.hide();

		// First time: show a balloon so the user knows where the app went
		if (!app._trayHintShown && tray) {
			app._trayHintShown = true;
			tray.displayBalloon({
				iconType: "info",
				title: "Innomate is still running",
				content: "App minimised to system tray. Click the tray icon to reopen.",
			});
		}
	});

	mainWindow.on("closed", () => {
		mainWindow = null;
	});
}

// ─── Show and focus the window (handles hidden + minimised states) ────────────
function showWindow() {
	if (!mainWindow) {
		createWindow();
		return;
	}
	if (!mainWindow.isVisible()) mainWindow.show();
	if (mainWindow.isMinimized()) mainWindow.restore();
	mainWindow.focus();
}

// ─── System tray ─────────────────────────────────────────────────────────────
function createTray() {
	tray = new Tray(getTrayIcon());
	tray.setToolTip("Innomate");

	const menu = Menu.buildFromTemplate([
		{
			label: "Open Innomate",
			click: () => showWindow(),
		},
		{ type: "separator" },
		{
			label: "Quit",
			click: () => {
				app.isQuiting = true;
				app.quit();
			},
		},
	]);

	tray.setContextMenu(menu);

	// Left-click → always show the window
	tray.on("click", () => showWindow());
	tray.on("double-click", () => showWindow());
}

// ─── Second instance → surface existing window ───────────────────────────────
app.on("second-instance", () => {
	showWindow();
});

// ─── App ready ────────────────────────────────────────────────────────────────
app.whenReady().then(() => {
	if (process.platform === "win32") {
		app.setAppUserModelId("com.innomate.desktop");
	}
	createTray();
	createWindow();
});

// ─── CRITICAL: do NOT quit when all windows close ────────────────────────────
// Default Electron behaviour is to quit here — we suppress it so the tray
// keeps the process alive after the user closes the window.
app.on("window-all-closed", () => {
	// intentionally empty — tray keeps the app alive
});

// macOS: re-show when dock icon is clicked
app.on("activate", () => {
	if (BrowserWindow.getAllWindows().length === 0) createWindow();
	else showWindow();
});

// ─── IPC: let React trigger hide / quit ──────────────────────────────────────
ipcMain.on("hide-window", () => {
	if (mainWindow) mainWindow.hide();
});

ipcMain.on("quit-app", () => {
	app.isQuiting = true;
	app.quit();
});
