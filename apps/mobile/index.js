/**
 * @format
 */
import { AppRegistry } from "react-native";
import { name as appName } from "./app.json";
import { Provider } from "react-redux";
import ErrorBoundary from "./Application_Configuration_Modules/Utility_Layer/errorHandling";
import { CustomCodepush } from "./Application_Configuration_Modules/App_CodePush/CustomCodepush";
import { APP_CONFIG } from "./constants";
import { store } from "@packages/shared";
import { ThemeProvider } from "@innomate/theme";
// console.error("app config in index", ThemeProvider);
// console.log("=== DEBUGGING ===");
// console.log("ThemeProvider source code:");
// console.log(ThemeProvider.toString());
// import { ThemeProvider } from "../../packages/shared/theme/themeProvider/themeProvider";

const isCodePush = APP_CONFIG.CONSOLE == false;

const RootApp = () => {
	// ✅ Lazy require App INSIDE the component — avoids circular dep timing issue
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
