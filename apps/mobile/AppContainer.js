import React from "react";
import { NavigationContainer, DefaultTheme, DarkTheme, Theme } from "@react-navigation/native";
import { LoggedInStack } from "./LoggedInStack";
import { OpenStack } from "./OpenStack";
import { navigationRef, tryPendingNavigation } from "./components/navigationService";
import { useSelector } from "react-redux";

export function AppContainer(props) {
  const { app_theme } = useSelector((state) => state.App_Theme);
  const MyTheme = {
    ...(app_theme.mode === "dark" ? DarkTheme : DefaultTheme),
    colors: {
      ...(app_theme.mode === "dark" ? DarkTheme.colors : DefaultTheme.colors),
      background: app_theme.mode === "dark" ? "#000000" : "#FFFFFF",
    },
  };
  return (
    <NavigationContainer
      screenOptions={({ navigation }) => {
        return {
          detachPreviousScreen: !navigation.isFocused(),
        };
      }}
      theme={MyTheme}
      ref={navigationRef}
      // onReady={() => {

      //   tryPendingNavigation();
      // }}
      // theme={{ backgroundColor: "red" }}
      // transitionerStyle={{
      //   backgroundColor: "black",
      // }}
    >
      {props.userToken ? <LoggedInStack /> : <OpenStack onboarding={props.onboarding} />}
    </NavigationContainer>
  );
}
