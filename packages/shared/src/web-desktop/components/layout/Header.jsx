/**
 * Header Component
 * Top header bar for authenticated pages
 */

import { useLocation } from 'react-router-dom';
import './Header.css';

const Header = () => {
	const location = useLocation();

	// Get page title from path
	const getPageTitle = () => {
		const path = location.pathname;
		const titles = {
			'/home': 'Home',
			'/dashboard': 'Dashboard',
			'/devices': 'Devices',
			'/switches': 'Switches',
			'/smart-panel': 'Smart Panel',
			'/statistics': 'Statistics',
			'/analytics': 'Analytics',
			'/schedules': 'Schedules',
			'/hierarchy': 'Hierarchy',
			'/settings': 'Settings',
			'/profile': 'Profile',
			'/help': 'Help & Support',
			'/add-title': 'Add Title',
			'/add-field': 'Add Field',
			'/compartment': 'Compartment',
			'/unlinked-devices': 'Unlinked Devices',
		};
		return titles[path] || 'Innomate';
	};

	return (
		<header className="header">
			<div className="header-left">
				<button className="menu-toggle">☰</button>
				<h1 className="page-title">{getPageTitle()}</h1>
			</div>

			<div className="header-right">
				<div className="header-search">
					<input type="text" placeholder="Search..." />
				</div>

				<button className="header-icon-btn">🔔</button>

				<div className="user-avatar">
					<span>U</span>
				</div>
			</div>
		</header>
	);
};

export default Header;
