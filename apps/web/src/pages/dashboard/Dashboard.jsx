/**
 * Dashboard Page
 * Analytics dashboard with charts and metrics
 */

import './Dashboard.css';
import { elementProps } from "@packages/shared";

const Dashboard = () => {
	return (
		<div className="dashboard-page" {...elementProps("Dashboard_Container")}>
			<div className="dashboard-header" {...elementProps("Dashboard_Header")}>
				<h2>Dashboard</h2>
				<div className="date-filter">
					<select {...elementProps("Dashboard_DateFilterSelect")}>
						<option>Today</option>
						<option>This Week</option>
						<option>This Month</option>
						<option>This Year</option>
					</select>
				</div>
			</div>

			<div className="dashboard-grid">
				<div className="dashboard-card energy-card">
					<h3>Energy Consumption</h3>
					<div className="chart-placeholder">
						{/* TODO: Add Energy Chart Component */}
						<p>Energy Chart Coming Soon</p>
					</div>
				</div>

				<div className="dashboard-card devices-card">
					<h3>Device Status</h3>
					<div className="device-status-list">
						{/* TODO: Add Device Status List */}
						<p>Device status list coming soon</p>
					</div>
				</div>

				<div className="dashboard-card activity-card">
					<h3>Recent Activity</h3>
					<div className="activity-list">
						{/* TODO: Add Activity List */}
						<p>Recent activity coming soon</p>
					</div>
				</div>

				<div className="dashboard-card schedule-card">
					<h3>Upcoming Schedules</h3>
					<div className="schedule-list">
						{/* TODO: Add Schedule List */}
						<p>Schedule list coming soon</p>
					</div>
				</div>
			</div>
		</div>
	);
};

export default Dashboard;
