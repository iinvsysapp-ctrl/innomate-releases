import RightArrowIcon from "../RecentAlerts/svg/RightArrow";
import "./DeviceMonitoring.css";
import { elementProps } from "@packages/shared";
import AlaramIcon from "./svg/Alaram";
import HighIIcon from "./svg/HighIIcon";
import HightVIcon from "./svg/HighVIcon";
import LowVIcon from "./svg/LowVIcon";
import OverTimeIcon from "./svg/OverTimeicon";
import PowerButtonIcon from "./svg/PowerButton";

const devices = [
 {
  id: "AC-009",
  name: "Server Unit",
  location: "Apartment 3 > Floor 5 > Home 1",
  status: "ON",
  alert: "Over Time",
  alertType: "overtime",
  runtime: "108hr 12s",
  warning: "Waste+",
 },
 {
  id: "AC-010",
  name: "Server Unit",
  location: "Apartment 3 > Floor 5 > Home 1",
  status: "ON",
  alert: "High I",
  alertType: "high-i",
  runtime: "71hr 51m 5s",
 },
 {
  id: "AC-003",
  name: "Office Unit",
  location: "Apartment 1 > Floor 8 > Home 5",
  status: "ON",
  alert: "High V",
  alertType: "high-v",
  runtime: "123hr 23m 15s",
 },
 {
  id: "AC-007",
  name: "Office Unit",
  location: "Apartment 2 > Floor 8 > Home 7",
  status: "ON",
  alert: "Low V",
  alertType: "low-v",
  runtime: "63hr 22m 2s",
 },
];

const summaryStats = [
 { label: "Devices ON", value: "4 / 4", highlight: false },
 { label: "High Voltage", value: "1", highlight: true, color: "stat-orange" },
 { label: "Low Voltage", value: "1", highlight: true, color: "stat-yellow" },
 { label: "High Current", value: "1", highlight: true, color: "stat-purple" },
 { label: "Most Running Devices", value: "1", highlight: false },
];

function DeviceMonitoring() {
 return (
  <div className="device-monitoring" {...elementProps("DeviceMonitoring_Container")}>
   <div className="dm-header">
    <div>
     <div className="dm-title">Device Monitoring & Power Analysis</div>
     <div className="dm-sub">Real-time status and power surge alerts</div>
    </div>
    <span className="view-more">
     View More <RightArrowIcon />
    </span>
   </div>

   <div className="dm-table">
    <div className="dm-table-head">
     <span className="th">DEVICE</span>
     <span className="th">LOCATION</span>
     <span className="th">STATUS</span>
     <span className="th">ALERT</span>
     <span className="th">LAST RUNTIME</span>
    </div>
    {devices.map((d, i) => (
     <div className="dm-row" key={i}>
      <div className="dm-device-col">
       <span className="dm-power-icon">
        <PowerButtonIcon />
       </span>
       <div>
        <div className="dm-device-id">{d.id}</div>
        <div className="dm-device-name">{d.name}</div>
       </div>
      </div>
      <div className="dm-location">{d.location}</div>
      <div>
       <span className="dm-status-on">ON</span>
      </div>
      <div>
       <span className={`dm-alert dm-alert-${d.alertType}`}>
        <div className={`dm-alert-icon-bg-${d.alertType}`}>
         {d.alertType === "overtime" ? (
          <OverTimeIcon />
         ) : d.alertType === "high-v" ? (
          <HightVIcon />
         ) : d.alertType == "low-v" ? (
          <LowVIcon />
         ) : (
          <HighIIcon />
         )}
        </div>

        {d.alert}
       </span>
       {/* {d.warning && <div className="dm-warning-tag">↑ {d.warning}</div>} */}
      </div>
      <div className="dm-runtime">
       <AlaramIcon /> {d.runtime}
      </div>
     </div>
    ))}
   </div>

   <div className="dm-summary">
    {summaryStats.map((s, i) => (
     <div className="dm-summary-item" key={i}>
      <div className={`dm-summary-val ${s.color || ""}`}>{s.value}</div>
      <div className="dm-summary-label">{s.label}</div>
     </div>
    ))}
   </div>
  </div>
 );
}

export default DeviceMonitoring;
