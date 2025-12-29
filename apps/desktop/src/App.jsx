import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setUserDetailsDirect } from "../../../packages/shared/src/redux/application_slice";
import CONFIG from "./constant";
import theme from "@innomate/theme";

function App() {
	const dispatch = useDispatch();
	const userDetails = useSelector((s) => s.application_state);
	useEffect(() => {
		console.log("User Details (from Redux):", userDetails);
	}, [userDetails]);
	console.log("Desktop API URL:", CONFIG.BASEURL);
	console.log("Theme:", theme.desktop);

	const handleClick = () => {
		localStorage.setItem("click_message", "You clicked the message!");
		const value = localStorage.getItem("click_message");
		alert("Stored Value: " + value);
		dispatch(setUserDetailsDirect({ username: "Updatedd" }));
	};

	return (
		<div onClick={handleClick}>
			<h1>Have a nice day!</h1>
		</div>
	);
}

export default App;
