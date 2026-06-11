import "./AIInsights.css";
import AiEffeciencyScoreMeter from "./svg/AiEffeciencyScoreMeter";
import AiEfficiencyMeter from "./svg/AiEfficiencyMeter";
import AiForecastLine from "./svg/AiForecastLine";
import AiUsageScoreMeter from "./svg/AiUsageScoreMeter";
import HightPowerConsumingIcon from "./svg/HighPowerConsuming";
import { elementProps } from "@packages/shared";

function HighPowerInsights() {
 return (
  <div className="hi-power-ai-card" {...elementProps("HighPowerInsights_Container")}>
   <div className="ai-card-header">
    <div className="ai-card-high-power-header">
     <div>
      <HightPowerConsumingIcon />
     </div>
     <div>
      <div className="ai-card-title">High Power Consuming AC Insights</div>
      <div className="ai-badge-row">
       <div className="ai-badge-green">AI-powered energy insights</div>
      </div>
     </div>
    </div>
    <span className="yellow-coming-soon-badge">Coming Soon</span>
   </div>
   <div className="ai-info-rows">
    <div className="ai-info-row">
     <span className="ai-info-icon ai-location-icon">📍</span>
     <span className="ai-info-label">Location</span>
     <span className="ai-info-value">Building A – Floor 3</span>
    </div>
    <div className="ai-info-row">
     <span className="ai-info-icon ai-device-icon">❄</span>
     <span className="ai-info-label">Device</span>
     <span className="ai-info-value">AC Unit #AC-203</span>
    </div>
    <div className="ai-info-row">
     <span className="ai-info-icon ai-power-icon">⚡</span>
     <span className="ai-info-label">Power Consumption</span>
     <span className="ai-info-value ai-info-alert">Higher than normal</span>
    </div>
   </div>
   <div className="ai-note">
    AI will automatically detect AC units with abnormal energy consumption and provide
    optimisation insights once sufficient data is collected.
   </div>
  </div>
 );
}

function AIForecast() {
 return (
  <div className="ai-card" {...elementProps("AIForecast_Container")}>
   <div className="ai-card-divider">
    <div>
     <AiUsageScoreMeter />
    </div>
    <div>
     <div className="ai-card-header">
      <div className="ai-card-title-container">
       <div className="ai-card-title">AI Usage Forecast</div>
       <span className="ai-coming-soon-badge inline-badge">Coming Soon</span>
      </div>
     </div>
     <div className="ai-forecast-desc">
      Predict upcoming device activity and energy demand using AI-powered analytics and
      historical performance data.
     </div>
    </div>
   </div>

   <div className="forecast-preview">
    <AiForecastLine />
    <span className="forecast-label">Forecast preview</span>
   </div>
  </div>
 );
}

function AIEfficiencyScore() {
 return (
  <div className="ai-card" {...elementProps("AIEfficiencyScore_Container")}>
   <div className="ai-card-divider">
    <div>
     <AiEffeciencyScoreMeter />
    </div>
    <div>
     <div className="ai-card-header">
      <div className="ai-card-title-container">
       <div className="ai-card-title">AI Efficiency Score</div>
       <span className="coming-soon-badge inline-badge">Coming Soon</span>
      </div>
     </div>
     <div className="ai-forecast-desc">
      Measure how efficiently your devices are operating using AI-driven analysis of energy
      usage, runtime behaviour, and performance patterns.
     </div>
     <div className="ai-note">
      Efficiency scoring insights will be available as the AI engine learns from your system
      data.
     </div>
    </div>
   </div>

   <div className="gauge-preview">
    <AiEfficiencyMeter />
    <span className="gauge-label">Score pending</span>
   </div>
  </div>
 );
}

function AIInsights() {
 return (
  <div className="ai-insights" {...elementProps("AIInsights_Container")}>
   <HighPowerInsights />
   <AIForecast />
   <AIEfficiencyScore />
  </div>
 );
}

export default AIInsights;
