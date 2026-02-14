/**
 * OpenStack Component
 * Routes for unauthenticated users (Login, Register, Forgot Password, etc.)
 */

import { Route, Routes, Navigate } from 'react-router-dom';
import { ROUTE_PATHS } from './routePaths';

// Auth Pages
import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';
import ForgotPassword from '../pages/auth/ForgotPassword';
import ResetPassword from '../pages/auth/ResetPassword';
import OTPVerification from '../pages/auth/OTPVerification';
import SecurityQuestion from '../pages/auth/Security_Question';

const OpenStack = () => {
	return (
		<Routes>
			{/* Auth Routes */}
			<Route path={ROUTE_PATHS.LOGIN} element={<Login />} />
			<Route path={ROUTE_PATHS.REGISTER} element={<Register />} />
			<Route path={ROUTE_PATHS.FORGOT_PASSWORD} element={<ForgotPassword />} />
			<Route path={ROUTE_PATHS.RESET_PASSWORD} element={<ResetPassword />} />
			<Route path={ROUTE_PATHS.OTP_VERIFICATION} element={<OTPVerification />} />
            <Route path={ROUTE_PATHS.SECURITY_QUESTION} element={<SecurityQuestion />}/>

			{/* Redirect any unknown route to login */}
			<Route path="*" element={<Navigate to={ROUTE_PATHS.LOGIN} replace />} />
		</Routes>
	);
};

export default OpenStack;
