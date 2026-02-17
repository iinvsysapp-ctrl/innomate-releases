/**
 * RouterStack Component
 * Main router wrapper that handles authentication state and routing
 */

import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import OpenStack from './OpenStack';
import LoggedInStack from './LoggedInStack';
import LoadingScreen from '../components/common/LoadingScreen';

const RouterStack = () => {
	const [isLoading, setIsLoading] = useState(true);
	const [isAuthenticated, setIsAuthenticated] = useState(false);
	
	// Get auth state from Redux
	const userState = useSelector((state) => state.application_state);

	useEffect(() => {
		// Check authentication status
		const checkAuth = () => {
			const authToken = localStorage.getItem('auth_token');
			const userId = localStorage.getItem('user_id');
			
			setIsAuthenticated(!!(authToken && userId && userState && userState !== 'null'));
		};

		checkAuth();

		// Simulate initial loading (splash screen)
		const timer = setTimeout(() => {
			setIsLoading(false);
		}, 2000);

		return () => clearTimeout(timer);
	}, [userState]);

    console.log('Authentication status:', isAuthenticated);

	return (
		<BrowserRouter>
			{/* Toast Notifications */}
			<Toaster
				position="top-center"
				reverseOrder={false}
				toastOptions={{
					duration: 3000,
					style: {
						background: '#333',
						color: '#fff',
						zIndex: 99999,
					},
				}}
				containerStyle={{
					zIndex: 99999,
				}}
			/>

			{/* Main Content */}
            
			{isLoading ? (
				<LoadingScreen />
			) : isAuthenticated ? (
				<div className="app-container authenticated">
					<LoggedInStack />
				</div>
			) : (
				<div className="container  unauthenticated">
					<OpenStack />
				</div>
			)}
		</BrowserRouter>
	);
};

export default RouterStack;
