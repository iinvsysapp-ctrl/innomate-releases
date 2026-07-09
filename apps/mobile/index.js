import React, { useEffect, useState } from "react";
import { AppRegistry, Linking } from "react-native";
import { name as appName } from "./app.json";
import { Provider } from "react-redux";
import ErrorBoundary from "./Application_Configuration_Modules/Utility_Layer/errorHandling";
import { CustomCodepush } from "./Application_Configuration_Modules/App_CodePush/CustomCodepush";
import {
	APP_CONFIG,
	APP_CONFIG_STORAGE_KEY,
	applyAppConfigData,
	resolveStoredOnPremiseConfig,
	decodeSetupLink,
	store,
	storage,
	setOnboardingScreen,
} from "@packages/shared";
import { ThemeProvider } from "@innomate/theme";
import { notifyServerSetupPending } from "./helper/serverSetupBridge";

const RootApp = () => {
	const isCodePush = APP_CONFIG.CONSOLE == false;
	const App = require("./App").default;
	const [isBootstrapped, setIsBootstrapped] = useState(false);

	useEffect(() => {
		const handleUrl = (url) => {
			if (!url || !url.includes("config=")) return;
			try {
				notifyServerSetupPending(decodeSetupLink(url));
			} catch (error) {
				console.error("Failed to decode setup link", error);
			}
		};

		const bootstrap = async () => {
			let isFirstTime = await storage.getItem("onboarding");
			setOnboardingScreen(isFirstTime);

			const storedConfig = await storage.getItem(APP_CONFIG_STORAGE_KEY);
			if (storedConfig) {
				// Saved value is the raw payload; rebuild the URLs from it before applying.
				applyAppConfigData(resolveStoredOnPremiseConfig(storedConfig));
			}

			handleUrl(await Linking.getInitialURL());

			setIsBootstrapped(true);
		};

		bootstrap();

		const subscription = Linking.addEventListener("url", ({ url }) => handleUrl(url));

		return () => {
			subscription.remove();
		};
	}, []);

	

	return (
		<ErrorBoundary>
			<Provider store={store}>
				<ThemeProvider>
					<App isBootstrapped={isBootstrapped} />
				</ThemeProvider>
			</Provider>

			{isCodePush ? <CustomCodepush /> : null}
		</ErrorBoundary>
	);
};

AppRegistry.registerComponent(appName, () => RootApp);
