import React from "react";
import { SafeAreaView } from "react-native";
import BackIcon_Component from "../components/back_icon";
import { USER_ROLES, elementProps, useTheme } from "@packages/shared";
import ShareUserWorkspace from "../../components/user-share/ShareUserWorkspace";
import HeaderComponent from "../../components/header_component";
const ShareControl_Screen = ({ navigation, route }) => {
	const assignedTo = route?.params?.assignedTo;
	const { theme } = useTheme();

	return (
		<SafeAreaView
			{...elementProps("ShareControl_SafeAreaView")}
			style={{ flex: 1, backgroundColor: theme.colors.background }}
		>
			<HeaderComponent
				{...elementProps("ShareControl_BackButton")}
				navigation={navigation}
				title={"Share"}
			/>
			<ShareUserWorkspace permissionOptions={USER_ROLES} username={assignedTo || ""} />
		</SafeAreaView>
	);
};

export default ShareControl_Screen;
