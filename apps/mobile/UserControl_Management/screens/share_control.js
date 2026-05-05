import React from "react";
import { SafeAreaView } from "react-native";
import BackIcon_Component from "../components/back_icon";
import { elementProps } from "../../helper/elementid";
import { USER_ROLES } from "@packages/shared";
import ShareUserWorkspace from "../../components/user-share/ShareUserWorkspace";
import { useTheme } from "@packages/shared";

const ShareControl_Screen = ({ navigation, route }) => {
	const assignedTo = route?.params?.assignedTo;
	const { theme } = useTheme();

	return (
		<SafeAreaView
			{...elementProps("ShareControl_SafeAreaView")}
			style={{ flex: 1, backgroundColor: theme.colors.background }}
		>
			<BackIcon_Component
				{...elementProps("ShareControl_BackButton")}
				navigation={navigation}
				title={"Share"}
			/>
			<ShareUserWorkspace permissionOptions={USER_ROLES} username={assignedTo || ""} />
		</SafeAreaView>
	);
};

export default ShareControl_Screen;
