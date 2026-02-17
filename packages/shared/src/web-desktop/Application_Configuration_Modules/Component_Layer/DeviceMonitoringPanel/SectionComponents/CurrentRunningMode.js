import React, { useEffect, useState } from "react";
import { View, Text } from "react-native";
import { styles } from "../../../../screens/stylesHome";
import { isScheduleRunningNow } from "../../../Scheduler_Module/Schedule_Operation";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { saveConsole } from "../../../applicationLog/console";

const CurrentRunningMode = (props) => {
  const [currentMode, setCurrentMode] = useState("");

  const getScheduleEndTime = async (serial_no) => {
    try {
      const scheduleConfig = await AsyncStorage.getItem("ScheduleConfig");

      if (!scheduleConfig) return null;

      const parsedConfig = JSON.parse(scheduleConfig);
      const schedules = parsedConfig[serial_no] || [];

      const active = schedules.find((s) => s.enable_disable === 1);
      if (!active) return null;

      const start = new Date(active.selectedtime);
      const end = new Date(start.getTime() + active.heatingduration * 60 * 1000);

      return end.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });
    } catch (err) {
      saveConsole("Error getting schedule end time:", err);
      return null;
    }
  };

  const getCurrentMode = async () => {
    const device = props.associative_devices?.[props.selectedDevice];
    if (!device) return "";

    const scheduleRunning = await isScheduleRunningNow(props.serial_no);
    const endTime = await getScheduleEndTime(props.serial_no);

    if (scheduleRunning && endTime) {
      if (device.energy_config_mode !== 0) {
        return `Schedule Running Ends at ${endTime} and Energy Saving Mode - ${getEnergySavingText(
          device.energy_config_mode
        )} `;
      } else {
        return `Schedule Running Ends at ${endTime}`;
      }
    }

    if (device.auto_onoff_enable) {
      return `Auto ON/OFF Temperature Mode Active (ON at ${device.high_temp_thrs}°C | OFF at ${device.low_temp_thrs}°C)`;
    }

    if (device.energy_config_mode !== 0) {
      return `Energy Saving Mode - ${getEnergySavingText(device.energy_config_mode)}`;
    }

    return "";
  };

  const getEnergySavingText = (mode) => {
    switch (mode) {
      case 1:
        return "achieving 60% energy savings.";
      case 2:
        return "achieving 40% energy savings.";
      case 3:
        return "achieving 20% energy savings.";
      default:
        return "achieving 60% energy savings.";
    }
  };

  useEffect(() => {
    const updateMode = async () => {
      const mode = await getCurrentMode();
      setCurrentMode(mode);
    };

    updateMode();
    const interval = setInterval(updateMode, 30000);

    return () => clearInterval(interval);
  }, [props.selectedDevice, props.associative_devices, props.serial_no]);

  return (
    <View style={styles.infoContainer}>
      <Text
        style={{
          color: "#FFFFFF",
          fontSize: 11,
          fontWeight: "600",
          textAlign: "center",
          paddingHorizontal: "5%",
        }}
      >
        {currentMode}
      </Text>
    </View>
  );
};

export default CurrentRunningMode;
