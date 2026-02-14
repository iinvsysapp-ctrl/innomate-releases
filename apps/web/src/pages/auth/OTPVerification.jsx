/**
 * OTP Verification Page
 */

import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ROUTE_PATHS } from '../../routes/routePaths';
import { AuthLayout } from '../../layouts';
// import './Auth.css';

const OTPVerification = () => {
	const navigate = useNavigate();
	const [otp, setOtp] = useState(['', '', '', '', '', '']);
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState('');

	const handleChange = (index, value) => {
		if (value.length > 1) return;
		
		const newOtp = [...otp];
		newOtp[index] = value;
		setOtp(newOtp);

		// Auto-focus next input
		if (value && index < 5) {
			const nextInput = document.getElementById(`otp-${index + 1}`);
			nextInput?.focus();
		}
	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		setIsLoading(true);
		setError('');

		const otpValue = otp.join('');

		try {
			// TODO: Implement actual OTP verification API call
			console.log('OTP verification:', otpValue);
			setError('OTP verification API not implemented yet');
		} catch (err) {
			setError(err.message || 'OTP verification failed');
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<AuthLayout>
			<div className="auth-form">
				<h2 className="auth-title">Verify OTP</h2>
				<p className="auth-subtitle">Enter the 6-digit code sent to your email</p>

				{error && <div className="auth-error">{error}</div>}

				<form onSubmit={handleSubmit}>
					<div className="otp-inputs">
						{otp.map((digit, index) => (
							<input
								key={index}
								id={`otp-${index}`}
								type="text"
								maxLength="1"
								value={digit}
								onChange={(e) => handleChange(index, e.target.value)}
								className="otp-input"
							/>
						))}
					</div>

					<button type="submit" className="auth-btn" disabled={isLoading}>
						{isLoading ? 'Verifying...' : 'Verify OTP'}
					</button>
				</form>

				<p className="auth-footer">
					Didn't receive the code?{' '}
					<button className="resend-btn">Resend OTP</button>
				</p>

				<p className="auth-footer">
					<Link to={ROUTE_PATHS.LOGIN}>Back to Sign In</Link>
				</p>
			</div>
		</AuthLayout>
	);
};

export default OTPVerification;
