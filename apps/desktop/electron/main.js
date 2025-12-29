const { app, BrowserWindow } = require("electron");
const path = require("path");

require("dotenv").config({
	path: path.resolve(__dirname, "../.env"),
});

console.log("DESKTOP API:", process.env.DESKTOP_CORE_API_URL);

function createWindow() {
	const win = new BrowserWindow({
		width: 1200,
		height: 800,
		webPreferences: {
			nodeIntegration: true,
			contextIsolation: false,
		},
	});

	if (process.env.NODE_ENV === "development") {
		win.loadURL("http://localhost:3001");
		win.webContents.openDevTools();
	} else {
		win.loadFile(path.join(__dirname, "../dist/index.html"));
	}
}

app.whenReady().then(createWindow);

app.on("window-all-closed", () => {
	if (process.platform !== "darwin") {
		app.quit();
	}
});

app.on("activate", () => {
	if (BrowserWindow.getAllWindows().length === 0) {
		createWindow();
	}
});
