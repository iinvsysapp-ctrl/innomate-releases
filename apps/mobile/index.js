import React, { useEffect, useState } from "react";
import {
	AppRegistry,
	Linking,
	View,
	Image,
	ActivityIndicator,
	StyleSheet,
} from "react-native";
import { name as appName } from "./app.json";
import { Provider } from "react-redux";
import ErrorBoundary from "./Application_Configuration_Modules/Utility_Layer/errorHandling";
import { CustomCodepush } from "./Application_Configuration_Modules/App_CodePush/CustomCodepush";
import {
	APP_CONFIG,
	APP_CONFIG_STORAGE_KEY,
	applyAppConfigData,
	decodeSetupLink,
	store,
	storage,
	setOnboardingScreen,
} from "@packages/shared";
import { ThemeProvider } from "@innomate/theme";
import { notifyServerSetupPending } from "./helper/serverSetupBridge";
// const BootSplash = () => (
// 	<View style={styles.splash}>
// 		<Image source={require("./assets/images/innomate_splash.png")} style={styles.splashImage} />
// 		<ActivityIndicator style={styles.splashLoader} size="small" color="#0ea5e9" />
// 	</View>
// );

const RootApp = () => {
	const [isBootstrapped, setIsBootstrapped] = useState(false);
	let isFirstTime;

	useEffect(() => {
		let isMounted = true;
		const handleUrl = (url) => {
			if (!url || !url.includes("config=")) return;
			try {
				notifyServerSetupPending(decodeSetupLink(url));
			} catch (error) {
				console.error("Failed to decode setup link", error);
			}
		};

		const bootstrap = async () => {
			isFirstTime = await storage.getItem("onboarding");
			setOnboardingScreen(isFirstTime);

			const storedConfig = await storage.getItem(APP_CONFIG_STORAGE_KEY);
			if (storedConfig) {
				applyAppConfigData(storedConfig);
			}

			handleUrl(await Linking.getInitialURL());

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

	// if (!isBootstrapped) {
	// 	return <BootSplash />;
	// }

	const isCodePush = APP_CONFIG.CONSOLE == false;
	const App = require("./App").default;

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

const styles = StyleSheet.create({
	splash: {
		flex: 1,
		justifyContent: "center",
		alignItems: "center",
		backgroundColor: "#ffffff",
	},
	splashImage: {
		width: "70%",
		height: "70%",
		resizeMode: "contain",
	},
	splashLoader: {
		position: "absolute",
		bottom: 64,
	},
});

AppRegistry.registerComponent(appName, () => RootApp);
