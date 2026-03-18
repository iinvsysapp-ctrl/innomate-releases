/**
 * Home Page
 * Main dashboard home screen
 */

import { useNavigate } from "react-router-dom";
import "./Home.css";
import { ROUTE_PATHS } from "../../routes/routePaths";

const Home = () => {
	const navigate = useNavigate();
	return (
		<div className="home-page">
			<div className="welcome-section">
				<h2>Welcome to Innomate</h2>
				<p>Manage your smart devices from one place</p>
			</div>

			<div className="quick-stats">
				<div className="stat-card">
					<div className="stat-icon">📱</div>
					<div className="stat-info">
						<h3>0</h3>
						<p>Total Devices</p>
					</div>
				</div>
				<div className="stat-card">
					<div className="stat-icon">✅</div>
					<div className="stat-info">
						<h3>0</h3>
						<p>Active Devices</p>
					</div>
				</div>
				<div className="stat-card">
					<div className="stat-icon">⚡</div>
					<div className="stat-info">
						<h3>0 kWh</h3>
						<p>Energy Today</p>
					</div>
				</div>
				<div className="stat-card">
					<div className="stat-icon">⏰</div>
					<div className="stat-info">
						<h3>0</h3>
						<p>Schedules</p>
					</div>
				</div>
			</div>

			<div className="quick-actions">
				<h3>Quick Actions</h3>
				<div className="actions-grid">
					<button className="action-btn" onClick={() => navigate(ROUTE_PATHS.ACTIVE_DURATION)}>
						Active Duration
					</button>
					<button className="action-btn">Create Schedule</button>
					<button className="action-btn" onClick={() => navigate(ROUTE_PATHS.STATISTICS)}>
						View Analytics
					</button>
					<button className="action-btn">Manage Hierarchy</button>
					<button
						onClick={() => {
							navigate("/share-control");
						}}
						className="action-btn"
					>
						Share Control
					</button>
					<button
						onClick={() => {
							navigate(ROUTE_PATHS.ROUTER_LIST);
						}}
						className="action-btn"
					>
						Router
					</button>
				</div>
			</div>

			{/* TODO: Add device overview cards */}
			{/* TODO: Add recent activity section */}
			{/* TODO: Add energy consumption chart */}
		</div>
	);
};

export default Home;
