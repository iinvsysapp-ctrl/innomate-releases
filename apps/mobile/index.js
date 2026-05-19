/**
 * @format
 */
import React, { useEffect, useState } from "react";
import { AppRegistry, Linking } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
	APP_CONFIG_BOOTSTRAP_GLOBAL_KEY,
	APP_CONFIG_DATA_KEY,
} from "../../packages/shared/src/commonService/config/appConfigKeys";
import { name as appName } from "./app.json";
import { Provider } from "react-redux";
// //console.error("app config in index", ThemeProvider);
// console.log("=== DEBUGGING ===");
// console.log("ThemeProvider source code:");
// console.log(ThemeProvider.toString());
// import { ThemeProvider } from "../../packages/shared/theme/themeProvider/themeProvider";

const parseConfigFromUrl = (url) => {
	if (!url) return null;
	const match = url.match(/[?&]config=([^&]+)/);
	if (!match) return null;
	try {
		const decoded = decodeURIComponent(match[1]);
		return JSON.parse(decoded);
	} catch (error) {
		console.error("Failed to parse setup config", error);
		return null;
	}
};

const readStoredAppConfig = async () => {
	const raw = await AsyncStorage.getItem(APP_CONFIG_STORAGE_KEY);
	if (!raw) return null;
	try {
		return JSON.parse(raw);
	} catch (error) {
		console.error("Failed to parse stored app config", error);
		return null;
	}
};

const bootstrapAppConfig = async () => {
	try {
		const initialUrl = await Linking.getInitialURL();
		const urlConfig = parseConfigFromUrl(initialUrl);
		const config = urlConfig || (await readStoredAppConfig());
		if (!config) return;

		globalThis[APP_CONFIG_BOOTSTRAP_GLOBAL_KEY] = config;
		if (urlConfig) {
			await AsyncStorage.setItem(APP_CONFIG_DATA_KEY, JSON.stringify(config));
		}
	} catch (error) {
		console.error("Failed to bootstrap app config", error);
	}
};

const RootApp = () => {
	const [sharedModules, setSharedModules] = useState(null);

	useEffect(() => {
		let isMounted = true;
		(async () => {
			await bootstrapAppConfig();
			if (!isMounted) return;
			const { APP_CONFIG, store } = require("@packages/shared");
			setSharedModules({ APP_CONFIG, store });
		})();

		return () => {
			isMounted = false;
		};
	}, []);

	if (!sharedModules) return null;

	const App = require("./App").default;
	const ErrorBoundary =
		require("./Application_Configuration_Modules/Utility_Layer/errorHandling").default;
	const { ThemeProvider } = require("@innomate/theme");
	const isCodePush = sharedModules.APP_CONFIG.CONSOLE == false;
	const CustomCodepush = isCodePush
		? require("./Application_Configuration_Modules/App_CodePush/CustomCodepush").CustomCodepush
		: null;

	return (
		<ErrorBoundary>
			<Provider store={sharedModules.store}>
				<ThemeProvider>
					<App />
				</ThemeProvider>
			</Provider>

			{isCodePush && CustomCodepush ? <CustomCodepush /> : null}
		</ErrorBoundary>
	);
};

AppRegistry.registerComponent(appName, () => RootApp);
