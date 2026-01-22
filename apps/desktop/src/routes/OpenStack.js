import { Route, Routes } from "react-router-dom";
import Login from "../components/Login.js";

const OpenStack = ({ applicationState }) => {
	return (
		<Routes>
			<Route path="/" element={<Login applicationState={applicationState} />} />
		</Routes>
	);
};

export default OpenStack;
