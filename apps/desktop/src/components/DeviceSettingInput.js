import React, { useState } from "react";
import "../styles/DeviceSettingInput.css"; // Import CSS file

const DeviceSettingInput = ({ onClose }) => {
  const [inputValue, setInputValue] = useState("");

  return (
    <div className="popup-overlay">
      <div className="popup-box">
        <h2>Change Text Value</h2>
        <p>Your text value name will be displayed when you edit this text input field</p>
        <input
          type="text"
          placeholder="Text Value Input"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
        />
        <div className="button-group">
          <button className="cancel-btn" onClick={onClose}>Cancel</button>
          <button className="save-btn">Save</button>
        </div>
      </div>
    </div>
  );
};

export default DeviceSettingInput;
