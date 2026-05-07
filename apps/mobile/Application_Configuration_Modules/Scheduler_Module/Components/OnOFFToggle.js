import { memo } from "react";
import { StyleSheet } from "react-native";
import { useSelector } from "react-redux";
import ToggleSwitch from "toggle-switch-react-native";
import { PRIMARY } from "../../common_constants";
import { elementProps } from "@packages/shared";

const OnOffToggleFunc = memo(({ status, OnOffControl }) => {
	const app_theme = useSelector((state) => state.ui_state.app_theme);

	return (
		<ToggleSwitch
			{...elementProps("OnOFFToggle_Button")}
			isOn={status || false}
			onColor={app_theme?.mode == "dark" ? "#CBAF87" : "#CBAF87"}
			offColor={app_theme?.mode == "dark" ? "#000000" : "#E6EBEC"}
			size="large"
			onToggle={(isOn) => {
				OnOffControl(isOn);
			}}
			animationSpeed={500}
			thumbOnStyle={{ backgroundColor: "white" }}
			thumbOffStyle={{ backgroundColor: PRIMARY }}
		/>
	);
});

export default OnOffToggleFunc;

const styles = StyleSheet.create({
	thumbOnStyle: {
		backgroundColor: "#fff",
		shadowColor: "#000",
		shadowOffset: { width: 0, height: 2 },
		shadowOpacity: 0.3,
		shadowRadius: 4,
		elevation: 5, // Android
	},
	thumbOffStyle: {
		backgroundColor: "rgba(203, 175, 135, 1)",
		shadowColor: "#000",
		shadowOffset: { width: 0, height: 2 },
		shadowOpacity: 0.3,
		shadowRadius: 4,
		elevation: 5, // Android
	},
});
