import React, { useState } from 'react'
import "../styles/SmartPanelDeviceScreen.css";
const Schedule_SettigsTab = ({activeTab,setActiveTab}) => {
      

  return (
    <div className='tab-cont'>
      <button
        className={`tab ${activeTab === "tab1" ? "active" : ""}`}
        onClick={() => setActiveTab("tab1")}
      >
     Schedules
      </button>
      <button
        className={`tab ${activeTab === "tab2" ? "active" : ""}`}
        onClick={() => setActiveTab("tab2")}
      >
        Device Settings
      </button>
    </div>
  )
}

export default Schedule_SettigsTab
