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

const isCodePush = APP_CONFIG.CONSOLE == false;

const RootApp = () => {
	// ✅ Lazy require App INSIDE the component — avoids circular dep timing issue
	const App = require("./App").default;

	return (
		<ErrorBoundary>
			<Provider store={store}>
				<App />
			</Provider>
			{isCodePush ? <CustomCodepush /> : null}
		</ErrorBoundary>
	);
};

AppRegistry.registerComponent(appName, () => RootApp);
