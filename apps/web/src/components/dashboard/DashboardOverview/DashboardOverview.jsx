import "./DashboardOverview.css";
import { elementProps } from "@packages/shared";
import ActiveDevice from "./svg/ActiveDevice";
import ConnectivityIcon from "./svg/ConnectivityIcon";
import EnergyCost from "./svg/EnergyCost";
import EnergyIcon from "./svg/EnergyIcon";
import InActiveDevice from "./svg/InActiveDevice";
import RefreshIcon from "./svg/RefreshIcon";
import TotalDevice from "./svg/TotalDevice";
import TotalRunningHours from "./svg/TotalRunningHours";
import { FiArrowUp, FiArrowDown } from "react-icons/fi";
import EnergyCostConfig from "../EnergyCostConfig/EnergyCostConfig";
import { useState } from "react";

function StatCard({
 iconSvg,
 iconBgClass,
 label,
 value,
 valueSuffix,
 sub,
 trend,
 trendColor,
 trendIcon,
 subIcon = null,
 onSubIconClick = null, // ← add this
}) {
 return (
  <div className="stat-card" {...elementProps("StatCard_Container")}>
   <div className="stat-left">
    <div className="stat-top">
     <div className={`stat-icon-box ${iconBgClass}`}>{iconSvg}</div>
     <div className="stat-content">
      <div className="stat-top-row">
       <span className="stat-label">{label}</span>
       <span className="stat-value">
        {value}
        {valueSuffix && <span className="stat-value-suffix">{valueSuffix}</span>}
       </span>
      </div>
     </div>
    </div>

    <div>
     {subIcon != null && (
      <div onClick={onSubIconClick} className="stat-sub-icon">
       {subIcon}
      </div>
     )}
    </div>
   </div>

   {(trend || sub) && (
    <div className="stat-right">
     {trend && (
      <span className={`stat-trend ${trendColor}`}>
       {trendIcon} {trend}
      </span>
     )}
     <span className="stat-sub">{sub}</span>
    </div>
   )}
  </div>
 );
}

function DashboardOverview() {
 const [showCostConfig, setShowCostConfig] = useState(false);
 return (
  <div className="dashboard-overview" {...elementProps("DashboardOverview_Container")}>
   <div className="overview-header">
    <span className="overview-title">Dashboard Overview</span>
    <button className="refresh-btn" {...elementProps("DashboardOverview_RefreshButton")}>
     <RefreshIcon />
     Refresh
    </button>
   </div>

   {/* ✅ Single grid with all 6 cards */}
   <div className="stats-grid">
    <StatCard
     iconBgClass="icon-bg-orange"
     iconSvg={<TotalDevice />}
     label="Total Devices"
     value="250"
     sub="Across all locations"
    />
    <StatCard
     iconBgClass="icon-bg-green"
     iconSvg={<ActiveDevice />}
     label="Powered ON Appliances"
     value="210"
     sub="Currently running"
     trend="84%"
     trendColor="trend-green"
    />
    <StatCard
     iconBgClass="icon-bg-red"
     iconSvg={<InActiveDevice />}
     label="Powered OFF Appliances"
     value="40"
     sub="Not currently running"
     trend="16%"
     trendColor="trend-red"
    />
    <StatCard
     iconBgClass="icon-bg-blue"
     iconSvg={<ConnectivityIcon />}
     label="Connectivity"
     value="220"
     valueSuffix=" Devices"
     sub="Connected devices"
     trend="88%"
     trendColor="trend-green"
    />
    <StatCard
     iconBgClass="icon-bg-purple"
     iconSvg={<TotalRunningHours />}
     label="Total Running hours"
     value="5d 2hr 2m"
     sub="Increased from last month"
     trend="8.4%"
     trendColor="trend-green"
     trendIcon={<FiArrowUp size={15} />}
    />
    <StatCard
     iconBgClass="icon-bg-green2"
     iconSvg={<EnergyCost />}
     label="Energy Cost"
     value="₹8,340"
     sub="From last month spend"
     trend="5.2%"
     trendColor="trend-green"
     trendIcon={<FiArrowUp size={15} />}
     subIcon={<EnergyIcon />}
     onSubIconClick={() => setShowCostConfig(true)}
    />
   </div>
   <EnergyCostConfig isOpen={showCostConfig} onClose={() => setShowCostConfig(false)} />
  </div>
 );
}

export default DashboardOverview;
