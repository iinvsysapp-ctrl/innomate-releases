import "./AIInsights.css";

function HighPowerInsights() {
  return (
    <div className="ai-card">
      <div className="ai-card-header">
        <div>
          <div className="ai-card-title">High Power Consuming AC Insights</div>
          <div className="ai-badge-row">
            <span className="ai-badge-green">AI-powered energy insights</span>
          </div>
        </div>
        <span className="coming-soon-badge">Coming Soon</span>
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
        AI will automatically detect AC units with abnormal energy consumption and provide optimisation insights once sufficient data is collected.
      </div>
    </div>
  );
}

function AIForecast() {
  return (
    <div className="ai-card">
      <div className="ai-card-header">
        <div>
          <div className="ai-card-title">AI Usage Forecast</div>
          <span className="coming-soon-badge inline-badge">Coming Soon</span>
        </div>
        <div className="forecast-preview">
          <svg width="80" height="36" viewBox="0 0 80 36">
            <polyline
              points="0,30 15,22 30,18 45,12 60,8 75,4"
              fill="none"
              stroke="#7cb342"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="75" cy="4" r="3" fill="#7cb342" />
          </svg>
          <span className="forecast-label">Forecast preview</span>
        </div>
      </div>
      <div className="ai-forecast-desc">
        Predict upcoming device activity and energy demand using AI-powered analytics and historical performance data.
      </div>
    </div>
  );
}

function AIEfficiencyScore() {
  return (
    <div className="ai-card">
      <div className="ai-card-header">
        <div>
          <div className="ai-card-title">AI Efficiency Score</div>
          <span className="coming-soon-badge inline-badge">Coming Soon</span>
        </div>
        <div className="gauge-preview">
          <svg width="70" height="40" viewBox="0 0 70 40">
            <path d="M5,38 A30,30 0 0,1 65,38" fill="none" stroke="#e0e0e0" strokeWidth="8" strokeLinecap="round" />
            <path d="M5,38 A30,30 0 0,1 50,12" fill="none" stroke="#7cb342" strokeWidth="8" strokeLinecap="round" />
            <line x1="35" y1="38" x2="50" y2="15" stroke="#333" strokeWidth="2" strokeLinecap="round" />
            <circle cx="35" cy="38" r="3" fill="#333" />
          </svg>
          <span className="gauge-label">Score pending</span>
        </div>
      </div>
      <div className="ai-forecast-desc">
        Measure how efficiently your devices are operating using AI-driven analysis of energy usage, runtime behaviour, and performance patterns.
      </div>
      <div className="ai-note">
        Efficiency scoring insights will be available as the AI engine learns from your system data.
      </div>
    </div>
  );
}

function AIInsights() {
  return (
    <div className="ai-insights">
      <HighPowerInsights />
      <AIForecast />
      <AIEfficiencyScore />
    </div>
  );
}

export default AIInsights;
