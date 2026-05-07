import "./RecentAlerts.css";
import RightArrowIcon from "./svg/RightArrow";
import WarningIcon from "./svg/WarningIcon";
import { elementProps } from "@packages/shared";

const alerts = [
 {
  type: "CRITICAL",
  typeColor: "badge-critical",
  title: "Device Downtime",
  time: "02/09/2025 09:11 AM",
  desc: "Device offline for 4+ hours. No heartbeat received.",
  location: "Los Angeles > Floor 1 > Room 101",
  device: "AC-005",
  deviceColor: "device-red",
  actionable: true,
  alertType: 1,
 },
 {
  type: "WARNING",
  typeColor: "badge-warning",
  title: "Low Voltage",
  time: "12/9/2025 07:11 AM",
  desc: "Low Voltage was detected: 50V (limit: 70V)",
  location: "Los Angeles > Floor 1 > Room 101",
  device: "AC-003",
  deviceColor: "device-yellow",
  actionable: true,
  alertType: 2,
 },
 {
  type: "WARNING",
  typeColor: "badge-warning",
  title: "High Voltage",
  time: "02/09/2025 08:14 AM",
  desc: "Voltage exceeding safe threshold: 248V (limit: 240V)",
  location: "Los Angeles > Floor 1 > Room 101",
  device: "AC-016",
  deviceColor: "device-yellow",
  actionable: true,
  alertType: 2,
 },
 {
  type: "WARNING",
  typeColor: "badge-warning-light",
  title: "High Current",
  time: "02/09/2025 07:44 AM",
  desc: "High Current was detected: 1006Amp",
  location: "Los Angeles > Floor 1 > Room 101",
  device: "AC-012",
  deviceColor: "device-green",
  actionable: false,
  acknowledged: true,
  alertType: 3,
 },
];

function AlertCard({ alert }) {
 return (
  <div
          {...elementProps("RecentAlerts_Container")}
   className={`alert-card ${alert.alertType == 1 ? "alert-critical" : alert.alertType == 2 ? "alert-warning" : "alert-faded"}`}
  >
   <div className="alert-icon-col">
    <span
     className={`alert-icon ${alert.typeColor === "badge-critical" ? "alert-icon-red" : "alert-icon-orange"}`}
    >
     {/* {alert.typeColor === "badge-critical" ? "⚠" : "⚠"} */}
     <WarningIcon
      color={
       alert.alertType == 1
        ? "rgba(217, 45, 32, 1)"
        : alert.alertType == 2
          ? "rgba(245, 158, 11, 1)"
          : "rgba(107, 107, 107, 1)"
      }
     />
    </span>
   </div>
   <div className="alert-body">
    <div className="alert-header">
     <span className={`alert-badge ${alert.typeColor}`}>{alert.type}</span>
     <span className="alert-sub-title">{alert.title}</span>
     <span className="alert-time">{alert.time}</span>
    </div>
    <div className="alert-desc">{alert.desc}</div>
    <div className="alert-location">{alert.location}</div>
    <div className="alert-footer">
     <div className="alert-device-col">
      {/* <span className={`alert-device ${alert.deviceColor}`}>●</span> */}
      <div className={`alert-device ${alert.deviceColor}`} />
      <span className="alert-device-name">{alert.device}</span>
     </div>

     {alert.acknowledged ? (
      <span className="alert-acknowledged">Acknowledged</span>
     ) : (
      <button {...elementProps("RecentAlerts_Button")} className="alert-acknowledge-btn">Acknowledge</button>
     )}
    </div>
   </div>
  </div>
 );
}

function RecentAlerts() {
 return (
  <div className="recent-alerts">
   <div className="alerts-header">
    <div>
     <div className="alerts-title">Recent Alerts</div>
     <div className="alerts-sub">3 active alerts requiring attention</div>
    </div>
    <span className="view-more">
     View More <RightArrowIcon />
    </span>
   </div>
   <div className="alerts-grid">
    {alerts.map((alert, i) => (
     <AlertCard key={i} alert={alert} />
    ))}
   </div>
  </div>
 );
}

export default RecentAlerts;
