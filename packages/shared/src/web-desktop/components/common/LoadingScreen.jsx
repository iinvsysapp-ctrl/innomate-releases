/**
 * LoadingScreen Component
 * Full-screen loading/splash screen
 */

import './LoadingScreen.css';

const LoadingScreen = () => {
	return (
		<div className="loading-screen">
			<div className="loading-content">
				<div className="loading-logo">
					<h1>Innomate</h1>
				</div>
				<div className="loading-spinner">
					<div className="spinner"></div>
				</div>
				<p className="loading-text">Loading...</p>
			</div>
		</div>
	);
};

export default LoadingScreen;
