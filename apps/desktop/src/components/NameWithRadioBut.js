import React from "react";
import styles from "../styles/Settings.module.css"

const NameRadio = ({ name, value, checked, onChange }) => {
  return (
    <label
     className={styles.radio_outer}
    >
   
      <span>{value}</span>
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={onChange}
        style={{ display: "none" }} // hide native radio
      />   <div
        style={{
          width: "16px",
          height: "16px",
          
          borderRadius: "50%",
          border: "2px solid white", 
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor:"pointer"
        }}
      >
        {checked && (
          <div
            style={{
              width: "8px", 
              height: "8px",
              borderRadius: "50%",
              backgroundColor: "white",
            }}
          />
        )}
      </div>
    </label>
  );
};

export default NameRadio;
