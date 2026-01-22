import { Navigate } from "react-router-dom";
import AnimationComponent from "../components/LottieLoader.js";

export const InitialRoute = ({ applicationState, render, titleExists }) => {
	if (titleExists === true) return <Navigate to="/home" replace />;
	if (titleExists === false)
		return <Navigate to="/addTitle" replace state={{ screen: "login" }} />;
	return <AnimationComponent key="loading" data={1} />;
};
