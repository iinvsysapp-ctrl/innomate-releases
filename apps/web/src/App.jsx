import "./App.css";
// import { storage } from "@repo/storage";
import CONFIG from "./constant";

function App() {
	console.log("API URL:", CONFIG.BASEURL);

	const handleClick = async () => {
		// console.log(await storage.getItem("token"));
		// await storage.removeItem("token");
		// console.log(await storage.getItem("token"));
		// await storage.setItem("token", "1234");
	};

	return (
		<>
			<div onClick={() => handleClick()}>Web site</div>
		</>
	);
}

export default App;
