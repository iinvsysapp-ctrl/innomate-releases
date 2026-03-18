/**
 * Home Page
 * Main dashboard home screen
 */

import { useNavigate } from "react-router-dom";
import "./Home.css";
import { ROUTE_PATHS } from "../../routes/routePaths";
import Header from "../../components/dashboard/Header/Header";
import UsersSection from "../../components/dashboard/UsersSection/UsersSection";
import DashboardOverview from "../../components/dashboard/DashboardOverview/DashboardOverview";
import RecentAlerts from "../../components/dashboard/RecentAlerts/RecentAlerts";
import EnergyCharts from "../../components/dashboard/EnergyCharts/EnergyCharts";
import DeviceMonitoring from "../../components/dashboard/DeviceMonitoring/DeviceMonitoring";
import AIInsights from "../../components/dashboard/AIInsights/AIInsights";

const Home = () => {
 const navigate = useNavigate();
 return (
  <div className="home-page">
   {/* <Header /> */}
   {/* <div className="main-content"> */}
   <UsersSection />
   <DashboardOverview />
   <RecentAlerts />
   <EnergyCharts />
   <DeviceMonitoring />
   <AIInsights />
   {/* </div> */}
   {/* <div className="welcome-section">
    <h2>Welcome to Innomate</h2>
    <p>Manage your smart devices from one place</p>
   </div> */}

   {/* <div className="quick-stats">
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
   </div> */}

   <div className="quick-actions">
    <h3>Quick Actions</h3>
    <div className="actions-grid">
     <button className="action-btn">Add Device</button>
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
