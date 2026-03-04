/**
 * OpenStack Component
 * Routes for unauthenticated users (Login, Register, Forgot Password, etc.)
 */

import { Route, Routes, Navigate } from "react-router-dom";
import { ROUTE_PATHS } from "./routePaths";

// Auth Pages
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import ForgotPassword from "../pages/auth/ForgotPassword";
import ResetPassword from "../pages/auth/ResetPassword";
import OTPVerification from "../pages/auth/OTPVerification";
import SecurityQuestion from "../pages/auth/Security_Question";
import VerificationScreen from "../pages/auth/VerificationScreen";
import ForgetPassOTP from "../pages/auth/ForgetPassOTP";
import HierarchySetup from "../pages/hierarchy/Hierarchy";
import MainLayout from "../layouts/MainLayout";
import ManageHierarchy from "../pages/hierarchy/manageHierarchy";

const OpenStack = () => {
	return (
		<Routes>
			{/* Auth Routes */}
			<Route element={<MainLayout />}>
				<Route path={ROUTE_PATHS.LOGIN} element={<ManageHierarchy />} />
				<Route path={ROUTE_PATHS.REGISTER} element={<Register />} />
				<Route path={ROUTE_PATHS.FORGOT_PASSWORD} element={<ForgotPassword />} />
				<Route path={ROUTE_PATHS.RESET_PASSWORD} element={<ResetPassword />} />
				<Route path={ROUTE_PATHS.SECURITY_QUESTION} element={<SecurityQuestion />} />
				<Route path={ROUTE_PATHS.SECURITY_OTP} element={<ForgetPassOTP />} />
				<Route path={ROUTE_PATHS.OTP_VERIFICATION} element={<OTPVerification />} />
				<Route path={ROUTE_PATHS.VERIFICATION} element={<VerificationScreen />} />
			</Route>

			{/* Redirect any unknown route to login */}
			{/* <Route path="*" element={<Navigate to={ROUTE_PATHS.HIERARCHY} replace />} /> */}
			{/* </Route> */}
			<Route path="*" element={<Navigate to={ROUTE_PATHS.LOGIN} replace />} />
		</Routes>
	);
};

export default OpenStack;
