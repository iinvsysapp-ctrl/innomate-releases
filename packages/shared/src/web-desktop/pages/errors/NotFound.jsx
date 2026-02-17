/**
 * 404 Not Found Page
 */

import { Link } from 'react-router-dom';
import { ROUTE_PATHS } from '../../routes/routePaths';
import './NotFound.css';

const NotFound = () => {
	return (
		<div className="not-found-page">
			<h1>404</h1>
			<h2>Page Not Found</h2>
			<p>The page you're looking for doesn't exist.</p>
			<Link to={ROUTE_PATHS.HOME} className="back-home-btn">
				Go to Home
			</Link>
		</div>
	);
};

export default NotFound;
