import { useEffect, useState } from "react";
import "./App.css";
import { storage } from "@repo/storage";
import { setUserDetailsDirect } from "../../../packages/shared/src/redux/application_slice";
import { useDispatch, useSelector } from "react-redux";
import CONFIG from "./constant";
import { app } from "./firebase";
import theme from "@innomate/theme";

function App() {
	const dispatch = useDispatch();
	const userDetails = useSelector((s) => s.application_state);
	const [count, setCount] = useState(0);

	useEffect(() => {
		console.log("User Details (from Redux):", userDetails);
		console.log("Firebase app initialized:", app.name);
		console.log("Theme:", theme.web);
	}, [userDetails]);

	console.log("API URL:", CONFIG.BASEURL);

	const handleClick = async () => {
		console.log(await storage.getItem("token"));
		await storage.removeItem("token");
		console.log(await storage.getItem("token"));
		await storage.setItem("token", "1234");
		dispatch(setUserDetailsDirect({ username: "Updatedd" }));
	};

	return (
		<>
			<div onClick={() => handleClick()}>Welcome to satyam cinimas</div>
		</>
	);
}

export default App;
