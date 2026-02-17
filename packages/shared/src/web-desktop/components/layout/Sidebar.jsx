/**
 * Sidebar Component
 * Navigation sidebar for authenticated users
 */

import { NavLink, useNavigate } from 'react-router-dom';
import { ROUTE_PATHS } from '../../routes/routePaths';
import './Sidebar.css';

const Sidebar = () => {
	const navigate = useNavigate();

	const handleLogout = () => {
		localStorage.removeItem('auth_token');
		localStorage.removeItem('user_id');
		navigate(ROUTE_PATHS.LOGIN);
		window.location.reload();
	};

	const menuItems = [
		{ path: ROUTE_PATHS.HOME, label: 'Home', icon: '🏠' },
		{ path: ROUTE_PATHS.DASHBOARD, label: 'Dashboard', icon: '📊' },
		{ path: ROUTE_PATHS.DEVICES, label: 'Devices', icon: '📱' },
		{ path: ROUTE_PATHS.SWITCHES, label: 'Switches', icon: '💡' },
		{ path: ROUTE_PATHS.SMART_PANEL, label: 'Smart Panel', icon: '🎛️' },
		{ path: ROUTE_PATHS.STATISTICS, label: 'Statistics', icon: '📈' },
		{ path: ROUTE_PATHS.ANALYTICS, label: 'Analytics', icon: '📉' },
		{ path: ROUTE_PATHS.SCHEDULES, label: 'Schedules', icon: '⏰' },
		{ path: ROUTE_PATHS.HIERARCHY, label: 'Hierarchy', icon: '🏢' },
		{ path: ROUTE_PATHS.SETTINGS, label: 'Settings', icon: '⚙️' },
		{ path: ROUTE_PATHS.PROFILE, label: 'Profile', icon: '👤' },
		{ path: ROUTE_PATHS.HELP, label: 'Help', icon: '❓' },
	];

	return (
		<aside className="sidebar">
			<div className="sidebar-header">
				<h2 className="sidebar-logo">Innomate</h2>
			</div>

			<nav className="sidebar-nav">
				<ul className="nav-list">
					{menuItems.map((item) => (
						<li key={item.path} className="nav-item">
							<NavLink
								to={item.path}
								className={({ isActive }) =>
									`nav-link ${isActive ? 'active' : ''}`
								}
							>
								<span className="nav-icon">{item.icon}</span>
								<span className="nav-label">{item.label}</span>
							</NavLink>
						</li>
					))}
				</ul>
			</nav>

			<div className="sidebar-footer">
				<button className="logout-btn" onClick={handleLogout}>
					<span className="nav-icon">🚪</span>
					<span className="nav-label">Logout</span>
				</button>
			</div>
		</aside>
	);
};

export default Sidebar;
