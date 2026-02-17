import React, { useEffect, useState } from "react";
import { View, Text } from "react-native";
import { styles } from "../../../../screens/stylesHome";
import Dashboard from "../ReusableComponents/Dashboard";
import { Data } from "../../../../Application_Configuration_Modules/Utility_Layer/Configuration/HomePageConfig";
import {
  periodic_data_update1,
  reset_periodic_electrical_data1,
} from "../../../Utility_Layer/home_helper";
import EventEmitter from "react-native-eventemitter";
import { useSelector } from "react-redux";
import { store } from "../../../../Redux_Architecture/store";
import { saveConsole } from "../../../applicationLog/console";

const MetricsDisplay = (props) => {
  const peri_data = useSelector((state) => state.Periodic_Handling_Data.periodic_data);

  const periodic_data_reset = async (serial_no) => {
    let newData = store.getState().Periodic_Handling_Data.periodic_data;
    reset_periodic_electrical_data1(serial_no, props.getLatestState, newData);
  };

  const periodic_data_update = async (data) => {
    saveConsole("inside periodic data ");
    await periodic_data_update1(data, props.getLatestState);
  };

  useEffect(() => {
    EventEmitter.on("periodic_data_update", periodic_data_update);
    EventEmitter.on("periodic_data_reset", periodic_data_reset);

    return () => {
      EventEmitter.off("periodic_data_update", periodic_data_update);
      EventEmitter.off("periodic_data_reset", periodic_data_reset);
    };
  }, []);

  return (
    <View style={styles.infoContainer}>
      {Data.map((values, index) => (
        <Dashboard
          key={index}
          elementNameText={values.elementNameText}
          elementNameView={values.elementNameView}
          variable={values.variable}
          label={values.label}
          unit={values.unit}
          symbol1={values.symbol1}
          symbol2={values.symbol2}
          real_value={peri_data[props.serial_no]}
          //  associative_devices={props.associative_devices}
          //  selectedDevice={props.selectedDevice}
        />
      ))}
    </View>
  );
};

export default MetricsDisplay;
