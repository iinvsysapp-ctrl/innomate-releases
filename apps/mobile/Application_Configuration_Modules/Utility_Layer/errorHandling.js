import React from "react";
import { View, Text } from "react-native";
import crashlytics from "@react-native-firebase/crashlytics";
import { log } from "@packages/shared";

class ErrorBoundary extends React.Component {
	constructor(props) {
		super(props);
		this.state = { hasError: false };
	}

	static getDerivedStateFromError(error) {
		return { hasError: true };
	}

	componentDidCatch(error, info) {
		log.sys("CRASHLYTICS LOG", error);
		crashlytics().log(`Error: ${error.message}`);
		crashlytics().recordError(error);
		crashlytics().setAttribute("errorMessage", error.message);
	}

	render() {
		if (this.state.hasError) {
			return <></>;
		}
		return this.props.children;
	}
}

export default ErrorBoundary;
