import React, { useEffect, useState } from "react";
import { AppRegistry, Linking } from "react-native";
import { name as appName } from "./app.json";
import { Provider } from "react-redux";
import ErrorBoundary from "./Application_Configuration_Modules/Utility_Layer/errorHandling";
import { CustomCodepush } from "./Application_Configuration_Modules/App_CodePush/CustomCodepush";
import {
	APP_CONFIG,
	APP_CONFIG_STORAGE_KEY,
	PENDING_SETUP_STORAGE_KEY,
	applyAppConfigData,
	decodeSetupLink,
	store,
	storage,
} from "@packages/shared";
import { ThemeProvider } from "@innomate/theme";
import { notifyServerSetupPending } from "./helper/serverSetupBridge";

const RootApp = () => {
	const [isBootstrapped, setIsBootstrapped] = useState(false);

	useEffect(() => {
		let isMounted = true;
		const handleUrl = async (url) => {
			if (!url || !url.includes("config=")) return;
			try {
				const payload = decodeSetupLink(url);
				await storage.setItem(PENDING_SETUP_STORAGE_KEY, payload);
				notifyServerSetupPending(payload);
			} catch (error) {
				console.error("Failed to decode setup link", error);
			}
		};

		const bootstrap = async () => {
			const storedConfig = await storage.getItem(APP_CONFIG_STORAGE_KEY);

			if (storedConfig) {
				applyAppConfigData(storedConfig);
			}

			const initialUrl = await Linking.getInitialURL();
			await handleUrl(initialUrl);

			if (isMounted) {
				setIsBootstrapped(true);
			}
		};

		bootstrap();

		const subscription = Linking.addEventListener("url", ({ url }) => handleUrl(url));

		return () => {
			isMounted = false;
			subscription.remove();
		};
	}, []);

	if (!isBootstrapped) {
		return null;
	}

	const isCodePush = APP_CONFIG.CONSOLE == false;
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
