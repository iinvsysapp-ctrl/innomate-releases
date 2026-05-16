import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { Provider } from "react-redux";
// import store from "../../../packages/shared/src/redux/store.js";
import { ThemeProvider } from "@innomate/theme";
import { APP_CONFIG, store } from "@packages/shared";

const isConsoleEnabled = APP_CONFIG?.CONSOLE === true;

if (!isConsoleEnabled) {
	console.log = () => {};
	console.info = () => {};
	console.warn = () => {};
	console.error = () => {};
	console.debug = () => {};
}

createRoot(document.getElementById("root")).render(
	<Provider store={store}>
		<ThemeProvider platform="web">
			<App />
		</ThemeProvider>
	</Provider>,
);
