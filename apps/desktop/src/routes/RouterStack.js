import { HashRouter } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import OpenStack from "./OpenStack.js";
import LoggedStack from "./LoggedInStack.js";
import bgImage from "../assets/svg/HomePage.svg";
import AnimationComponent from "../components/LottieLoader.js";
import { useEffect, useState } from "react";

const RouterStack = ({ applicationState, render }) => {
	const [loader, setLoader] = useState(true);
	const [isAuthenticated, setIsAuthenticated] = useState(false);

	useEffect(() => {
		const authToken = localStorage.getItem("auth_token");
		const userId = localStorage.getItem("user_id");

		setIsAuthenticated(
			!!(authToken && userId && applicationState && applicationState !== "null")
		);

		if (loader) {
			const timer = setTimeout(() => {
				setLoader(false);
			}, 3000);
			return () => clearTimeout(timer);
		}
	}, [loader, applicationState]);

	console.log("applicationState...........", applicationState, isAuthenticated);

	return (
		<HashRouter>
			<Toaster
				position="top-center"
				reverseOrder={false}
				toastOptions={{
					style: {
						zIndex: 99999,
					},
				}}
				containerStyle={{
					zIndex: 99999,
				}}
			/>
			{loader ? (
				<AnimationComponent data={1} />
			) : (
				<>
					{isAuthenticated ? (
						<div style={styles.container}>
							<LoggedStack applicationState={applicationState} render={render} />
						</div>
					) : (
						<div style={styles.container1}>
							<OpenStack applicationState={applicationState} render={render} />
						</div>
					)}
				</>
			)}
		</HashRouter>
	);
};

const styles = {
	container: {
		display: "flex",
		flexDirection: "row",
		height: "100vh",
		width: "100vw",
		backgroundImage: `url(${bgImage})`,
		backgroundSize: "cover",
	},
	container1: {
		display: "flex",
		flexDirection: "column",
		height: "100vh",
		width: "100vw",
	},
};

export default RouterStack;
