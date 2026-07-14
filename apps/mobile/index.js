/**
 * @format
 */
import { AppRegistry } from "react-native";
import { name as appName } from "./app.json";
import { Provider } from "react-redux";
import ErrorBoundary from "./Application_Configuration_Modules/Utility_Layer/errorHandling";
import { CustomCodepush } from "./Application_Configuration_Modules/App_CodePush/CustomCodepush";
import { APP_CONFIG, store } from "@packages/shared";
import { ThemeProvider } from "@innomate/theme";
// //console.error("app config in index", ThemeProvider);
// console.log("=== DEBUGGING ===");
// console.log("ThemeProvider source code:");
// console.log(ThemeProvider.toString());
// import { ThemeProvider } from "../../packages/shared/theme/themeProvider/themeProvider";

const isCodePush = APP_CONFIG.CONSOLE == true;

// Silence noisy console output app-wide unless logging is explicitly enabled via
// APP_CONFIG.CONSOLE. This removes the JS-bridge serialization cost of the ~190
// stray console.* debug calls scattered across the app in builds where CONSOLE
// is off (CLOUD today; set PRODUCTION.CONSOLE = false to gain it in prod).
// console.warn / console.error are preserved.
if (!APP_CONFIG?.CONSOLE) {
	const noop = () => {};
	console.log = noop;
	console.info = noop;
	console.debug = noop;
}

const RootApp = () => {
	const App = require("./App").default;

	return (
		<ErrorBoundary>
			<Provider store={store}>
				<ThemeProvider>
					<App />
				</ThemeProvider>
			</Provider>

			{isCodePush ? <CustomCodepush /> : null}
		</ErrorBoundary>
	);
};

AppRegistry.registerComponent(appName, () => RootApp);
