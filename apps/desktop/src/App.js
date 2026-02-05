import "./App.css";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import RouterStack from "./routes/RouterStack.js";
import { saveConsoles } from "./core/logManager.js";
import { ERROR, GENERAL } from "./core/Constant.js";
import { ErrorBoundary } from "react-error-boundary";
import { useError } from "./Utils/ErrorContext.js";
import NoInternetScreen from "./Utils/NoInternet.js";
import { initializeErrorHandler } from "./auth/Api.js";
import GlobalCustomDialog from "./components/PopUpComponent/popupComponent.js";
import { setUserId, setUserToken } from "@packages/shared/src/redux/slice/user_slice.js";

function App() {
	const user_token = useSelector((state) => state.user_state.user_id);
	const dispatch = useDispatch();
	const { hasError, showError } = useError();

	// Initialize error handler on mount
	useEffect(() => {
		initializeErrorHandler(showError);
	}, [showError]);

	useEffect(() => {
		try {
			let user_id = localStorage.getItem("user_id") || null;
			let userDetials = JSON.parse(localStorage.getItem("userDetials") || "null");
			let auth_token = localStorage.getItem("auth_token") || null;
			dispatch(setUserId(user_id));
			dispatch(setUserToken(auth_token));
			// dispatch({
			// 	type: "ALL_STATE_UPDATE",
			// 	authToken: auth_token,
			// 	user_token: user_id,
			// 	associativeDevice: [],
			// 	userDetails: userDetials,
			// 	loader: false,
			// });
		} catch (error) {
			saveConsoles(`${ERROR} ${GENERAL} Initial data framing ERROR in App.js ${error}`);
		}
	}, [dispatch]);

	// Just show error screen, no retry
	if (hasError) {
		return <NoInternetScreen />;
	}

	function ErrorFallback({ error, resetErrorBoundary }) {
		return (
			<div style={{ padding: "2rem", color: "red" }}>
				<h2>Something went wrong:</h2>
				<pre>{error.message}</pre>
				<button onClick={resetErrorBoundary}>Go Back</button>
			</div>
		);
	}

	return (
		<ErrorBoundary
			FallbackComponent={ErrorFallback}
			onReset={() => {
				window.history.back();
			}}
		>
			<RouterStack applicationState={user_token} />
			<GlobalCustomDialog />
		</ErrorBoundary>
	);
}

export default App;
