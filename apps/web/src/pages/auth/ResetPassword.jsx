/**
 * Reset Password Page
 */

import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ROUTE_PATHS } from '../../routes/routePaths';
import { AuthLayout } from '../../layouts';
// import './Auth.css';

const ResetPassword = () => {
	const navigate = useNavigate();
	const [formData, setFormData] = useState({
		password: '',
		confirmPassword: '',
	});
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState('');

	const handleChange = (e) => {
		setFormData({
			...formData,
			[e.target.name]: e.target.value,
		});
	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		setIsLoading(true);
		setError('');

		if (formData.password !== formData.confirmPassword) {
			setError('Passwords do not match');
			setIsLoading(false);
			return;
		}

		try {
			// TODO: Implement actual reset password API call
			console.log('Reset password');
			setError('Reset password API not implemented yet');
		} catch (err) {
			setError(err.message || 'Failed to reset password');
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<AuthLayout>
			<div className="auth-form">
				<h2 className="auth-title">Reset Password</h2>
				<p className="auth-subtitle">Enter your new password</p>

				{error && <div className="auth-error">{error}</div>}

				<form onSubmit={handleSubmit}>
					<div className="form-group">
						<label htmlFor="password">New Password</label>
						<input
							type="password"
							id="password"
							name="password"
							value={formData.password}
							onChange={handleChange}
							placeholder="Enter new password"
							required
						/>
					</div>

					<div className="form-group">
						<label htmlFor="confirmPassword">Confirm Password</label>
						<input
							type="password"
							id="confirmPassword"
							name="confirmPassword"
							value={formData.confirmPassword}
							onChange={handleChange}
							placeholder="Confirm new password"
							required
						/>
					</div>

					<button type="submit" className="auth-btn" disabled={isLoading}>
						{isLoading ? 'Resetting...' : 'Reset Password'}
					</button>
				</form>

				<p className="auth-footer">
					<Link to={ROUTE_PATHS.LOGIN}>Back to Sign In</Link>
				</p>
			</div>
		</AuthLayout>
	);
};

export default ResetPassword;
