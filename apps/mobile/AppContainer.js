import React from "react";
import { NavigationContainer, DefaultTheme, DarkTheme } from "@react-navigation/native";
import { LoggedInStack } from "./LoggedInStack";
import { OpenStack } from "./OpenStack";
import { navigationRef } from "./components/navigationService";
import { useSelector } from "react-redux";

export function AppContainer(props) {
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const MyTheme = {
		...(app_theme?.mode === "dark" ? DarkTheme : DefaultTheme),
		colors: {
			...(app_theme?.mode === "dark" ? DarkTheme.colors : DefaultTheme?.colors),
			background: app_theme?.mode === "dark" ? "#000000" : "#FFFFFF",
		},
	};
	const linking = {
		prefixes: [
			"https://innomateweb-68a02.web.app", // staging
			"https://innomateweb-dev.web.app", // development
			"https://innomate.iinvsys.com/", // production
		],
		config: {
			screens: {
				onBoarding: "setup",
			},
		},
	};
	return (
		<NavigationContainer
			linking={linking}
			screenOptions={({ navigation }) => {
				return {
					detachPreviousScreen: !navigation.isFocused(),
				};
			}}
			theme={MyTheme}
			ref={navigationRef}
		>
			{props.userToken ? <LoggedInStack /> : <OpenStack onboarding={props.onboarding} />}
		</NavigationContainer>
	);
}
