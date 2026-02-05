import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import Login from "../components/Login.js";

const OpenStack = ({ applicationState }) => {
	const location = useLocation();

	console.log("Current path:", location.pathname);
	console.log("Full location:", location);
	return (
		<Routes>
			<Route path="/" element={<Login />} />
			<Route path="*" element={<Navigate to="/" replace />} />
		</Routes>
	);
};

export default OpenStack;
