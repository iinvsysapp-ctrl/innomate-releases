import React from 'react'
import Current from "../../assets/svg/current_svg.svg"
import Power from "../../assets/svg/power_svg.svg"
import Voltage from "../../assets/svg/voltage_svg.svg"
import styles from "../../styles/PeriodicComponent.module.css"
const Periodic_Value_Component = ({name,value}) => {
const IconFunction = (name) => {
    switch (name) {
      case "Current":
        return Current;
      case "Power":
        return Power;
      case "Voltage":
        return Voltage; 
      default:
        return null;
    }
  };
const ColorFunction = (name) => {
    switch (name) {
      case "Current":
        return "rgba(40, 167, 69, 1)";
      case "Power":
        return "rgba(255, 165, 0, 1)";
      case "Voltage":
        return "rgba(0, 123, 255, 1)"; 
      default:
        return null;
    }
  };

  const Icon = IconFunction(name);
  const Color = ColorFunction(name);
  return (
    <div className={styles.outer}>
      <img src={Icon} style={{height:"25%",margin:"10px"}}/>
<div className={styles.textbox}>
      <h1 className={styles.title}>{name}</h1>
      <h1 className={styles.value} style={{ color: Color }}>{value}</h1>
    </div></div>
  )
}

export default Periodic_Value_Component
