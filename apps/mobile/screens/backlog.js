Home.js;

//  const [energySaved, setEnergySaved] = useState(0);
// const [energyWasted, setEnergyWasted] = useState(0);

// useEffect(() => {
//   selectedDevice > 0 && associative_devices[selectedDevice] ? energy() : null;
//   async function energy() {
//     var temp = await energy_saved_wasted_calculation(
//       associative_devices[selectedDevice]?.device_Id
//     );
//     setEnergySaved(temp.saved_today);
//     setEnergyWasted(temp.wasted_today);
//   }
//   saveConsole("Home.js LoginState ==>", loginState);
//   saveConsole("Home.js associative_devices ==> ", associative_devices);
//   setLoginState(loginState);
// }, []);

// setEnergySaved(temp.saved_today);

// setEnergyWasted(temp.wasted_today);

// useEffect(() => {
//   selectedDevice > 0 && associative_devices[selectedDevice] ? energy() : null;
//   async function energy() {
//     var temp = await energy_saved_wasted_calculation(
//       associative_devices[selectedDevice]?.device_Id
//     );
//     setEnergySaved(temp.saved_today);
//     setEnergyWasted(temp.wasted_today);
//   }
//   saveConsole("Home.js LoginState ==>", loginState);
//   saveConsole("Home.js associative_devices ==> ", associative_devices);
//   setLoginState(loginState);
// }, []);

// const swf_version_compare = (value, consoleData) => {

//   let swf_version_compare_value = 0;
//   swf_version_compare_value =
//     parseFloat(value) * Math.pow(10, value.split(".")[1].length);

//   return swf_version_compare_value;
// };

const Temperature_sensor_Connect_status = async (data) => {
  saveConsole("temperature sensor connected status message data ====>", data);
  let All_Devices = await getAllDeviceList();
  saveConsole("getting data from the all pojo data ======>", All_Devices);
  if ("temp_connect_status" in data) {
    await temp_connect_status({
      serial_no: data.serial_no,
      temp_connect_status: data.temp_connect_status,
    });
    if (All_Devices && All_Devices?.length) {
      let index = All_Devices.findIndex((device) => device.serial_no == data.serial_no);
      saveConsole("Temperature sensor data before update", data.temp_connect_status, data);
      All_Devices[index].temp_connect_status = data.temp_connect_status;
      var localData = { temp_connect_status: data.temp_connect_status };
      if (data.temp_connect_status) {
        localData.temp = "";
        All_Devices[index].temp = "";
      }
      setAllDevices(All_Devices);
      await deviceStateUpdate(All_Devices, localData, All_Devices[index]?.serial_no);
    }
  } else {
    saveConsole("Current device data not coming on current device status", data);
  }
};

const onload = (loadTime) => {
  setTimeout(() => {
    if (loading) {
      //  <Toast message="Device Added Successfully" type="error" />
      // toastShowWithGravityAndOffset("Couldn't Connect To Device",ToastAndroid.SHORT,ToastAndroid.BOTTOM,0,250)
    }
    setLoading(false);
  }, loadTime);
};

const wattCalculation = (value) => {
  // saveConsole("Function Name wattCalculation", value);
  var value1;
  if (value >= 1000) {
    value1 = value / 1000;
    if (value1 >= 1000) {
      value1 = value1 / 1000;
      return value1.toFixed(1) + "" + "M";
    } else {
      return value1.toFixed(1) + "" + "K";
    }
  } else {
    return value;
  }
};

// update_AddRouter_messages(All_Devices[ind]?.serial_no, All_Devices);
// let frame = await serverProvisioning()

// sendMessage(frame, All_Devices[ind]?.serial_no)
//   .then((res) => {
//     saveConsole(":1 serverProvisioning set message sent => ", res, frame);
//   })
//   .catch((err) => {
//     saveConsole(":2 serverProvisioning set message send Failed", err);
//   });

//  const goBack = () => {
//   let index = navigation.canGoBack();
//   if (!index) {
//    if (showOptions) {
//     setOptions(false);
//    } else {
//     setCloseApp(true);
//    }
//   } else {
//    navigation.goBack();
//   }
//   return true;
//  };

//
// data.isInternetReachable &&
//   associative_devices?.length &&
//   (StaticData_SyncTrigger(), SessionData_SyncTrigger());

//Hello Whatsapp by Muthu Selvam

//moving to home_helper.js

//  const OTA_handler = async (index) => {
//   let All_Devices;
//   setAllDevices((nextState) => {
//    All_Devices = [...nextState];
//    return nextState;
//   });
//   saveConsole(
//    LOG_TYPE[0],
//    CONSOLE_MODE[6],
//    MODULE_NUMBER[3] + "166",
//    ` OTA_handler function called ${(firmwareAutoDownload, firmwareAutoUpload)}`
//   );
//   var versionCheckData = {
//    product_type: PRODUCT_TYPE,
//    build_number: associative_devices[index]?.build_number,
//   };
//   saveConsole(
//    LOG_TYPE[0],
//    CONSOLE_MODE[6],
//    MODULE_NUMBER[3] + "167",
//    ` deviceVersionCheck API data ==> ${versionCheckData}`
//   );
//   deviceVersionCheck(versionCheckData)
//    .then(async (response) => {
//     saveConsole(
//      LOG_TYPE[0],
//      CONSOLE_MODE[6],
//      MODULE_NUMBER[3] + "168",
//      ` OTA_handler deviceVersionCheck resp ==> ${response}`
//     );
//     if (response?.software_upt_version == "updates available" && response?.vers_sts == 1) {
//      saveConsole(
//       LOG_TYPE[0],
//       CONSOLE_MODE[6],
//       MODULE_NUMBER[3] + "169",
//       ` OTA_handler deviceVersionCheck All_Devices.length ==> ${response}`
//      );
//      for (let i = 0; i < All_Devices?.length; i++) {
//       if (All_Devices[i]?.update_Status != "Inprogress") {
//        saveConsole(
//         LOG_TYPE[0],
//         CONSOLE_MODE[6],
//         MODULE_NUMBER[3] + "170",
//         `  OTA_handler deviceVersionCheck serial_no ${(All_Devices[i]?.serial_no, i)}`
//        );
//        setAllDevices((nextState) => {
//         All_Devices = [...nextState];
//         return nextState;
//        });
//        await deviceStateUpdate(
//         All_Devices,
//         {
//          device_OTA_State: 0,
//          update_Status: "NotUpdated",
//         },
//         All_Devices[i]?.serial_no
//        );
//       }
//      }
//      saveConsole(
//       LOG_TYPE[0],
//       CONSOLE_MODE[6],
//       MODULE_NUMBER[3] + "171",
//       ` OTA_handler latestbinVersion server resp ==>  ${response?.currentBinVers?.build_number}`
//      );
//      await setAsyncStorage(
//       ["LatestBuildNumber"],
//       [response?.currentBinVers?.build_number],
//       "OTA_handler" + js
//      );
//      retrieve_binData(response?.currentBinVers?.build_number)
//       .then((binData) => {
//        saveConsole(
//         LOG_TYPE[0],
//         CONSOLE_MODE[6],
//         MODULE_NUMBER[3] + "172",
//         ` OTA_handler deviceVersionCheck retrieve_binData Firmware already downloaded ==>   ${
//          (response?.currentBinVers?.build_number, binData?.length)
//         }`
//        );
//       })
//       .catch((err) => {
//        saveConsole(
//         LOG_TYPE[2],
//         CONSOLE_MODE[6],
//         MODULE_NUMBER[3] + "173",
//         ` OTA_handler deviceVersionCheck retrieve_binData Firmware not available ==>  ${err}`
//        );
//        if (firmwareAutoDownload) {
//         setOtaStateFunc(1, index, "NotUpdated");
//         downloadFirmwareAPI(response?.currentBinVers?.build_number, index);
//        } else {
//         saveConsole(
//          LOG_TYPE[2],
//          CONSOLE_MODE[6],
//          MODULE_NUMBER[3] + "174",
//          ` OTA_handler deviceVersionCheck retrieve_binData firmwareAutoDownload ==>  ${firmwareAutoDownload}`
//         );
//        }
//       });
//     } else {
//      saveConsole(
//       LOG_TYPE[2],
//       CONSOLE_MODE[6],
//       MODULE_NUMBER[3] + "175",
//       ` OTA_handler deviceVersionCheck negative response ==>  ${response}`
//      );
//     }
//    })
//    .catch((error) => {
//     saveConsole(
//      LOG_TYPE[2],
//      CONSOLE_MODE[6],
//      MODULE_NUMBER[3] + "176",
//      ` OTA_handler error in deviceVersionCheck API  ${error}`
//     );
//    });
//   if (firmwareAutoUpload) {
//    var LatestBuildNumber = await getAsyncStorage("LatestBuildNumber");
//    saveConsole(
//     LOG_TYPE[0],
//     CONSOLE_MODE[6],
//     MODULE_NUMBER[3] + "177",
//     ` OTA_handler auto update LatestBuildNumber ==>   ${LatestBuildNumber}`
//    );

//    retrieve_binData(LatestBuildNumber)
//     .then((binData) => {
//      saveConsole(
//       LOG_TYPE[0],
//       CONSOLE_MODE[6],
//       MODULE_NUMBER[3] + "178",
//       ` OTA_handler retrieve_binData Bin already downloaded initiating auto update ==>   ${
//        (LatestBuildNumber, binData?.length)
//       }`
//      );
//      checkOTA_Update_Status(index);
//     })
//     .catch((err) => {
//      saveConsole(
//       LOG_TYPE[2],
//       CONSOLE_MODE[6],
//       MODULE_NUMBER[3] + "179",
//       ` OTA_handler retrieve_binData Err retrieve binData ==>   ${err}`
//      );
//     });
//   } else {
//    saveConsole(
//     LOG_TYPE[2],
//     CONSOLE_MODE[6],
//     MODULE_NUMBER[3] + "180",
//     ` OTA_handler else firmwareAutoUpload ==>   ${firmwareAutoUpload}`
//    );
//   }
//  };

//  const testcaseNum = (e) => {

//   setTestCase(tcnum);

//   setViewTcAlert(false);
//  };

//  const Item = ({
//   temp,
//   onOffStatus,
//   connection,
//   localConnection,
//   serverConnection,
//   index,
//   scrollX,
//   height,
//   current,
//   voltage,
//   power,
//   loading,
//   auth_status,
//  }) => {
//   const inputRange = [(index - 1) * width, index * width, (index + 1) * width];
//   const inputRangeOpacity = [(index - 0.3) * width, index * width, (index + 0.3) * width];
//   const scale = scrollX.interpolate({
//    inputRange,
//    outputRange: [0, 1, 0],
//   });
//   const translateXHeading = scrollX.interpolate({
//    inputRange,
//    outputRange: [width * 0.1, 0, -width * 0.1],
//   });
//   const translateXDescription = scrollX.interpolate({
//    inputRange,
//    outputRange: [width * 0.7, 0, -width * 0.7],
//   });
//   const opacity = scrollX.interpolate({
//    inputRange: inputRangeOpacity,
//    outputRange: [0, 1, 0],
//   });
//   return (
//    <View key={index} style={styles.itemStyle}>
//     <Animated.View
//      style={[
//       styles.imageStyle,
//       // {
//       //  transform: [{ scale }],
//       // },
//       // {},
//      ]}
//      // contentContainerStyle={{ flex: 1 }}
//      //  elemID={elementProps(`PairedGeyserImg_overallview_${index}`)}
//     >
//      <SvgComponent
//       geezer_name={associative_devices[selectedDevice]?.name}
//       current={current}
//       voltage={voltage}
//       power={power}
//       showText={true}
//       temp={temp}
//       OnOff={onOffStatus}
//       localConnection={localConnection}
//       serverConnection={serverConnection}
//       connection={connection}
//       height={height}
//       loading={loading}
//       auth_status={auth_status}
//       temp_connect_status={associative_devices[selectedDevice]?.temp_connect_status}
//       serial_no={associative_devices[selectedDevice]?.serial_no}
//       elementProps={elementProps}
//       index={index}
//      />
//     </Animated.View>
//    </View>
//   );
//  };

// const Energy_Saving_Update_Func = async (data) => {
//     Energy_Saving_Update_Func1(data, getLatestState, deviceStateUpdate);
// let All_Devices;
// setAllDevices((nextState) => {
//  All_Devices = [...nextState];
//  return nextState;
// });
// await deviceStateUpdate(
//  All_Devices,
//  {
//   energy_config_mode: data.energy_config_mode,
//  },
//  data?.serial_no
// );

//    };

// saveConsole(
//  LOG_TYPE[0],
//  CONSOLE_MODE[6],
//  MODULE_NUMBER[13] + "31",
//  `Data: Remove Device Func ${JSON.stringify(data)} ${JSON.stringify(data1)}`
// );
// setRemoveDevice(false);
// let SELECTED_device = selectedDevice;
// setSelectedDevice((nextState) => {
//  SELECTED_device = nextState;
//  return nextState;
// });
// var alldevice = await getAllDeviceList();
// if (
//  alldevice[SELECTED_device].connection &&
//  alldevice[SELECTED_device].app_id > 0 &&
//  alldevice[SELECTED_device].token_key > 0 &&
//  data.device_redirected == false
// ) {
//  var { frame, trancact, data0 } = await app_id_encode(
//   2,
//   loginState.userToken == "" ? 0 : 1,
//   0,
//   alldevice[SELECTED_device].app_id,
//   alldevice[SELECTED_device].token_key,
//   alldevice[SELECTED_device].device_internet
//  );
//  saveConsole(
//   LOG_TYPE[0],
//   CONSOLE_MODE[6],
//   MODULE_NUMBER[13] + "32",
//   `Data: Remove Device Removing appid ${JSON.stringify(data0)}`
//  );
//  sendMessage(
//   frame,
//   alldevice[SELECTED_device].serial_no,
//   undefined,
//   undefined,
//   undefined,
//   13,
//   trancact,
//   data
//  );
//  remove_device_callback(5000, alldevice[SELECTED_device].serial_no);

//  deviceLoadingControl(
//   alldevice[SELECTED_device].serial_no,
//   true,
//   undefined,
//   "remove_device_func"
//  );
// } else {
//  saveConsole(
//   LOG_TYPE[0],
//   CONSOLE_MODE[6],
//   MODULE_NUMBER[13] + "40",
//   "Before calling events===>"
//  );
//  const promise_Check = new Promise(async (resolve, reject) => {
//   let value = remove_device_MultiCall;
//   if (value) {
//    remove_device_MultiCall = false;
//    await Timer_Starting();
//    resolve(true);
//   } else {
//    resolve(false);
//   }
//  });
//  promise_Check
//   .then((isCheck) => {
//    if (isCheck) {
//     remove_device_Else_Func(alldevice, data, data1);
//    } else {
//     saveConsole(
//      LOG_TYPE[0],
//      CONSOLE_MODE[6],
//      MODULE_NUMBER[13] + "42",
//      "Invalid case no need to call another time"
//     );
//    }
//   })
//   .catch((err) => {
//    saveConsole(
//     LOG_TYPE[0],
//     CONSOLE_MODE[6],
//     MODULE_NUMBER[13] + "43",
//     "err in calling events===>" + err
//    );
//   });
// }
// }, []);

//  /**
//   * @function Timer_Starting
//   * @description Initiates a timer that enables multiple device removal calls after a brief delay.
//   * This function sets a flag to allow subsequent removal requests after 300 milliseconds.
//   * @copyright Last modified 22/10/2024 prasanthi
//   * @returns {Promise<void>} A promise that resolves when the timer has been set.
//   */

//  const Timer_Starting = async () => {
//   setTimeout(() => {
//    remove_device_MultiCall = true;
//   }, 300);
//  };

//  /**
//   * @function remove_device_Else_Func
//   * @description Handles the removal of a device when certain conditions are met.
//   * This function checks if the device removal request is authorized based on the provided data
//   * and invokes the success handler if valid.
//   * @copyright Last modified 22/10/2024 prasanthi
//   * @param {Array} alldevice - An array of all devices currently registered.
//   * @param {Object} data - The data related to the device removal request.
//   * @param {Object} data1 - The response data from the device indicating the result of the removal attempt.
//   * @returns {Promise<void>} A promise that resolves when the device removal process is complete.
//   */

//  const remove_device_Else_Func = useCallback(async (alldevice, data, data1) => {
//   saveConsole(
//    LOG_TYPE[0],
//    CONSOLE_MODE[6],
//    MODULE_NUMBER[13] + "41",
//    "How many times calling===>"
//   );
//   saveConsole(
//    LOG_TYPE[0],
//    CONSOLE_MODE[6],
//    MODULE_NUMBER[13] + "33",
//    `Data: Device removed by device response ${JSON.stringify(data1)} ${JSON.stringify(
//     alldevice
//    )}}`
//   );
//   if (data1) {
//    var ind = alldevice.findIndex((index) => index.serial_no == data1.serial_no);
//    if (ind != -1) {
//     if (data1.serial_no == alldevice[ind].serial_no && alldevice[ind].app_id == data1.app_id) {
//      remove_device_success(data, alldevice);
//     } else {
//      saveConsole(
//       LOG_TYPE[0],
//       CONSOLE_MODE[6],
//       MODULE_NUMBER[13] + "34",
//       `Data: Un_authorizated attempt to remove devices step 1`
//      );
//     }
//    } else {
//     saveConsole(
//      LOG_TYPE[0],
//      CONSOLE_MODE[6],
//      MODULE_NUMBER[13] + "35",
//      `Data: Un_authorizated attempt to remove devices step 2 ${ind}`
//     );
//    }
//   } else {
//    saveConsole(
//     LOG_TYPE[0],
//     CONSOLE_MODE[6],
//     MODULE_NUMBER[13] + "36",
//     `Data: App removed device else part ${JSON.stringify(data)}}`
//    );
//    remove_device_success(data, alldevice);
//   }
//  }, []);

//  /**
//   * @function addNewDevice
//   * @description Navigates the user to the "AddNewDevice" screen.
//   * This function is typically called when the user opts to add a new device
//   * through the application's user interface.
//   * @copyright Last modified 22/10/2024 prasanthi
//   * @returns {void} This function does not return a value.
//   */

//  const addNewDevice = () => {
//   navigation.push("AddNewDevice");
//  };

//  /**
//   * @function redirectOptions
//   * @description Handles navigation and actions based on the provided URL parameter.
//   * This function manages various user actions such as logging out, removing a device,
//   * uploading logs, displaying alerts, and navigating to different screens.
//   * @param {string} url - The action identifier that determines what action to take.
//   * Possible values include "Logout", "RemoveDevice", "Log", "Testcase", "virtualDevices",
//   * and "report".
//   * @returns {Promise<void>} This function returns a promise that resolves to void.
//   * It does not return any specific value, but may invoke other functions and update
//   * application state.
//   * @copyright Last modified 22/10/2024 prasanthi
//   *
//   */

//  const redirectOptions = async (url) => {
//   setOptions(false);
//   if (url == "Logout") {
//    api_buffer_call();
//    var offline_api_lengthCheck = await offline_api_length();
//    saveConsole(
//     LOG_TYPE[0],
//     CONSOLE_MODE[6],
//     MODULE_NUMBER[7] + "50",
//     `Date buffer.length : ${JSON.stringify(offline_api_lengthCheck)}`
//    );
//    if (offline_api_lengthCheck == 0) {
//     setVisible(true);
//    } else if (loginState.userToken == "") {
//     setVisible(true);
//    } else {
//     Alert.alert(Globalstrings.LogoutAlert, Globalstrings.SomeDataAreNotSyncedWithServer, [
//      {
//       text: Globalstrings.cancel,
//       onPress: async () => {},
//       style: "cancel",
//      },
//      {
//       text: Globalstrings.logout,
//       onPress: async () => {
//        logout();
//       },
//      },
//     ]);
//    }
//   } else if (url == "RemoveDevice") {
//    setRemoveDevice(true);
//   } else if (url == "Log") {
//    uploadFilesApi();
//   } else if (url == "Testcase") {
//    setViewTcAlert(true);
//   } else if (url == "virtualDevices") {
//    var data = {
//     id: _id,
//     serial_no: "SWH0123456789013",
//     name: "Test Device",
//     device_internet: true,
//    };
//    setDevice(data);
//   } else if (url == "report") {
//    navigation.navigate("reportScreen");
//   } else {
//    navigation.push(url, selectedDevice);
//   }
//  };

//  const onload = (loadTime) => {
//   setTimeout(() => {
//    if (loading) {
//    }
//    setLoading(false);
//   }, loadTime);
//  };

//  /**
//   *
//   * @param {string} serial_no serial number of the device
//   * @param {boolean} status status of the loader of the particular device true and false
//   * indiacate turn on and turn off respectivily
//   * @param {number} timeout when timeout is given it will turn off the loading after given milliseconf
//   */
//  const deviceLoadingControl = async (serial_no, status, timeout, checkfunctionname) => {
//   saveConsole("checkfunctionname", checkfunctionname, timeout);
//   try {
//    let All_Devices = null;
//    setAllDevices((nextState) => {
//     All_Devices = [...nextState];
//     return nextState;
//    });
//    saveConsole(infoLog, js, "ALLDevice inside device Loading control", All_Devices);
//    saveConsole(
//     infoLog,
//     js,
//     "params of deviceLoading control ",
//     serial_no + " " + status + " " + timeout
//    );
//    if (All_Devices && All_Devices?.length) {

//     let index = All_Devices.findIndex((device) => device.serial_no == serial_no);

//     All_Devices[index].loading = status;

//     setAllDevices(All_Devices);
//     if (status && timeout) {
//      var LoaderSettimeout = setTimeout(() => {
//       deviceLoadingControl(serial_no, false, undefined, "settimeout");
//      }, timeout);
//      saveConsole("LoaderSettimeout", LoaderSettimeout);
//      LoaderSettimeoutObject[serial_no]
//       ? (LoaderSettimeoutObject[serial_no] = LoaderSettimeout)
//       : (LoaderSettimeoutObject[serial_no] = LoaderSettimeout);
//     }
//    }
//   } catch (error) {}
//  };

//  /**
//   *
//   * @param {string} serial_no serial number of the device
//   * @param {boolean} replace if set it will replace based on status else it will increment or decrement based on status
//   * @param {number} status if replace is set the given number will replace else if status value will incement else valuw will decement
//   * @param {number} timeout when timeout is given it will turn off the loading after given milliseconf
//   **/
//  const authStatusControl = (serial_no, replace, status, timeout) => {
//   try {
//    let All_Devices = null;
//    setAllDevices((nextState) => {
//     All_Devices = [...nextState];
//     return nextState;
//    });
//    saveConsole(infoLog, js, "ALLDevice inside device authStatusControl", All_Devices);
//    saveConsole(
//     infoLog,
//     js,
//     "params of authStatusControl ",
//     serial_no + " " + status + " " + timeout
//    );
//    if (All_Devices && All_Devices?.length) {

//     let index = All_Devices.findIndex((device) => device.device_Id == serial_no);

//     if (replace) {
//      All_Devices[index].auth_status = status;
//     } else {
//      if (status) All_Devices[index].auth_status++;
//      else All_Devices[index].auth_status--;
//     }
//     setAllDevices(All_Devices);

//     if (status && timeout) {
//      setTimeout(() => {}, timeout);
//     }
//    }
//   } catch (error) {}
//  };

//  const pageRedirection = async (page) => {
//   setPressed(true);
//   navigateTo(page);
//   setTimeout(() => {
//    setPressed(false);
//   }, 1000);
//  };

// saveConsole(
//  otaLog + ":1 binVersionUpdateAfterOTAUpdate ==>",
//  { cur_firm_vrs, build_number, index, srv_typ, srv_vrs, cert_vrs },
//  All_Devices,
//  userDetails
// );
// saveConsole(
//  LOG_TYPE[0],
//  CONSOLE_MODE[6],
//  MODULE_NUMBER[3] + "181",
//  ` binVersionUpdateAfterOTAUpdate ==>  ${
//   ({ cur_firm_vrs, build_number, index, srv_typ, srv_vrs, cert_vrs },
//   All_Devices,
//   userDetails)
//  }`
// );

// saveConsole(
//  LOG_TYPE[0],
//  CONSOLE_MODE[6],
//  MODULE_NUMBER[3] + "182",
//  ` binVersionUpdateAfterOTAUpdate  ${
//   (cur_firm_vrs, All_Devices[index]?.cur_firm_vrs, All_Devices)
//  }`
// );
// try {
//  await deviceStateUpdate(
//   All_Devices,
//   {
//    cur_firm_vrs: cur_firm_vrs,
//    build_number: build_number,
//    update_Status:
//     All_Devices[index]?.build_number < build_number
//      ? "Updated"
//      : All_Devices[index].update_Status,
//    srv_vrs: srv_vrs,
//    cert_vrs: cert_vrs,
//    srv_typ: srv_typ,
//   },
//   All_Devices[index]?.serial_no
//  );
//  if (All_Devices[index]?.build_number < build_number) {
//   saveConsole(
//    LOG_TYPE[0],
//    CONSOLE_MODE[6],
//    MODULE_NUMBER[3] + "183",
//    `binVersionUpdateAfterOTAUpdate cur_firm_vrs and build number is updated`
//   );
//   Alert.alert(
//    Globalstrings.UpdateDeviceSoftware,
//    Globalstrings.formatString(
//     Globalstrings.DeviceSoftwareUpdatedSuccessfully,
//     All_Devices[index]?.name
//    ),
//    [
//     {
//      text: Globalstrings.ok,
//      onPress: async () => {
//       saveConsole(
//        LOG_TYPE[0],
//        CONSOLE_MODE[6],
//        MODULE_NUMBER[3] + "184",
//        ` OTA updated alert: user pressed Ok`
//       );
//      },
//      style: "Ok",
//     },
//    ]
//   );
//  } else {
//   saveConsole(
//    LOG_TYPE[2],
//    CONSOLE_MODE[6],
//    MODULE_NUMBER[3] + "185",
//    ` binVersionUpdateAfterOTAUpdate else `
//   );
//  }
// } catch (e) {
//  saveConsole(
//   LOG_TYPE[2],
//   CONSOLE_MODE[6],
//   MODULE_NUMBER[3] + "186",
//   ` binVersionUpdateAfterOTAUpdate catch ${e}`
//  );
// }
// checkCertVersCompareAPI(All_Devices[index]?.serial_no, getLatestState, deviceStateUpdate);
// };
//  checkCertVersCompareAPI("123", getLatestState, deviceStateUpdate);

//  /**
//   * @description Logs out the user from the application, clearing any ongoing dynamic certificate processes
//   * and signing out from the device's session.
//   * @copyright Last modified 22/10/2024 prasanthi
//   * @returns {Promise<void>} A promise that resolves when the logout process is completed.
//   */

//  const logout = async () => {
//   setDynamicCertInProgress({});
//   signOut(associative_devices);
//  };

//  /**
//   * @description Handles the successful removal of a device from the user's account.
//   * It resets the selected device, scrolls to the top of the device list, and
//   * removes the device's data from the application state. Depending on the
//   * alert type from the response, it displays an appropriate notification to the user.
//   * @copyright Last modified 22/10/2024 prasanthi
//   * @param {Object} data - The data object containing details about the device removal.
//   * @param {Array} alldevice - The list of all devices associated with the user.
//   * @returns {Promise<void>} A promise that resolves when the device removal process is completed.
//   */

//  const remove_device_success = async (data, alldevice) => {
//   try {
//    setSelectedDevice(0);
//    flatListRef.current.scrollToIndex({ index: 0 });
//   } catch (err) {
//    saveConsole(
//     LOG_TYPE[2],
//     CONSOLE_MODE[6],
//     MODULE_NUMBER[13] + "37",
//     `Data: flatListRef.current.scrollToIndex({ index: i }) ${JSON.stringify(err)}`
//    );
//   }
//   removeDevice_clearalldata(data.serial_no, _id, loginState, removeDevice, alldevice)
//    .then((res) => {
//     deviceLoadingControl(data.serial_no, false, undefined, "remove_device_success",getLatestState);
//     authStatusControl(data.serial_no, true, 2);
//     saveConsole(
//      LOG_TYPE[0],
//      CONSOLE_MODE[6],
//      MODULE_NUMBER[13] + "38",
//      `Data: Remove device alert type ${data.alertType}`
//     );
//     switch (data.alertType) {
//      case 0:
//       showAlertWithoutCancel(
//        Globalstrings.alertRemoveRouterTitle,
//        LocalStrings.deviceRemovedOnwithoutConnection
//       );
//       break;
//      case 1:
//       toastShow(Globalstrings.DeviceRemovedSuccessfully);
//       break;
//      case 2:
//       showAlertWithoutCancel("ALERT", Globalstrings.deviceRemovedOnTimeout);
//       break;
//      case 3:
//       break;
//      case 4:
//       break;
//      default:
//       saveConsole(
//        LOG_TYPE[0],
//        CONSOLE_MODE[6],
//        MODULE_NUMBER[13] + "39",
//        `Data: Show no alert to user since unmatched value found ${data.alertType}`
//       );
//     }
//    })
//    .catch((e) => {
//     saveConsole(
//      LOG_TYPE[2],
//      CONSOLE_MODE[6],
//      MODULE_NUMBER[13] + "40",
//      `Data: Show no alert to user since unmatched value found ${JSON.stringify(e)}`
//     );
//    });
//  };

// const allDeviceStatus = async (updateData) => {
//  allDeviceStatus1(updateData, getLatestState, updateAllDeviceStatus, setAllDevices);

// let All_Devices = associative_devices;
// setAllDevices((nextState) => {
//  All_Devices = [...nextState];
//  return nextState;
// });

// let index = All_Devices.findIndex((device) => device.serial_no == updateData?.serial_no);
// try {
//  if (updateData.task == "routerfailupdate") {

//   let RouterName = All_Devices[index].router_ssid;

//   if (RouterName != "") {
//    All_Devices[index].router_ssid = "";
//    All_Devices[index].router_mac = "";
//    await updateAllDeviceStatus(All_Devices);
//    saveConsole("allDeviceStatus after updating associative device ", All_Devices);

//    setAllDevices(All_Devices);
//    setAllDevicesList(All_Devices);
//   } else {
//    saveConsole(warnLog, js, "Didn't show Alert to User for wrong password", RouterName);

//   }
//  }
// } catch (error) {
//  saveConsole(warnLog, js, "error in allDeviceStatus " + error, updateData);

// }
// };

// const setOtaStateFunc = async (index, update_Status) => {
//     setOtaStateFunc1(index, update_Status, deviceStateUpdate);
// saveConsole(
//  LOG_TYPE[0],
//  CONSOLE_MODE[6],
//  MODULE_NUMBER[3] + "180",
//  ` setOtaStateFunc params ==> ${(index, update_Status)}`
// );
// try {
//  var details;
//  setAllDevices((nextState) => {
//   details = [...nextState];
//   return nextState;
//  });
//  await deviceStateUpdate(
//   details,
//   { update_Status: update_Status },
//   details[index]?.serial_no
//  );
// } catch (e) {
//  saveConsole(
//   LOG_TYPE[0],
//   CONSOLE_MODE[6],
//   MODULE_NUMBER[3] + "181",
//   ` setOtaStateFunc error updating asso data ${e}`
//  );
// }
//    };

// const energy_drive_config_update = async (data) => {
//     energy_drive_config_update1(data, getLatestState, deviceStateUpdate);
// let All_Devices;
// setAllDevices((nextState) => {
//  All_Devices = [...nextState];
//  return nextState;
// });
// await deviceStateUpdate(
//  All_Devices,
//  {
//   low_volt_thrs: data?.low_volt_thrs,
//   high_volt_thrsh: data?.high_volt_thrsh,
//   enable_low_volt: data?.enable_low_volt,
//   enable_high_volt: data?.enable_high_volt,
//  },
//  data?.serial_no
// );
//    };

//  checkCertVersCompareAPI(serial, getLatestState);
//  moving to home_helper.js
//  const checkCertVersCompareAPI = async (serial) => {
//   let All_Devices;
//   setAllDevices((nextState) => {
//    All_Devices = [...nextState];
//    return nextState;
//   });

//   var index = All_Devices?.findIndex((ele) => ele.serial_no == serial); // logic layer

//   saveConsole(
//    "certLog:1 checkCertVersCompareAPI function called ===>",
//    serial,
//    index,
//    All_Devices
//   );
//   if (index != -1) {
//    All_Devices?.length
//     ? certVersCompare() //service layer tools inventory
//        .then(async (resp) => {
//         var parsedResp = JSON.parse(resp);
//         saveConsole("certLog:2 certVersCompare API resp ==> ", JSON.parse(resp));
//         if (parsedResp?.status == "success") {
//          let latestCertVersionDetails = {
//           srv_typ: parsedResp?.data[0]?.servertype,
//           srv_vrs: parsedResp?.data[0]?.server_ver,
//           latest_cert_vrs: parsedResp?.data[0]?.Cert_ver,
//           cert_expiry: parsedResp?.data[0]?.expiration,
//          };
//          let myDeviceCertDetails = [
//           APP_CONFIG?.srv_typ,
//           All_Devices[index]?.srv_vrs,
//           All_Devices[index]?.cert_vrs,
//          ];
//          let serverCertVersionDetails = [
//           latestCertVersionDetails?.srv_typ,
//           latestCertVersionDetails?.srv_vrs,
//           latestCertVersionDetails?.latest_cert_vrs,
//          ];
//          saveConsole(
//           "certLog:2.1 certVersCompare API resp ===> ",
//           latestCertVersionDetails,
//           All_Devices
//          );

//          setAllDevices((nextState) => {
//           All_Devices = [...nextState];
//           return nextState;
//          });
//          await deviceStateUpdate(
//           All_Devices,
//           {
//            latest_cert_vrs: parsedResp?.data[0]?.Cert_ver,
//            srv_vrs: parsedResp?.data[0]?.server_ver,
//            srv_typ: parsedResp?.data[0]?.servertype,
//            cert_expiry: parsedResp?.data[0]?.expiration,
//           },
//           All_Devices[index]?.serial_no
//          );
//          for (let i = 0; i < myDeviceCertDetails.length; i++) {
//           saveConsole(
//            "certLog:3 certVersCompare API resp ===> ",
//            myDeviceCertDetails[i],
//            serverCertVersionDetails[i]
//           );
//           if (
//            myDeviceCertDetails[i] !== serverCertVersionDetails[i] &&
//            All_Devices[index]?.router_ssid != ""
//           ) {
//            saveConsole("certLog:4 certVersCompare cert version details are not matched ===.");
//            let inProgressStatus = getDynamicCertInProgress();
//            if (inProgressStatus[serial] == "Inprogress") {
//             saveConsole("certLog:4.5 inProgressStatus ===", inProgressStatus);
//            } else {
//             inProgressStatus[serial] = "Inprogress";
//             setDynamicCertInProgress(inProgressStatus);
//             downloadAllCert(
//              All_Devices[index].serial_no,
//              index,
//              All_Devices,
//              latestCertVersionDetails
//             );
//            }
//            break;
//           } else {
//            saveConsole(
//             "certLog:5 certVersCompare cert vertion details are matched. || device does not have router"
//            );
//           }
//          }
//         } else {
//          saveConsole("certLog:6 certVersCompare API failed");
//         }
//        })
//        .catch((err) => {
//         saveConsole("certLog:7 certVersCompare API failed ==> ", err);
//        })
//     : null;
//   }
//  };

//  const localsetConnectionFunc = useCallback(async (data) => {
//   saveConsole("localsetConnectionFunc function called", data);
//   let All_Devices;
//   try {
//    All_Devices = associative_devices;
//    setAllDevices((nextState) => {
//     All_Devices = [...nextState];
//     return nextState;
//    });
//    saveConsole("All_Devices && All_Devices?.length", All_Devices && All_Devices?.length);
//    if (All_Devices && All_Devices?.length) {
//     let index = All_Devices.findIndex((device) => device.serial_no == data.serial_no);
//     if (data && data?.serial_no) {
//      if ("data" in data) {
//       if (All_Devices[index].localConnection != data.data) {
//        All_Devices[index].localConnection = data?.data;
//        All_Devices[index].connection =
//         All_Devices[index].serverConnection || All_Devices[index].localConnection;
//        saveConsole(
//         "Local set connection function -connection parameter",
//         All_Devices[index].localConnection,
//         All_Devices[index].serverConnection,
//         All_Devices[index].connection
//        );
//        if (data.data) {
//         saveConsole(
//          infoLog,
//          js,
//          "attempt to destroy server connectivity since device is connected locally",
//          ""
//         );
//         await socketDisconnect(data?.serial_no);
//         device_connection_table(
//          {
//           conn_sts_time: Math.round(new Date().getTime() / 1000),
//           con_status: data.data,
//           serial_no: data?.serial_no,
//          },
//          All_Devices
//         );
//        } else {
//         let inProgressStatus = getDynamicCertInProgress();
//         saveConsole("getDynamicCertInProgress()  ====>", inProgressStatus);
//         delete inProgressStatus[data.serial_no];
//         setDynamicCertInProgress(inProgressStatus);
//         All_Devices[index].temperQueryStatus = false;
//         All_Devices[index].eleTempQueryStatus = false;
//         saveConsole(
//          infoLog,
//          js,
//          "attempt to create server connectivity since device is disconnected locally",
//          ""
//         );
//         await RetryMsg_Timer.destroySpecific_deviceTimer(data?.serial_no);
//         setAuthStatus(data?.serial_no, 0);
//         reset_periodic_electrical_data(data?.serial_no);
//         await createSocket(data?.serial_no, false);
//         ota_connectionLostUpdate();
//         device_app_disconnect({
//          serial_no: data?.serial_no,
//          timeStamp: Math.round(new Date().getTime() / 1000),
//         });
//         device_connection_table(
//          {
//           conn_sts_time: Math.round(new Date().getTime() / 1000),
//           con_status: data.data,
//           serial_no: data?.serial_no,
//          },
//          All_Devices
//         );
//        }
//        saveConsole(
//         infoLog,
//         "All_Devices before updateAllDeviceStatus",
//         All_Devices,
//         All_Devices[index]
//        );
//        setAllDevices(All_Devices);
//        updateAllDeviceStatus(All_Devices);
//       } else {
//        data.data == false
//         ? await RetryMsg_Timer.destroySpecific_deviceTimer(data?.serial_no)
//         : "";
//        saveConsole(warnLog, js, "trying to update connection twice===>", data);
//       }
//      } else {
//       saveConsole(warnLog, js, "no data in data for local connection", "");
//      }
//     }
//     saveConsole(infoLog, "localsetConnectionFunc", data);

//     if ("data" in data && data.data == true) {
//      deviceLoadingControl(data.serial_no, true, undefined, "localsetConnectionFunc");
//      authStatusControl(data.serial_no, true, 0);

//      if (All_Devices[index].token_key && All_Devices[index].app_id) {
//       var { frame, trancact } = await authenticationVerify(
//        All_Devices[index].app_id,
//        All_Devices[index].token_key,
//        All_Devices[index].is_admin,
//        All_Devices[index].serial_no
//       );
//       saveConsole(
//        LOG_TYPE[0],
//        CONSOLE_MODE[6],
//        MODULE_NUMBER[13] + "3",
//        `Data: Authendication Frame before send via local connection ${JSON.stringify(frame)}`
//       );
//       sendMessage(frame, data.serial_no, undefined, 1, undefined, 35, trancact, {
//        app_id: All_Devices[index].app_id,
//        token_key: All_Devices[index].token_key,
//        is_admin: All_Devices[index].is_admin,
//        serial_no: All_Devices[index].serial_no,
//       });
//      } else {
//       saveConsole(
//        LOG_TYPE[0],
//        CONSOLE_MODE[6],
//        MODULE_NUMBER[13] + "4",
//        `Data: App id not found false add request in local connection`
//       );
//       if (All_Devices[index].serverConnection != true) {
//        set_auth_sync(true, data.serial_no);
//        var { frame, trancact } = await appid_availability(
//         All_Devices[index],
//         loginState.userToken == "" ? 0 : 1
//        );
//        sendMessage(frame, data.serial_no, undefined, 1, undefined, 13, trancact, {
//         Current_Device: All_Devices[index],
//         Usertoken: loginState.userToken == "" ? 0 : 1,
//        });
//       }
//      }
//     } else {

//     }
//    }
//   } catch (e) {

//   }
//  }, []);

// saveConsole(
//  LOG_TYPE[0],
//  CONSOLE_MODE[6],
//  MODULE_NUMBER[18] + "4",
//  `Data : ${JSON.stringify(data)}`
// );

// let All_Devices = associative_devices;
// setAllDevices((nextState) => {
//  All_Devices = [...nextState];
//  return nextState;
// });
// if (All_Devices && All_Devices?.length) {
//  let index = All_Devices.findIndex((device) => device.serial_no == data.serial_no);

//  All_Devices[index].onOffStatus = data.relay_status;
//  saveConsole(
//   LOG_TYPE[0],
//   CONSOLE_MODE[6],
//   MODULE_NUMBER[18] + "5",
//   `Data : ${JSON.stringify(All_Devices[index].onOffStatus)}`
//  );
//  setAllDevices(All_Devices);

//  getUrlAsync();
//  /* SCH - ON/OFF Toast :
//     state 1 : app on/off
//     state 2 : device on/off
//     state 3 : schedule on/off

//     {"serial_no":"SAC00020240904SH","relay_status":1,"state":1,"app_id":1}
//     */
//  if (data?.state === 1 && data?.app_id !== All_Devices[index].app_id) {
//   data?.relay_status === 1
//    ? toastShow(`${All_Devices[index].name} ${Globalstrings.AppButtonON}`)
//    : toastShow(`${All_Devices[index].name} ${Globalstrings.AppButtonOFF}`);
//  } else if (data?.state == 2) {
//   data?.relay_status === 1
//    ? toastShow(`${All_Devices[index].name} ${Globalstrings.DeviceButtonON}`)
//    : toastShow(`${All_Devices[index].name} ${Globalstrings.DeviceButtonOFF}`);
//  } else if (data?.state == 3 && All_Devices[index]?.connection) {
//   data?.relay_status === 1
//    ? toastShow(`${All_Devices[index].name} ${Globalstrings.ScheduleON}`)
//    : toastShow(`${All_Devices[index].name} ${Globalstrings.ScheduleOFF}`);
//  } else {
//   saveConsole("relay_status state ===> ", data?.state);
//  }
// }

// if ("response_sts" in data) {
//  if (All_Devices && All_Devices?.length) {
//   var index1 = All_Devices.findIndex((device) => device.serial_no == data.serial_no);
//   if (All_Devices[index1].localConnection && data?.response_sts === false) {
//    toastShow(Globalstrings.PleaseTryAfterOneSecond);
//   }
//  }

//  deviceLoadingControl(
//   data.serial_no,
//   false,
//   undefined,
//   "instantonoffstatusFunc",
//   getLatestState
//  );
//  clearTimeout(LoaderSettimeoutObject[data.serial_no]);
// }

//  if (ota_availableChek && ota_connectCheck) {
//   saveConsole(
//    LOG_TYPE[0],
//    CONSOLE_MODE[6],
//    MODULE_NUMBER[3] + "151",
//    ` checking for ota update ${(serial, data, time, ota_availableChek, checkloaderfunction)}`
//   );
//   CheckFirmwareUpdateStatus(
//    getLatestState,
//    firmwareAutoDownload,
//    firmwareAutoUpload,
//    deviceStateUpdate,
//    userDetailUpdate,
//    userDetails
//   );
//   ota_connectCheck = false;
//  } else {
//   saveConsole(
//    LOG_TYPE[0],
//    CONSOLE_MODE[6],
//    MODULE_NUMBER[3] + "152",
//    ` ota update was not checked ${(ota_availableChek, ota_connectCheck)}`
//   );
//  }
//  if (data) {
//   deviceLoadingControl(serial, true, undefined, checkloaderfunction, getLatestState);
//  } else {

//   deviceLoadingControl(serial, false, undefined, checkloaderfunction, getLatestState);
//  }

//moved to  home_helper.js
//  const CheckFirmwareUpdateStatus = async () => {
//   let ota_resume_status = await getAsyncStorage("OTA_Resume_status");
//   saveConsole(
//    LOG_TYPE[0],
//    CONSOLE_MODE[6],
//    MODULE_NUMBER[3] + "153",
//    ` ota_resume_status ==> ${ota_resume_status}`
//   );

//   if (ota_resume_status == "false" || ota_resume_status == null) {
//    associative_devices?.length ? findFirmwareUpdateIndex() : null; // need to add in home_helper
//   } else {
//    saveConsole(
//     LOG_TYPE[2],
//     CONSOLE_MODE[6],
//     MODULE_NUMBER[3] + "154",
//     ` OTA resume status ==> ${ota_resume_status}`
//    );
//   }
//  };

// saveConsole(
//  LOG_TYPE[0],
//  CONSOLE_MODE[6],
//  MODULE_NUMBER[23] + "1",
//  `Data: Data update in alldevice update callback ${JSON.stringify(data)}`
// );
// let All_Devices = associative_devices;
// setAllDevices((nextState) => {
//  All_Devices = [...nextState];
//  return nextState;
// });
// let index = All_Devices.findIndex((device) => device.serial_no == data.serial_no);
// try {
//  data.data && All_Devices[index]
//   ? ((All_Devices[index].max_alaram_supported = data.data.max_alaram_supported),
//     (All_Devices[index].name = data.data.name))
//   : null;
//  "prime_mode_enable" in data ? (All_Devices[index].is_admin = data.prime_mode_enable) : null;
//  "remove_success" in data ? (All_Devices[index].is_admin = false) : null;
//  "app_id" in data && All_Devices && All_Devices?.length
//   ? ((All_Devices[index].app_id = data.app_id),
//     (All_Devices[index].token_key = data.token_key))
//   : null;
//  "HeatingDuration" in data
//   ? (All_Devices[index].heating_dur_usg_limit = data?.HeatingDuration)
//   : null;
//  "bssid" in data && "ssid" in data
//   ? ((All_Devices[index].router_ssid = data.action_cmd != 1 ? data.ssid : ""),
//     (All_Devices[index].router_mac = data.action_cmd != 1 ? data.bssid : ""))
//   : null;
//  "updateblemac" in data ? (All_Devices[index].BLE_mac = data.updateblemac) : null;
//  "IP_add" in data ? (All_Devices[index].IP_add = data.IP_add) : null;
// } catch (e) {
//  saveConsole("erorr state udpate", e);
// }
// saveConsole("alldeviceUpdate after updating all device data ", All_Devices);
// setAllDevices(All_Devices);
// setAllDevicesList(All_Devices);
// await deviceStateUpdate(All_Devices, All_Devices[index], All_Devices[index]?.serial_no);

// associative_devices[selectedDevice]?.serial_no
//  ? remove_buffer(associative_devices[selectedDevice]?.serial_no, data)
//  : null;
// let All_Devices = associative_devices;
// setAllDevices((nextState) => {
//  All_Devices = [...nextState];
//  return nextState;
// });
// let SELECTED_device = selectedDevice;
// setSelectedDevice((nextState) => {
//  SELECTED_device = nextState;
//  return nextState;
// });

// saveConsole(js + " device_parameter_update function, data", data);
// let All_Devices = associative_devices;
// setAllDevices((nextState) => {
//  All_Devices = [...nextState];
//  return nextState;
// });
// saveConsole(js + " home.js:1122 , setAllDevices , All_Devices:", All_Devices);
// let ind = All_Devices.findIndex((ele) => ele.serial_no == data?.serial_no);
// if (ind != -1) {
//  saveConsole(js + " Checking SSID found are not", "ssid" in data);
//  if ("ssid" in data) {

//   if (data.force_remove_flag == true && All_Devices[ind].app_id == data.app_id) {
//    var source = {
//     router_ssid: "",
//     router_mac: "",
//    };
//    await deviceStateUpdate(All_Devices, source, All_Devices[ind]?.serial_no);
//   } else {
//    if (!data.router_conn_success == 0) {
//     saveConsole("router_conn_success failure received || not initiated by this app id");
//    } else if (data.force_remove_flag == false) {
//     var source = {
//      router_ssid: data.ssid,
//     };
//     await deviceStateUpdate(All_Devices, source, All_Devices[ind]?.serial_no);
//    } else {
//     saveConsole(
//      "home.js:1584 alldeviceUpdate router data ==> ",
//      data.force_remove_flag,
//      All_Devices[ind]?.app_id,
//      data?.app_id
//     );
//    }
//   }
//  }
// } else {
//  saveConsole("Given serial number is not found allDevice state table");
// }

// let All_Devices = await getAllDeviceList();
// let ind = All_Devices.findIndex((ele) => ele.serial_no == data?.serial_no);
// saveConsole(
//  LOG_TYPE[0],
//  CONSOLE_MODE[6],
//  MODULE_NUMBER[23] + "99",
//  `Data : ${All_Devices} Data2 :${data} Data3 :${ind}`
// );
// if (All_Devices.length && ind != -1) {
//  await deviceStateUpdate(All_Devices, data, data.serial_no, MODULE_NUMBER[23] + "100");
// }

// saveConsole(
//  LOG_TYPE[0],
//  CONSOLE_MODE[6],
//  MODULE_NUMBER[8] + "40",
//  `Data: ${JSON.stringify(data)}`
// );

// let All_Devices = associative_devices;
// setAllDevices((nextState) => {
//  All_Devices = [...nextState];
//  return nextState;
// });
// let ind = All_Devices.findIndex((ele) => ele.serial_no == data?.serial_no);
// if (ind != -1) {
//  delete data.data.parameterID;
//  await deviceStateUpdate(
//   All_Devices,
//   data.data,
//   All_Devices[ind]?.serial_no,
//   MODULE_NUMBER[8] + "41"
//  );
// }

// saveConsole(
//  LOG_TYPE[0],
//  CONSOLE_MODE[6],
//  MODULE_NUMBER[19] + "1",
//  `Data : ${JSON.stringify(data)}`
// );
// let All_Devices = associative_devices;
// setAllDevices((nextState) => {
//  All_Devices = [...nextState];
//  return nextState;
// });
// let index = All_Devices.findIndex((ele) => ele.serial_no == data?.serial_no);
// if (index != -1) {
//  switch (data.data.parameterID) {
//   case 1:
//    electrical_periodic_Data_Sync(data, All_Devices);
//    All_Devices[index].current = (parseFloat(data.data.current) / 1000).toFixed(
//     HomeAnalyticsPrecision ? 3 : 2
//    );
//    All_Devices[index].voltage = (parseInt(data.data.voltage) / 1000).toFixed(
//     HomeAnalyticsPrecision ? 1 : 1
//    );
//    All_Devices[index].power = parseInt(data.data.power);
//    if (!All_Devices[index].eleTempQueryStatus) {
//     All_Devices[index].eleTempQueryStatus = true;
//    }
//    break;
//   case 2:
//    temperature_periodic_Data_Sync(data, All_Devices);
//    All_Devices[index].temp = Math.round((data.data.temp / 1000) * 10) / 10;
//    if (!All_Devices[index].temperQueryStatus) {
//     All_Devices[index].temperQueryStatus = true;
//    }
//    break;
//   case 3:
//    break;
//   default:

//  }
//  setAllDevices(All_Devices);
//  await deviceStateUpdate(
//   All_Devices,
//   All_Devices[index],
//   All_Devices[index]?.serial_no,
//   MODULE_NUMBER[19] + "78"
//  );
// }

//Muthu Header Code

{
  /* <PressableEx onPress={() => props.OptionsEnable(true)}>
        <Ionicons {...elementProps("Options_Icon")} name="menu" size={30} color="#fff" />
       </PressableEx> */
}

//---------------------------------------Accounts-----------------------------------------------------------//

// const [age, setAge] = useState(userDetails.age);
// const [gender, setGender] = useState(userDetails.gender);
// const [roomSize, setRoomSize] = useState(userDetails.roomSize);

// saveConsole(infoLog, fileName, "lang", lang);

// saveConsole(
//   infoLog,
//   fileName,
//   "setlanguageFunc called || item index ==>",
//   itemIndex
// );
// saveConsole(infoLog, fileName, "item value ==>", itemValue);
// saveConsole(infoLog, fileName, " admin details state", Admininfo);
// saveConsole(
//   infoLog,
//   fileName,
//   "admin details processing",
//   data,
//   data?.remove_success
// );

// saveConsole(
//   infoLog,
//   fileName,
//   "Your admin provisioning removed suceesfully",
//   ""
// );

// saveConsole(
//   infoLog,
//   fileName,
//   "Can't remove your admin provisioning, becaue no admin is there for your Device",
//   ""
// );

// var admin_details =  allDevices[selectedDevice]?.adminConfig;
// saveConsole(infoLog, fileName, 'admin detilas', admin_details);

// saveConsole(infoLog, fileName, "remove admin encode info", info.frame);
// saveConsole(
//   infoLog,
//   fileName,
//   info.data,
//   allDevices[selectedDevice].serial_no
// );

// saveConsole(
//   "alldevice length ==>",
//   allDevice_length.length,
//   allDevice_length
// );

// saveConsole(
//  LOG_TYPE[0],
//  CONSOLE_MODE[3],
//  MODULE_NUMBER[9] + "2",
//  "SEND " + `API_ID: ${210} ` + `Data:${config}`
// );

// saveConsole(
//  LOG_TYPE[0],
//  CONSOLE_MODE[3],
//  MODULE_NUMBER[9] + "3",
//  "RECV " + `API_ID: ${210} ` + `Data:${response}`
// );

// saveConsole(infoLog, response, "response");

//alert(response.data.message)
// saveConsole(
//  LOG_TYPE[2],
//  CONSOLE_MODE[3],
//  MODULE_NUMBER[9] + "4",
//  "RECV " + `API_ID: ${210} ` + `Data:${error}`
// );

// saveConsole(errorLog, error, "error");
//alert("something went wrong")

// saveConsole("firmwareAutoUpdateFunc called ==> ", toggleSettingsUpdate);
// saveConsole("userDetails ==> ", userDetails);
// saveConsole("error while updating firmwareAutoUpload settings.js", e);
// saveConsole(
//  LOG_TYPE[0],
//  CONSOLE_MODE[3],
//  MODULE_NUMBER[9] + "6",
//  "SEND " + `API_ID: ${212} ` + `Data:${server_input}`
// );
// saveConsole('Payload checking before sending to server ====>', server_input)

// saveConsole(
//  LOG_TYPE[0],
//  CONSOLE_MODE[3],
//  MODULE_NUMBER[9] + "7",
//  "RECV " + `API_ID: ${212} ` + `Data:${response}`
// );
// saveConsole(infoLog, response, "response");

// toastShow(response.message)

// toastShow(response.message);
// saveConsole(
//  LOG_TYPE[2],
//  CONSOLE_MODE[3],
//  MODULE_NUMBER[9] + "8",
//  "RECV " + `API_ID: ${212} ` + `Data:${error}`
// );

// saveConsole(errorLog, error, "error");
//alert("something went wrong")

//header

// import React, { useState } from "react";
// import { View, Text, Pressable, TouchableOpacity } from "react-native";
// import Ionicons from "react-native-vector-icons/SimpleLineIcons";
// import FontIcons from "react-native-vector-icons/AntDesign";
// import withPreventDoubleClick from "../Application_Configuration_Modules/commonScreen/withPreventDoubleClick";
// import { elementProps } from "../helper/elementid";

// const PressableEx = withPreventDoubleClick(TouchableOpacity);

// const Iconview = (props) => {
//  return (
//   <PressableEx disabled={props.disabled} onPress={props.onPress}>
//    <props.icon {...elementProps(props.element)} name={props.name} size={30} color="#fff" />
//   </PressableEx>
//  );
// };

// const Header = (props) => {
//
//  const [pressed, setPressed] = useState(false);

//  const maintenanceRedirect = () => {
//   setPressed(true);
//   props.navigateTo("Maintenance");
//   setTimeout(() => {
//    setPressed(false);
//   }, 1000);
//  };

//  const notificationRedirect = () => {
//   setPressed(true);
//   props.navigateTo("Notification");
//   setTimeout(() => {
//    setPressed(false);
//   }, 1000);
//  };

//  const shareRedirect = () => {
//   setPressed(true);
//   props.navigateTo("ShareDevice");
//   setTimeout(() => {
//    setPressed(false);
//   }, 1000);
//  };

//  const Header_Components = {
//   iconViewShare: {
//    icon: FontIcons,
//    disabled: pressed,
//    onPress: shareRedirect,
//    element: "Share_Log",
//    name: "sharealt",
//   },
//   iconViewMenu: [
//    {
//     icon: Ionicons,
//     onPress: () => props.OptionsEnable(true),
//     element: "Options_Icon",
//     name: "menu",
//    },
//   ],

//   conditions: {
//    isAdmin: ["true", true],
//    userToken: props.userToken,
//   },
//  };

//  return (
//   <View
//    style={{
//     flexDirection: "row",
//     height: "10%",
//     display: "flex",
//     alignItems: "center",
//    }}
//   >
//    <Text style={{ fontFamily: "OpenSans-Bold" }}>{props.title}</Text>
//    {props.options && props.selectedDevice ? (
//     <View style={{ flex: 1, alignItems: "flex-end" }}>
//      <View
//       style={{
//        flexDirection: "row",
//        justifyContent: "flex-end",
//        width: "20%",
//        gap: 15,
//        marginHorizontal: 30,
//       }}
//      >
//       {Header_Components.conditions.isAdmin.includes(props.selectedDevice.is_admin) &&
//        Header_Components.conditions.userToken != "" && (
//         <Iconview {...Header_Components.iconViewShare} />
//        )}

//       {Header_Components.iconViewMenu.map((value, index) => (
//        <Iconview key={index} icon={value.icon} onPress={value.onPress} name={value.name} />
//       ))}
//      </View>
//     </View>
//    ) : (
//     props.options && (
//      <View style={{ flex: 1, alignItems: "flex-end" }}>
//       <View
//        style={{
//         flexDirection: "row",
//         alignItems: "flex-end",
//         marginHorizontal: 30,
//        }}
//       >
//        {Header_Components.iconViewMenu.map((value, index) => (
//         <Iconview
//          key={index}
//          icon={value.icon}
//          onPress={value.onPress}
//          element={value.element}
//          name={value.name}
//         />
//        ))}
//       </View>
//      </View>
//     )
//    )}
//   </View>
//  );
// };
// export default Header;

// ---------------notification--------------------//

// saveConsole("notification page fetch data", JSON.stringify(temp));
// temp = [{title:'From your geyser usage, Maximum water usgae volume has been detected you are using above the volume.',device_name:'guest_0',time:"2022-03-17T07:09:18.876Z"},
// {title:'Hot water is ready you can take bath.',device_name:'guest_0',time:"2022-03-17T07:08:09.870Z"}]
/* */
// var now = Date.now()

// var t1 = new Date(time).toLocaleDateString();
// var now = new Date().toLocaleDateString();
// if (t1 == now) {
// }
// else if (t1 != now) {
// return (
//   <View style={{ alignItems: "flex-end", flexDirection: "row"}}>
//     <Entypo
//       style={{ paddingHorizontal: 10 }}
//       name="back-in-time"
//       color={PRIMARY}
//       size={15}
//     />
//     <Text
//       style={{
//         fontFamily: "ApercuPro-Medium",
//         fontSize: 10,
//         color: "white",
//       }}
//     >
//       {t1}
//     </Text>
//   </View>
// );
// }

//--------------------notification-page--------------------------------

//      import React, { useRef, useEffect, useState } from "react";
// import {
//  ICON_SIZE,
//  SPACING,
//  width,
//  height,
//  PRIMARY,
//  SECONDARY,
//  PRIMARY_COLOR,
// } from "../config/theme";
// import {
//  View,
//  Alert,
//  Animated,
//  PanResponder,
//  FlatList,
//  Text,
//  TextInput,
//  Dimensions,
//  StyleSheet,
//  TouchableOpacity,
//  SafeAreaView,
//  ScrollView,
//  Keyboard,
//  ActivityIndicator,
// } from "react-native";
// import LinearGradient from "react-native-linear-gradient";
// import Globalstrings from "../Application_Configuration_Modules/Localisation/Localisation";
// import Entypo from "react-native-vector-icons/Entypo";
// import BackIcon from "../Application_Configuration_Modules/screenComponents/BackIcon";
// import EventEmitter from "react-native-eventemitter";
// import LottieView from "lottie-react-native";
// import {
//  getAsyncStorage,
//  setAsyncStorage,
// } from "../Application_Configuration_Modules/commonFunctions/common_appStateHandler";
// import { saveConsole } from "../Application_Configuration_Modules/applicationLog/console";
// import {
//  CONSOLE_MODE,
//  LOG_TYPE,
//  MODULE_NUMBER,
// } from "../Application_Configuration_Modules/commonConfiguration/commonConstants";
// import { elementProps } from "../helper/elementid";

// const Notification = ({ props, navigation }) => {
//  const [from_local, setLocal] = useState([]);
//  const [loading, setLoading] = useState(false);
//  const fadeAnim = useRef(new Animated.Value(0)).current;

//  useEffect(() => {
//   fetchdata();
//   EventEmitter.on("Trigger", trigger);
//   return () => {
//    EventEmitter.off("Trigger", trigger);
//   };
//  }, []);

//  const trigger = async (data) => {
//   saveConsole(
//    LOG_TYPE[0],
//    CONSOLE_MODE[6],
//    MODULE_NUMBER[11] + "1",
//    `Data: EventEmitter trigger function called`
//   );
//   var is_read = await getAsyncStorage("is_unread", MODULE_NUMBER[11] + "4");
//   is_read = is_read ? is_read : { notification: false, maintenance: false };
//   if (is_read.notification == true) {
//    saveConsole(
//     LOG_TYPE[0],
//     CONSOLE_MODE[6],
//     MODULE_NUMBER[11] + "2",
//     `Data: EventEmitter trigger func called inside if ${is_read}`
//    );
//    fetchdata();
//   }
//  };

//  async function fetchdata() {
//   var localtemp = await getAsyncStorage("Notifications", MODULE_NUMBER[11] + "5");
//   var temp = localtemp ? localtemp : [];
//   saveConsole(
//    LOG_TYPE[0],
//    CONSOLE_MODE[6],
//    MODULE_NUMBER[11] + "8",
//    `Data: Notification page fetch data ${JSON.stringify(temp)}`
//   );
//   temp = temp.reverse();

//   setLocal(temp);
//   var is_read = await getAsyncStorage("is_unread", MODULE_NUMBER[11] + "6");
//   is_read = is_read ? is_read : { notification: false, maintenance: false };
//   is_read.notification = false;
//   await setAsyncStorage(
//    ["is_unread"],
//    [is_read],
//    "fetchData Notification.js",
//    MODULE_NUMBER[11] + "7"
//   );
//   EventEmitter.emit("Trigger", { notification: false });
//   if (from_local.length == 0 || from_local == null) {
//    fadeIn();
//   }
//  }

//  const Item = ({ title, time, index, name }) => (
//   <View
//    key={index}
//    style={{
//     flex: 1,
//     height: "100%",
//     margin: 5,
//     marginHorizontal: 5,
//     padding: 10,
//     borderColor: PRIMARY,
//     borderRadius: 20,
//     borderWidth: 0.5,
//     shadowColor: PRIMARY,
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.8,
//     shadowRadius: 2,
//     elevation: 1,
//     justifyContent: "space-around",
//     backgroundColor: "black",
//    }}
//   >
//    <Text
//     style={{
//      fontFamily: "ApercuPro-Medium",
//      fontSize: 13,
//      color: SECONDARY,
//      paddingBottom: 5,
//     }}
//    >
//     {title}
//    </Text>
//    <View
//     style={{
//      alignItems: "flex-end",
//      flexDirection: "row",
//      justifyContent: "space-between",
//      paddingHorizontal: 10,
//     }}
//    >
//     <Text
//      style={{
//       fontFamily: "ApercuPro-Medium",
//       fontSize: 10,
//       color: "white",
//      }}
//     >
//      {name}
//     </Text>
//     {(() => {
//      {
//       saveConsole(
//        LOG_TYPE[0],
//        CONSOLE_MODE[6],
//        MODULE_NUMBER[11] + "3",
//        `Data: Notification arrived time ${time}`
//       );
//      }

//      const monthNames = [
//       "Jan",
//       "Feb",
//       "Mar",
//       "Apr",
//       "May",
//       "June",
//       "July",
//       "Aug",
//       "Sep",
//       "Oct",
//       "Nov",
//       "Dec",
//      ];
//      var t = new Date(time);
//      var month = monthNames[t.getMonth()];
//      var day = t.getDate();
//      var year = t.getFullYear();

//      var date = new Date(time);
//      var hour = ((date.getHours() + 11) % 12) + 1;
//      var min = date.getMinutes();
//      var minutes = min > 9 ? min : "0" + min;
//      var merid = date.getHours() >= 12 ? "PM" : "AM";
//      var timestring = hour + ":" + minutes + " " + merid;
//      return (
//       <View style={{ alignItems: "flex-end", flexDirection: "row" }}>
//        <Entypo
//         style={{ paddingHorizontal: 3 }}
//         name="back-in-time"
//         color={PRIMARY}
//         size={15}
//        />
//        <Text
//         style={{
//          fontFamily: "ApercuPro-Medium",
//          fontSize: 10,
//          color: "white",
//         }}
//        >
//         {day} {month} {year} {timestring}
//        </Text>
//       </View>
//      );

//     })()}
//    </View>
//   </View>
//  );

//  const fadeIn = () => {
//   Animated.timing(fadeAnim, {
//    toValue: 1,
//    duration: 4000,
//    useNativeDriver: true,
//   }).start();
//  };

//  const Empty = () => (
//   <View
//    style={{
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//     padding: 50,
//    }}
//   >
//    <LottieView {...elementProps("Notification_Image")}
//     style={{ width: 200, height: 200 }}
//     source={require("../Application_Configuration_Modules/commonAssets/lottie/notification.json")}
//     autoPlay
//     loop={false}
//     speed={1}
//     colorFilters={[
//      {
//       keypath: "#Notif",
//       color: PRIMARY,
//      },
//      {
//       keypath: "#bell",
//       color: SECONDARY,
//      },
//     ]}
//    />
//    <Animated.View style={[{ opacity: fadeAnim }]}>
//     <Text {...elementProps("Notification_NoNotificationFound")}
//      style={{
//       color: PRIMARY,
//       fontFamily: "ApercuPro-Medium",
//       fontSize: 14,
//       padding: 20,
//      }}
//     >
//      {Globalstrings.noNotificationsFound}
//     </Text>
//    </Animated.View>
//   </View>
//  );

//  return (
//   <SafeAreaView>
//    <LinearGradient
//     start={{ x: 0, y: 0 }}
//     end={{ x: 1, y: 1 }}
//     colors={[PRIMARY_COLOR, PRIMARY_COLOR]}
//     style={{ width, height }}
//    >
//     <View style={{ padding: 10, paddingBottom: 15 }}>
//      <BackIcon title={Globalstrings.notifications} onPress={() => navigation.goBack()} />
//     </View>
//     {loading && (
//      <>
//       <View
//        style={{
//         position: "absolute",
//         justifyContent: "center",
//         alignItems: "center",
//         alignSelf: "center",
//         zIndex: 4,
//        }}
//       >
//        <LottieView
//         style={{ width: 500, height: 500 }}
//         source={require("../Application_Configuration_Modules/commonAssets/lottie/sync.json")}
//         autoPlay
//         resizeMode="contain"
//        />
//       </View>
//      </>
//     )}
//     <FlatList
//      data={from_local}
//      ListEmptyComponent={() => <Empty />}
//      showsVerticalScrollIndicator={false}
//      showsHorizontalScrollIndicator={false}
//      contentContainerStyle={{ paddingBottom: 30 }}
//      keyExtractor={(item) => item.index}
//      scrollIndicatorInsets={true}
//      renderItem={({ item }) => (
//       <Item
//        title={Globalstrings[item.title]}
//        time={item.time}
//        name={item.name}
//        index={item.index}
//       />
//      )}
//     />
//    </LinearGradient>
//   </SafeAreaView>
//  );
// };
// export default Notification;

//---------------------------------------accounts-page-------------------------

// import React from "react";
// import { useState, useEffect } from "react";
// import {
//  View,
//  Text,
//  StyleSheet,
//  ScrollView,
//  SafeAreaView,
//  Pressable,
//  Alert,
//  TouchableOpacity,
//  TextInput,
// } from "react-native";
// import Icon from "react-native-vector-icons/AntDesign";
// import Feather from "react-native-vector-icons/Feather";
// import BackIcon from "../Application_Configuration_Modules/screenComponents/BackIcon";
// import Mailicon from "react-native-vector-icons/Fontisto";
// import { AuthContext } from "../Store/context";
// import {
//  COLORED_TEXT,
//  PRIMARY,
//  PADDING,
//  MARGIN,
//  width,
//  Button_Text_Font,
//  isDarkMode,
//  textColor,
//  descriptionColor,
// } from "../config/theme";
// import {
//  clear_console,
//  saveConsole,
// } from "../Application_Configuration_Modules/applicationLog/console";
// import Dialog from "react-native-dialog";
// import { admin_provisioning } from "../Application_Configuration_Modules/commonFunctions/functionJson";

// import {
//  getAllDeviceList,
//  getselectedDevice,
// } from "../Application_Configuration_Modules/pojoFile/common_pojo";
// import {
//  singleAlert,
//  toastShow,
// } from "../Application_Configuration_Modules/screenComponents/All_toast";
// import { sendMessage } from "../Application_Configuration_Modules/Pairing_Communication_Module/messageSender/messageSender";
// import EventEmitter from "react-native-eventemitter";
// import {
//  accountDelete,
//  age_gender_new_aiml_api,
// } from "../Application_Configuration_Modules/api/auth/http_api";
// import SelectDropdown from "react-native-select-dropdown";
// import Entypo from "react-native-vector-icons/Entypo";
// import withPreventDoubleClick from "../Application_Configuration_Modules/commonScreen/withPreventDoubleClick";
// import {
//  getAsyncStorage,
//  setAsyncStorage,
// } from "../Application_Configuration_Modules/commonFunctions/common_appStateHandler";
// import Globalstrings from "../Application_Configuration_Modules/Localisation/Localisation";
// import ToggleSwitch from "toggle-switch-react-native";
// import { Age_component } from "../components/age_Component";
// import { age_gender_offline_replace_storage } from "../Application_Configuration_Modules/commonFunctions/offlineBuffer";
// import DeviceInfo from "react-native-device-info";
// import LocalStrings from "../config/localization";
// import { CONSOLE } from "../Application_Configuration_Modules/api/base_url";
// import { body } from "../Application_Configuration_Modules/encode_decode_Module/encode/encode";
// import { elementProps } from "../helper/elementid";
// import {
//  CONSOLE_MODE,
//  HomeAnalyticsPrecision,
//  LOG_TYPE,
//  MODULE_NUMBER,
// } from "../Application_Configuration_Modules/commonConfiguration/commonConstants";
// import DialogService from "../Application_Configuration_Modules/Component_Layer/DialogBox/popUpClass";

// const PressableEx = withPreventDoubleClick(TouchableOpacity);

// var infoLog = "[info] ";
// var errorLog = "[err ] ";
// var warningLog = "[warn] ";
// var fileName = "accounts.js";

// const Accounts = ({ route, navigation }) => {
//  let deviceIndex = route?.params;
//  const { loginState, signOut, userDetailUpdate, languageUpdate } =
//   React.useContext(AuthContext);
//  const { UserName, _id } =
//   loginState.userToken == ""
//    ? loginState.guestDetails
//      ? loginState.guestDetails
//      : {}
//    : loginState.userDetails
//    ? loginState.userDetails
//    : {};
//  const { associative_devices, userDetails } = loginState;
//  const { language } = loginState;
//  const [allDevices, setAllDevices] = useState(associative_devices);
//  const [lang, setLang] = useState(Globalstrings.getLanguage());
//  const [onEdit, setEdit] = useState(false);
//  const [Remove_admin, Set_Removeadmin] = useState(false);
//  const [Admininfo, setAdmindetails] = useState(false);
//  const [email_Id, setEmailid] = useState(userDetails.EmailId);
//  const [precisionChange, setPrecisionChange] = useState(false);
//  let currectAppVersion = DeviceInfo.getVersion();
//  // const [age, setAge] = useState(userDetails.age);
//  // const [gender, setGender] = useState(userDetails.gender);
//  // const [roomSize, setRoomSize] = useState(userDetails.roomSize);
//  const languageType = ["English", "Hindi", "Telugu", "Tamil", "Malayalam"];
//  const dropdown = () => {
//   return (
//    <View>
//     <Entypo name="chevron-small-down" size={18} color={PRIMARY} />
//    </View>
//   );
//  };
//  const getPrecisionValueState = async () => {
//   var state = await getAsyncStorage("PrecisionState", MODULE_NUMBER[9] + "10");
//   state = state ? state : false;
//   // saveConsole("getPrecisionValueState ==>", state);
//   setPrecisionChange(state);
//  };
//  const setPrecisionValueState = async (data) => {
//   var index = await getselectedDevice();
//   if (associative_devices[index].connection) {
//    var data0, data1;
//    if (data) {
//     data0 = {
//      setorquery: 1,
//      message: "Periodic_notify_set_msg",
//      parameterID: 1,
//      periodic_time_sec: 5,
//      notify_on_change_only: 0,
//      threshold_vol_value: 5,
//      threshold_curr_value: 200,
//      threshold_power_value: 50,
//     };
//    } else {
//     data0 = {
//      setorquery: 1,
//      message: "Periodic_notify_set_msg",
//      parameterID: 1,
//      periodic_time_sec: 5,
//      notify_on_change_only: 1,
//      threshold_vol_value: 5,
//      threshold_curr_value: 200,
//      threshold_power_value: 50,
//     };
//    }
//    var { frame, trancact } = await body([data0]);
//
//    sendMessage(frame, associative_devices[index].serial_no);
//    setPrecisionChange(data);
//    setAsyncStorage(["PrecisionState"], [data], "Accounts.js", MODULE_NUMBER[9] + "11");
//   } else {
//    toastShow(Globalstrings.plsConnectWithDevice);
//   }
//  };
//  useEffect(() => {
//   (async function () {
//    // saveConsole(infoLog, fileName, "lang", lang);
//    lang = language;
//   })();
//   getPrecisionValueState();
//   get_admin_details();
//
//   EventEmitter.on("adminRemove", get_admin_details);
//   return () => {
//    EventEmitter.off("adminRemove", get_admin_details);
//   };
//  }, []);

//  const setlanguageFunc = async (itemValue, itemIndex) => {
//   // saveConsole(
//   //   infoLog,
//   //   fileName,
//   //   "setlanguageFunc called || item index ==>",
//   //   itemIndex
//   // );
//   // saveConsole(infoLog, fileName, "item value ==>", itemValue);
//   languageUpdate(itemValue, MODULE_NUMBER[9] + "13");
//   setLang(itemValue);
//   await setAsyncStorage(
//    ["Language"],
//    [itemValue],
//    "setlanguageFunc Accounts.js",
//    MODULE_NUMBER[9] + "12"
//   );
//  };

//  const get_admin_details = async (data) => {
//   saveConsole(LOG_TYPE[0], CONSOLE_MODE[6], MODULE_NUMBER[9] + "1", `Data: ${data}`);
//   // saveConsole(infoLog, fileName, " admin details state", Admininfo);
//   const [allDevices, selectedDevice] = await Promise.all([
//    getAllDeviceList(),
//    getselectedDevice(),
//   ]);
//   var admin_details = allDevices[selectedDevice]?.is_admin;
//   setAdmindetails(admin_details);
//   // saveConsole(
//   //   infoLog,
//   //   fileName,
//   //   "admin details processing",
//   //   data,
//   //   data?.remove_success
//   // );
//   if (data?.remove_success) {
//    admin_details.is_admin = false;
//    setAdmindetails(false);
//    toastShow(Globalstrings.YourAdminProvisioningRemovedSuccessfully);
//    // saveConsole(
//    //   infoLog,
//    //   fileName,
//    //   "Your admin provisioning removed suceesfully",
//    //   ""
//    // );
//   } else if (data?.status_falied) {
//    toastShow(Globalstrings.NoOtherAdminUseFoundForYourDevice);
//    // saveConsole(
//    //   infoLog,
//    //   fileName,
//    //   "Can't remove your admin provisioning, becaue no admin is there for your Device",
//    //   ""
//    // );
//   }
//  };

//  const remove_admin = async () => {
//   const [allDevices, selectedDevice] = await Promise.all([
//    getAllDeviceList(),
//    getselectedDevice(),
//   ]);
//   // var admin_details = allDevices[selectedDevice]?.adminConfig;
//   // saveConsole(infoLog, fileName, 'admin detilas', admin_details);
//   Set_Removeadmin(false);
//   if (allDevices[selectedDevice].connection) {
//    var info = await admin_provisioning({
//     set1: 1,
//     set2: 0,
//     app_id: allDevices[selectedDevice].app_id,
//     token: allDevices[selectedDevice].token_key,
//    });
//    // saveConsole(infoLog, fileName, "remove admin encode info", info.frame);
//    // saveConsole(
//    //   infoLog,
//    //   fileName,
//    //   info.data,
//    //   allDevices[selectedDevice].serial_no
//    // );

//    sendMessage(info.frame, allDevices[selectedDevice].serial_no);
//   } else {
//    toastShow(Globalstrings.YourDeviceIsNotInConnection);
//   }
//  };
//  const AlertFuntion = (title, buttontext, func) => {
//
//   DialogService.show({
//    model: 3,
//    title: Globalstrings.AccountDelete,
//    desc: title,
//    but1Text: Globalstrings.cancel,
//    but1Func: cancelled,
//    but2Text: Globalstrings.yes,
//    but2Func: func,
//   });
//   // Alert.alert(Globalstrings.AccountDelete, title, [
//   //  { text: Globalstrings.cancel, onPress: cancelled },
//   //  { text: buttontext, onPress: func },
//   // ]);
//  };

//  const cancelled = () => {

//  };

//  const toAlertDeleteAccount = () => {
//   var allDevice_length = getAllDeviceList();
//   // saveConsole(
//   //   "alldevice length ==>",
//   //   allDevice_length.length,
//   //   allDevice_length
//   // );
//   if (allDevice_length?.length == 0) {
//    AlertFuntion(
//     Globalstrings.AreYouSureYouWantToDeleteYourAccountPermanently,
//     Globalstrings.delete,
//     DeleteAccount
//    );
//   } else {
//    singleAlert(Globalstrings.AccountDelete, Globalstrings.BeforeDeleteYourAccount);
//   }
//  };

//  const DeleteAccount = () => {
//   var config = {
//    user_id: _id,
//   };
//
//
//   // saveConsole(
//   //  LOG_TYPE[0],
//   //  CONSOLE_MODE[3],
//   //  MODULE_NUMBER[9] + "2",
//   //  "SEND " + `API_ID: ${210} ` + `Data:${config}`
//   // );
//   accountDelete(config, MODULE_NUMBER[9] + "2")
//    .then((response) => {
//     // saveConsole(
//     //  LOG_TYPE[0],
//     //  CONSOLE_MODE[3],
//     //  MODULE_NUMBER[9] + "3",
//     //  "RECV " + `API_ID: ${210} ` + `Data:${response}`
//     // );
//
//     // saveConsole(infoLog, response, "response");
//     if (response.status == "success") {
//      toastShow(Globalstrings.YourAccountWasRemovedSuccessfully);
//      signOut(allDevices);
//     } else {
//      //alert(response.data.message)
//      toastShow(response.message);
//     }
//    })
//    .catch((error) => {
//     // saveConsole(
//     //  LOG_TYPE[2],
//     //  CONSOLE_MODE[3],
//     //  MODULE_NUMBER[9] + "4",
//     //  "RECV " + `API_ID: ${210} ` + `Data:${error}`
//     // );
//     if (error) {
//      toastShow(Globalstrings.CheckYourInternetConnection);
//     } else {
//
//      // saveConsole(errorLog, error, "error");
//      //alert("something went wrong")
//      toastShow(Globalstrings.somethingWentWrong);
//     }
//    });
//  };

//  const firmwareAutoUpdateFunc = async (toggleSettingsUpdate) => {
//   // saveConsole("firmwareAutoUpdateFunc called ==> ", toggleSettingsUpdate);
//   try {
//    // saveConsole("userDetails ==> ", userDetails);
//    var modifyData = {
//     firmwareAutoUpload: toggleSettingsUpdate,
//     firmwareAutoDownload: toggleSettingsUpdate,
//    };
//    await userDetailUpdate(userDetails, modifyData, MODULE_NUMBER[9] + "9");
//    if (toggleSettingsUpdate) {
//     toastShow(Globalstrings.firmWareAutoEnabled);
//    } else {
//     toastShow(Globalstrings.firmWareAutoDisabled);
//    }
//   } catch (e) {
//    // saveConsole("error while updating firmwareAutoUpload settings.js", e);
//   }
//  };

//  const AI_Age_Gender_Calculator = async (submit_Data) => {
//   setEdit(false);
//   toastShow(Globalstrings.AgeGenderUpdated);
//   await userDetailUpdate(
//    userDetails,
//    {
//     age: submit_Data.age,
//     gender: submit_Data.gender,
//    },
//    MODULE_NUMBER[9] + "5"
//   );
//   var server_input = {
//    _id: _id,
//    age: submit_Data.age,
//    gender: submit_Data.gender,
//   };
//   // saveConsole(
//   //  LOG_TYPE[0],
//   //  CONSOLE_MODE[3],
//   //  MODULE_NUMBER[9] + "6",
//   //  "SEND " + `API_ID: ${212} ` + `Data:${server_input}`
//   // );
//   // saveConsole('Payload checking before sending to server ====>', server_input)
//   age_gender_new_aiml_api(server_input)
//    .then(async (response) => {
//     // saveConsole(
//     //  LOG_TYPE[0],
//     //  CONSOLE_MODE[3],
//     //  MODULE_NUMBER[9] + "7",
//     //  "RECV " + `API_ID: ${212} ` + `Data:${response}`
//     // );
//     // saveConsole(infoLog, response, "response");
//     if (response) {
//      if (response.status == "success") {
//       // toastShow(response.message)
//      } else {
//       // toastShow(response.message);
//      }
//     } else {
//      await age_gender_offline_replace_storage({
//       data: server_input,
//       id: 7,
//      });
//     }
//    })
//    .catch(async (error) => {
//     // saveConsole(
//     //  LOG_TYPE[2],
//     //  CONSOLE_MODE[3],
//     //  MODULE_NUMBER[9] + "8",
//     //  "RECV " + `API_ID: ${212} ` + `Data:${error}`
//     // );
//     if (error) {
//      toastShow(Globalstrings.CheckYourInternetConnection);
//     } else {
//      // saveConsole(errorLog, error, "error");
//      //alert("something went wrong")
//      toastShow(Globalstrings.somethingWentWrong);
//     }
//     await age_gender_offline_replace_storage({
//      data: server_input,
//      id: 7,
//     });
//    });
//  };
//  return (
//   <SafeAreaView style={styles.accountscontainer}>
//    <BackIcon
//     title={Globalstrings.accounts}
//     onPress={() => {
//      if (onEdit) setEdit(false);
//      else navigation.pop();
//     }}
//    />
//    <ScrollView style={{ marginBottom: "10%" }} showsVerticalScrollIndicator={false}>
//     {onEdit ? (
//      <Age_component
//       age={userDetails.age}
//       gender={userDetails.gender}
//       Onsubmit={AI_Age_Gender_Calculator}
//       dataCancel={() => setEdit(false)}
//      />
//     ) : (
//      <>
//       <Text {...elementProps("Accounts_UserDetails_Title")} style={styles.userSettingsText}>
//        {Globalstrings.USERDETAILS}
//       </Text>
//       <View style={styles.profile}>
//        <View style={styles.userDetailsMainView}>
//         <Icon
//          {...elementProps("Accounts_Username_logo")}
//          name="user"
//          size={24}
//          style={styles.userDetailsIconView}
//          color="#fff"
//         />
//         <View style={styles.userDetailsTextView}>
//          <View style={styles.userDetailsTextStyle}>
//           <Text {...elementProps("Accounts_UserNameTitle")} style={styles.secondaryText}>
//            {Globalstrings.UserNameText}
//           </Text>
//          </View>
//          <View style={{ flexDirection: "row" }}>
//           <Text {...elementProps("Accounts_YourName")} style={styles.primaryText}>
//            {UserName}
//           </Text>
//           {Admininfo === true && (
//            <View style={{ paddingLeft: "7%" }}>
//             <Text style={styles.userDetailsAdminTextStyle}>{LocalStrings.GeyserAdmin}</Text>
//            </View>
//           )}
//          </View>
//         </View>
//        </View>
//        <View style={styles.spacer}></View>

//        <View style={styles.userDetailsMainView}>
//         <Mailicon
//          {...elementProps("Email_Icon")}
//          name="email"
//          size={24}
//          style={styles.userDetailsIconView}
//          color="#fff"
//         />
//         <View style={styles.userDetailsTextView}>
//          <Text {...elementProps("Accounts_EmailTitle")} style={styles.secondaryText}>
//           {Globalstrings.EmailText}
//          </Text>
//          <Text {...elementProps("Accounts_YourEmail")} style={styles.primaryText}>
//           {email_Id}
//          </Text>
//         </View>
//        </View>
//        <View style={styles.spacer} />
//        <View
//         style={{
//          width: "100%",
//          borderBottomWidth: 0.3,
//          borderColor: "grey",
//         }}
//        ></View>
//        <View style={styles.spacer} />

//        <View
//         style={{
//          // flex: 1,
//          flexDirection: "row",
//          // width: "100%",
//         }}
//        >
//         <Feather
//          {...elementProps("Accounts_AgeIcon")}
//          name="user-plus"
//          size={24}
//          style={styles.userDetailsIconView}
//          color="#fff"
//         />
//         <View style={styles.userDetailsTextView}>
//          <Text {...elementProps("Accounts_AgeTitle")} style={styles.secondaryText}>
//           {Globalstrings.age}
//          </Text>
//          <Text {...elementProps("Accounts_YourAge")} style={styles.primaryText}>
//           {userDetails.age}
//          </Text>
//         </View>
//         <View
//          style={{
//           flexDirection: "row-reverse",
//           flex: 1,
//           // backgroundColor: "red",
//           alignSelf: "center",
//          }}
//         >
//          <TouchableOpacity
//           onPress={() => {
//            setEdit(true);
//           }}
//          >
//           <Icon
//            {...elementProps("Accounts_EditIcon")}
//            name="edit"
//            size={24}
//            style={styles.userDetailsIconView}
//            color={PRIMARY}
//           />
//          </TouchableOpacity>
//         </View>
//        </View>

//        <View style={styles.spacer} />
//        <View style={styles.userDetailsMainView}>
//         <Feather
//          {...elementProps("Accounts_GenderIcon")}
//          name="users"
//          size={24}
//          style={styles.userDetailsIconView}
//          color="#fff"
//         />
//         <View style={styles.userDetailsTextView}>
//          <Text {...elementProps("Accounts_GenderTitle")} style={styles.secondaryText}>
//           {Globalstrings.gender}
//          </Text>
//          <Text {...elementProps("Accounts_YourGender")} style={styles.primaryText}>
//           {userDetails.gender}
//          </Text>
//         </View>
//        </View>
//       </View>

//       <Text {...elementProps("Accounts_Language_Title")} style={styles.userSettingsText}>
//        {Globalstrings.SELECTLANGUAGE}
//       </Text>
//       <View style={styles.userSettingsButton}>
//        <Text
//         {...elementProps("Accounts_Language_Sub_Title")}
//         style={styles.userSettingsButtonText}
//        >
//         {Globalstrings.selectLanguage}
//        </Text>
//        <View {...elementProps("selct_language_dropdown1")}>
//         <SelectDropdown
//          renderDropdownIcon={dropdown}
//          data={languageType}
//          defaultButtonText={lang}
//          rowTextStyle={styles.selectDropdownRowTextStyle}
//          dropdownIconPosition="right"
//          buttonTextStyle={styles.dropDownButtonTextStyle}
//          buttonStyle={styles.selectDropdownButtonStyle}
//          onSelect={(selectedItem, index) => {
//           setlanguageFunc(selectedItem, index);
//          }}
//         />
//        </View>
//       </View>

//       {allDevices.length != 0 && (
//        <>
//         {/* firmware Update Settings */}
//         <Text
//          {...elementProps("Accounts_FIRMWAREUPDATESETTINGS")}
//          style={styles.userSettingsText}
//         >
//          {Globalstrings.FIRMWAREUPDATESETTINGS}
//         </Text>
//         <View style={styles.buttonGroupView}>
//          <Pressable
//           style={styles.switchButtonStyle}
//           activeOpacity={0.1}
//           android_ripple={{ color: "#101010", borderless: false }}
//          >
//           <Text
//            {...elementProps("Accounts_FirmwareAutoUpdate")}
//            style={styles.switchButtonTextStyle}
//           >
//            {Globalstrings.firmwareAutoUpdate}
//           </Text>
//           <View style={styles.switchIconViewStyle}>
//            <View {...elementProps("firmwr_toggle_switch")}>
//             <ToggleSwitch
//              onColor={PRIMARY}
//              offColor="#000"
//              size="medium"
//              circleColor="#282828"
//              thumbOnStyle={{ backgroundColor: "#000" }}
//              thumbOffStyle={{ backgroundColor: PRIMARY }}
//              isOn={userDetails?.firmwareAutoUpload}
//              onToggle={(e) => {
//               firmwareAutoUpdateFunc(e);
//              }}
//             />
//            </View>
//           </View>
//          </Pressable>
//         </View>
//        </>
//       )}

//       {/* Remove Admin */}
//       {Admininfo === true && (
//        <>
//         <Text {...elementProps("Accounts_RemoveAdmin")} style={styles.userSettingsText}>
//          {Globalstrings.REMOVEADMIN}
//         </Text>
//         <View style={styles.buttonGroupView}>
//          <Pressable
//           style={styles.discriptionButtonViewStyle}
//           onPress={() => {
//            Set_Removeadmin(true);
//            DialogService.show({
//             model: 3,
//             title: Globalstrings.RemoveAdminProvisioning,
//             desc: Globalstrings.DoYouWantToRemoveYourGeyserAdminProvisioning,
//             but1Text: Globalstrings.no,
//             but2Text: Globalstrings.yes,
//             but2Func: () => remove_admin(),
//            });
//           }}
//           android_ripple={{ color: "#101010", borderless: false }}
//          >
//           <Text
//            {...elementProps("Accounts_RemoveAdmin_Des")}
//            style={styles.discriptionButtonPrimaryText}
//           >
//            {Globalstrings.RemoveAdmin}
//           </Text>
//           <Text
//            {...elementProps("Accounts_RemoveAdmin_Des1")}
//            style={styles.discriptionButtonSecondaryText}
//           >
//            {Globalstrings.AfterRemoveAdminUserCannotUseAdminFeatures}
//           </Text>
//          </Pressable>
//         </View>
//        </>
//       )}

//       <Text {...elementProps("Accounts_DeleteAccount_Title")} style={styles.userSettingsText}>
//        {Globalstrings.DELETEACCOUNT}
//       </Text>
//       <View style={styles.buttonGroupView}>
//        <Pressable
//         style={styles.discriptionButtonViewStyle}
//         onPress={toAlertDeleteAccount}
//         android_ripple={{ color: "#101010", borderless: false }}
//        >
//         <Text
//          {...elementProps("Accounts_DeleteAccount_SubTitle")}
//          style={styles.discriptionButtonPrimaryText}
//         >
//          {Globalstrings.deleteAccount}
//         </Text>
//         <Text
//          {...elementProps("Accounts_DeleteAccount_SubTitle1")}
//          style={styles.discriptionButtonSecondaryText}
//         >
//          {Globalstrings.YourAccountWillBeDeleted}
//         </Text>
//        </Pressable>
//       </View>
//       {CONSOLE && (
//        <>
//         <Text {...elementProps("Accounts_ClearLogs_Ttitle")} style={styles.userSettingsText}>
//          {Globalstrings.clearLogs}
//         </Text>
//         <View style={styles.buttonGroupView}>
//          <Pressable
//           style={styles.discriptionButtonViewStyle}
//           onPress={clear_console}
//           android_ripple={{ color: "#101010", borderless: false }}
//          >
//           <Text
//            {...elementProps("Accounts_ClearLogs_SubTitle")}
//            style={styles.discriptionButtonPrimaryText}
//           >
//            {Globalstrings.clickToClearLogs}
//           </Text>
//          </Pressable>
//         </View>
//        </>
//       )}
//      </>
//     )}
//     {associative_devices.length && HomeAnalyticsPrecision ? (
//      <>
//       {/* firmware Update Settings */}
//       <Text style={styles.userSettingsText}>{"Precision change settings"}</Text>
//       <View style={styles.buttonGroupView}>
//        <Pressable
//         style={styles.switchButtonStyle}
//         activeOpacity={0.1}
//         android_ripple={{ color: "#101010", borderless: false }}
//        >
//         <Text style={styles.switchButtonTextStyle}>{"Precision change"}</Text>
//         <View style={styles.switchIconViewStyle}>
//          <ToggleSwitch
//           onColor={PRIMARY}
//           offColor="#000"
//           size="medium"
//           circleColor="#282828"
//           thumbOnStyle={{ backgroundColor: "#000" }}
//           thumbOffStyle={{ backgroundColor: PRIMARY }}
//           isOn={precisionChange}
//           onToggle={(e) => {
//            setPrecisionValueState(e);
//           }}
//          />
//         </View>
//        </Pressable>
//       </View>
//      </>
//     ) : (
//      <></>
//     )}
//    </ScrollView>
//    <View>
//     <Text
//      style={{
//       color: "white",
//       textAlign: "center",
//       bottom: 20,
//       opacity: 0.5,
//       fontFamily: Button_Text_Font,
//       fontSize: 12,
//      }}
//     >
//      App Version : {currectAppVersion}
//     </Text>
//    </View>
//    {/* {Remove_admin && (
//     <View>
//      <Dialog.Container contentStyle={{ backgroundColor: "#FFFFFF" }} visible={Remove_admin}>
//       <Dialog.Title style={{ color: textColor, fontSize: 18, fontWeight: "bold" }}>
//        {Globalstrings.RemoveAdminProvisioning}
//       </Dialog.Title>
//       <Dialog.Description>
//        <Text style={{ fontSize: 16, color: descriptionColor }}>
//         {Globalstrings.DoYouWantToRemoveYourGeyserAdminProvisioning}
//        </Text>
//       </Dialog.Description>
//       <Dialog.Button label={Globalstrings.no} onPress={() => Set_Removeadmin(false)} />
//       <Dialog.Button label={Globalstrings.yes} onPress={() => remove_admin()} />
//      </Dialog.Container>
//     </View>
//    )} */}
//   </SafeAreaView>
//  );
// };
// const styles = StyleSheet.create({
//  accountscontainer: {
//   flex: 1,
//   marginHorizontal: 3,
//  },
//  spacer: {
//   padding: 10,
//  },
//  profile: {
//   padding: "5%",
//   borderRadius: 25,
//   backgroundColor: "#202020",
//   marginTop: "2%",
//  },
//  userDetailsMainView: {
//   flexDirection: "row",
//   justifyContent: "flex-start",
//  },
//  userDetailsIconView: {
//   paddingRight: 10,
//   alignSelf: "center",
//  },
//  userDetailsTextView: {
//   flexDirection: "column",
//   justifyContent: "flex-start",
//  },
//  userDetailsTextStyle: {
//   flexDirection: "row",
//   justifyContent: "space-between",
//  },
//  userDetailsAdminTextStyle: {
//   color: COLORED_TEXT,
//   fontFamily: "ApercuPro-Medium",
//   // paddingHorizontal:"3%",
//  },
//  primaryText: {
//   fontFamily: "ApercuPro-Medium",
//   fontSize: 15,
//   color: "white",
//  },
//  secondaryText: {
//   fontFamily: "ApercuPro-Medium",
//   fontSize: 13,
//   color: "#fff",
//   opacity: 0.7,
//  },
//  dropDownButtonTextStyle: {
//   textAlign: "left",
//   fontFamily: "ApercuPro-Medium",
//   fontSize: 15,
//   color: "#fff",
//  },
//  userSettingsText: {
//   color: "teal",
//   fontFamily: "ApercuPro-Medium",
//   textAlign: "left",
//   fontSize: 15,
//   left: 15,
//   marginTop: 10,
//  },
//  userSettingsButton: {
//   flexDirection: "row",
//   justifyContent: "space-between",
//   alignItems: "center",
//   padding: "3.5%",
//   borderRadius: 25,
//   backgroundColor: "#202020",
//   margin: 2,
//   marginTop: 10,
//  },
//  userSettingsButtonText: {
//   fontFamily: "ApercuPro-Medium",
//   fontSize: 15,
//   color: "white",
//   width: "40%",
//  },
//  selectDropdownRowTextStyle: {
//   textAlign: "left",
//   fontFamily: "ApercuPro-Medium",
//  },
//  selectDropdownButtonStyle: {
//   borderWidth: 1,
//   borderRadius: 10,
//   borderColor: "rgba(255,255, 255, 0.3)",
//   backgroundColor: "#202020",
//  },
//  buttonGroupView: {
//   flexDirection: "column",
//   borderRadius: 25,
//   backgroundColor: "#202020",
//   margin: 2,
//   marginTop: 10,
//  },
//  switchIconViewStyle: {
//   flexDirection: "row-reverse",
//   alignItems: "flex-end",
//   flex: 1,
//   left: 20,
//   marginHorizontal: 30,
//  },
//  switchButtonStyle: {
//   borderBottomWidth: 0,
//   borderBottomColor: "rgba(255,255,255,0.2)",
//   paddingVertical: 20,
//   color: "grey",
//   flexDirection: "row",
//  },
//  switchButtonTextStyle: {
//   fontFamily: "ApercuPro-Medium",
//   fontSize: 15,
//   color: "white",
//   marginLeft: 15,
//   marginVertical: 5,
//   width: "70%",
//  },
//  discriptionButtonViewStyle: {
//   borderRadius: 25,
//   width: width,
//   paddingVertical: 15,
//   margin: 0,
//   color: "grey",
//  },
//  discriptionButtonPrimaryText: {
//   fontFamily: "ApercuPro-Medium",
//   fontSize: 15,
//   color: "white",
//   marginLeft: 15,
//   marginVertical: 5,
//  },
//  discriptionButtonSecondaryText: {
//   fontFamily: "ApercuPro-Medium",
//   fontSize: 13,
//   color: "#9A9A9B",
//   marginLeft: 15,
//   // marginVertical: 0,
//   bottom: 7,
//   width: width - PADDING * 4 - MARGIN * 4,
//   marginTop: 10,
//  },
// });
// export default Accounts;

//! Close App popup is not required now

{
  /* {closeApp &&
				DialogService.show({
					model: 3,
					title: LocalStrings.exitSmaZer,
					desc: LocalStrings.exitSmaZerDescription,
					but1Text: Globalstrings.cancel,
					but2Text: Globalstrings.exit,
					but2Func: () => closeApplication(setCloseApp),
				})} */
}

// GeyserInfo-------------------------------------------------------

// import {
//   View,
//   Text,
//   TextInput,
//   StyleSheet,
//   Pressable,
//   SafeAreaView,
//   TouchableOpacity,
//   BackHandler,
//   ScrollView,
//  } from "react-native";
//  import Dialog from "react-native-dialog";
//  import React from "react";
//  import { Formik } from "formik";
//  import * as Yup from "yup";
//  import { Picker } from "@react-native-picker/picker";
//  import { useState, useEffect } from "react";
//  import { toastShow } from "../Application_Configuration_Modules/screenComponents/All_toast";
//  import { AuthContext } from "../Store/context";
//  import { device_details_update_api } from "../Application_Configuration_Modules/api/auth/http_api";
//  import AsyncStorage from "@react-native-async-storage/async-storage";
//  import { offline_replace_storage } from "../Application_Configuration_Modules/commonFunctions/offlineBuffer";
//  import SelectDropdown from "react-native-select-dropdown";
//  import Entypo from "react-native-vector-icons/Entypo";
//  import { COLOR_1, COLOR_2, PRIMARY, SECONDARY_COLOR, text_color } from "../config/theme";
//  import withPreventDoubleClick from "../Application_Configuration_Modules/commonScreen/withPreventDoubleClick";
//  import Globalstrings from "../Application_Configuration_Modules/Localisation/Localisation";
//  import LinearGradient from "react-native-linear-gradient";
//  import LocalStrings from "../config/localization";
//  import { Capacity_Range, Room_Size } from "../constants";
//  import { MODULE_NUMBER } from "../Application_Configuration_Modules/commonConfiguration/commonConstants";
//  import { elementProps } from "../helper/elementid";
//  import DialogService from "../Application_Configuration_Modules/Component_Layer/DialogBox/popUpClass";

//  const PressableEx = withPreventDoubleClick(TouchableOpacity);
//  var BrandName = [
//   "+ Add a new field",
//   "Carrier",
//   "Godrej",
//   "Haier",
//   "Kenstar",
//   "LG",
//   "Mitsubishi",
//   "Onida",
//   "Samsung",
//   "Blue Star",
//   "Voltas",
//   "Videocon",
//   "Hitachi",
//   "Daikin",
//   "Panasonic",
//   "Whirlpool",
//  ];

//  const GeyserInfo = (props) => {
//   let deviceIndex = props.deviceIndex;
//   const [updateAssociative, setUpdateAssociative] = useState(props.associativeDevices);
//   const [add_NewBrand, setAdd_NewBrand] = useState(false);
//   const [updateDevIndex, setUpdateDevIndex] = useState(props.deviceIndex);
//   const [brandPicker, setBrandPicker] = useState("Select Brand");

//   const NameRexExp = /^[a-zA-Z0-9]([._-](?![._-])|[a-zA-Z0-9]){1,20}[a-zA-Z0-9]$/;
//   const modelRexExp = /^[A-Za-z0-9 ]+$/;
//   const DeviceEditValidation = Yup.object().shape({
//    DeviceName: Yup.string()
//     .trim()
//     .required(Globalstrings.deviceNameRequired)
//     .max(17, Globalstrings.deviceNameMaxChar)
//     .min(3, Globalstrings.deviceMinChar)
//     .matches(NameRexExp, Globalstrings.deviceNameMustBe),
//    ModelName: Yup.string()
//     .matches(modelRexExp, Globalstrings.selectModelName)
//     .max(20, Globalstrings.modelNameMaxChar),

//    capacity: Yup.string()
//     .transform((originalValue, originalObject) => {
//      // Replace commas with dots to allow both formats (e.g., "1,234" and "1.234")
//      const processedValue = originalValue.replace(",", ".");
//      return processedValue;
//     })
//     .matches(/^\d+(\.\d{1,2})?$/, "Invalid number")
//     .typeError("Invalid number")
//     .test(
//      "is-between-0-and-5",
//      Globalstrings.formatString(
//       Globalstrings.capacityRangevalue,
//       Capacity_Range.min_capacity,
//       Capacity_Range.max_capacity
//      ),
//      (value) => {
//       const numericValue = parseFloat(value);
//       if (value) {
//        return (
//         numericValue >= Capacity_Range.min_capacity &&
//         numericValue <= Capacity_Range.max_capacity
//        );
//       } else {
//        return true;
//       }
//      }
//     ),
//   });
//   const goBack1 = () => {
//    props.showUpdate();
//    return true;
//   };
//   useEffect(() => {
//    const backHandler = BackHandler.addEventListener("hardwareBackPress", goBack1);
//    return () => {
//     backHandler.remove();
//    };
//   }, []);

//   const deviceDetailsEditFun = async (edited_details) => {
//    edited_details.ModelName = edited_details?.ModelName?.trim();
//    edited_details.ModelName = edited_details?.ModelName?.replace(/ +/g, " ");
//    var edit_data = {
//     DeviceName: edited_details?.DeviceName?.trim(),
//     BrandName: edited_details?.BrandName,
//     ModelName: edited_details?.ModelName,
//     capacity: edited_details?.capacity,
//     room_size: edited_details?.room_size,
//    };
//    var deviceDetailAPI_data = {
//     brand_name: edit_data.BrandName,
//     model_name: edit_data.ModelName,
//     capacity: edit_data.capacity,
//     room_size: edit_data.room_size,
//     serial_no: updateAssociative[updateDevIndex].serial_no,
//     name: edit_data.DeviceName,
//    };

//    // saveConsole("device details data ==>", deviceDetailAPI_data);
//    // var { frame } = await device_name_set(edit_data.DeviceName);
//    // saveConsole("Device name and Capacity frame sending ", frame);
//    // sendMessage(frame, updateAssociative[updateDevIndex].serial_no);
//    // props.isloading(true);
//    // saveConsole(
//    //  LOG_TYPE[0],
//    //  CONSOLE_MODE[3],
//    //  MODULE_NUMBER[10] + "14",
//    //  "SEND " + `API_ID: ${7} ` + `Data: ${deviceDetailAPI_data}`
//    // );
//    device_details_update_api(deviceDetailAPI_data, MODULE_NUMBER[10] + "14")
//     .then(async (response) => {
//      // saveConsole(
//      //  LOG_TYPE[0],
//      //  CONSOLE_MODE[3],
//      //  MODULE_NUMBER[10] + "15",
//      //  "RECV " + `API_ID: ${7} ` + `Data: ${response}`
//      // );
//      if (response) {
//       //  saveConsole("EDIT API function | Edited ", response);
//       toastShow(Globalstrings.DeviceDetailsUpdated);
//      } else {
//       await offline_replace_storage({
//        data: deviceDetailAPI_data,
//        id: 4,
//       });
//       // setDeviceDetails(deviceDetailAPI_data);

//      }
//     })
//     .catch(async (err) => {

//      // setDeviceDetails(deviceDetailAPI_data);

//      await offline_replace_storage({ data: deviceDetailAPI_data, id: 4 });
//      toastShow(Globalstrings.DeviceDetailsUpdatedLocally);
//      // saveConsole(
//      //  LOG_TYPE[2],
//      //  CONSOLE_MODE[3],
//      //  MODULE_NUMBER[10] + "16",
//      //  "RECV " + `API_ID: ${7} ` + `Data: ${err}`
//      // );
//     });
//    props.dataSave(edit_data);
//    // setPlaceholders(edit_data);

//    // let details = updateAssociative;
//    // details[deviceIndex].device_name = edit_data.DeviceName;
//    // details[deviceIndex].deviceDetails = deviceDetails_editedData;
//
//   };
//   const Device_name_Duplication_Check = (edited_details) => {
//    // saveConsole("edited_details data", edited_details);
//    if (updateAssociative[updateDevIndex].connection) {
//     // if(getAuthStatus(updateAssociative[updateDevIndex].device_Id)){
//     var All_Device = [...updateAssociative];
//     if (All_Device.length <= 1 && All_Device.length) {
//      // saveConsole("Only one device found in that", edited_details);
//      deviceDetailsEditFun(edited_details);
//     } else {
//      var deviceName_exists_Check = All_Device.findIndex(
//       (ele) =>
//        ele.serial_no != updateAssociative[updateDevIndex].serial_no &&
//        ele.name == edited_details?.DeviceName.trim()
//      );
//      // saveConsole(
//      //  "deviceName_exists_Check =====>",
//      //  deviceName_exists_Check,
//      //  updateAssociative[updateDevIndex].serial_no
//      // );
//      if (deviceName_exists_Check == -1) {
//       deviceDetailsEditFun(edited_details);
//      } else {
//       toastShow(Globalstrings.enteredAlreadyExistedDeviceName);
//      }
//     }
//     // }else{
//     //   toastShow("Verification not done, Please try again later")
//     // }
//    } else {
//     toastShow(Globalstrings.plsConnectWithDevice);
//    }
//   };
//   const dropdown = () => {
//    return (
//     <View>
//      <Entypo name="chevron-small-down" size={18} color={PRIMARY} />
//     </View>
//    );
//   };

//   return (
//    <SafeAreaView>
//     <View>
//      <Formik
//       initialValues={{
//        DeviceName: updateAssociative[deviceIndex]?.name,
//        BrandName: updateAssociative[deviceIndex]?.brand_name,
//        capacity: updateAssociative[deviceIndex]?.capacity,
//        ModelName: updateAssociative[deviceIndex]?.model_name,
//        room_size: updateAssociative[deviceIndex]?.room_size,
//       }}
//       enableReinitialize={false}
//       validationSchema={DeviceEditValidation}
//       onSubmit={Device_name_Duplication_Check}
//      >
//       {({ handleChange, handleSubmit, setFieldValue, touched, values, errors }) => (
//        <View style={{ flexDirection: "column", paddingHorizontal: "5%" }}>
//         <View style={{ paddingVertical: "2%" }}>
//          <View>
//           <View>
//            {/* <Dialog.Container
//             contentStyle={{ backgroundColor: "#FFFFFF" }}
//             visible={add_NewBrand}
//            >
//             <Dialog.Description>
//              <Text
//               style={{
//                fontSize: 16,
//                color: descriptionColor,
//                fontFamily: "ApercuPro-Regular",
//               }}
//              >
//               {"Type your brand name"}
//              </Text>
//             </Dialog.Description>
//             <Dialog.Input
//              name="info"
//              placeholder={"Type Here"}
//              keyboardType="ascii-capable"
//              style={{
//               color: infoColor,
//               fontFamily: "OpenSans-Regular",
//               paddingLeft: "5%",
//              }}
//              value={brandPicker}
//              onChangeText={(tcnum) => {
//               setBrandPicker(tcnum);
//              }}
//             ></Dialog.Input>
//             <Dialog.Button
//              style={{ fontFamily: "ApercuPro-Medium" }}
//              label={Globalstrings.cancel}
//              onPress={() => {
//               setAdd_NewBrand(false);
//               // setBrandPicker("");
//               // setViewTcAlert(false)
//              }}
//             />
//             <Dialog.Button
//              style={{ fontFamily: "ApercuPro-Medium" }}
//              label={"create"}
//              onPress={() => {
//               setFieldValue("BrandName", brandPicker);
//               setBrandPicker(brandPicker);
//               setAdd_NewBrand(false);
//              }}
//             />
//            </Dialog.Container> */}
//           </View>

//           <Text {...elementProps("EditDevice_Device_Name")} style={styles.fieldTitle}>
//            {LocalStrings.deviceName}
//           </Text>
//           <TextInput
//            {...elementProps("EditDevice_YourDevice")}
//            style={styles.TextInput}
//            placeholder={
//             updateAssociative[deviceIndex]?.name
//              ? updateAssociative[deviceIndex]?.name
//              : "Enter a device name"
//            }
//            placeholderTextColor="grey"
//            defaultValue={updateAssociative[deviceIndex]?.name}
//            onChangeText={handleChange("DeviceName")}
//            editable={true}
//            autoCorrect={false}
//           />
//           <Text style={styles.formErrorText}>{touched.DeviceName && errors.DeviceName}</Text>
//          </View>
//         </View>

//         <View {...elementProps("Edit_brand_name_box")} style={{ width: "100%" }}>
//          <Text {...elementProps("EditDevice_Brand_Name1")} style={styles.fieldTitle}>
//           {Globalstrings.brandName}
//          </Text>
//          <View {...elementProps("EditDevice_dropdwn1")}>
//           <SelectDropdown
//            {...elementProps("EditDevice_Select_Brand1")}
//            renderDropdownIcon={dropdown}
//            defaultButtonText={
//             updateAssociative[deviceIndex]?.brand_name == ""
//              ? Globalstrings.selectBrand
//              : updateAssociative[deviceIndex]?.brand_name
//            }
//            defaultValue={brandPicker}
//            rowTextStyle={styles.dropdownTextStyle}
//            dropdownIconPosition="right"
//            buttonTextStyle={styles.ButtonTextStyle}
//            search={true}
//            buttonStyle={{
//             width: "100%",
//             borderRadius: 10,
//             borderWidth: 1,
//             borderColor: "rgba(255,255, 255, 0.3)",
//             backgroundColor: SECONDARY_COLOR,
//            }}
//            data={BrandName}
//            searchPlaceHolder="Search a brand name"
//            searchPlaceHolderColor="#7d857f"
//            onSelect={(selectedItem, index) => {
//             // setModelPicker(model[index][0])
//             // })
//             if (index == 0) {
//              setAdd_NewBrand(true);
//              DialogService.show({
//               model: 4,
//               title: "Add Brand",
//               desc: "Type your brand name",
//               input2Plac: "Type here",
//               input2Value: brandPicker,
//               but1Text: "Cancel",
//               but2Text: "CREATE",

//               but1Func: () => {},
//               but2Func: (brandPicker) => {
//                setFieldValue("BrandName", brandPicker);
//                setBrandPicker(brandPicker);
//                setAdd_NewBrand(false);
//               },
//              });
//              setBrandPicker("");
//             } else {
//              setFieldValue("BrandName", selectedItem);
//              setBrandPicker(selectedItem);

//             }
//            }}
//            buttonTextAfterSelection={(selectedItem, index) => {
//             return index == 0 ? brandPicker : selectedItem;
//             // return selectedItem;
//            }}
//            rowTextForSelection={(item, index) => {
//             return item;
//            }}
//           />
//          </View>
//         </View>

//         <Text style={styles.formErrorText}>{touched.BrandName && errors.BrandName}</Text>

//         <View style={{ width: "100%" }}>
//          <Text {...elementProps("EditDevice_Model_Name")} style={styles.fieldTitle}>
//           {Globalstrings.modelName}
//          </Text>
//          <TextInput
//           {...elementProps("Edit_devc_model_name")}
//           style={styles.TextInput}
//           // defaultValue="Model name"
//           //  placeholder={
//           //   updateAssociative[deviceIndex]?.model_name == "" ? Globalstrings.modelName : ""
//           //  }
//           placeholder={Globalstrings.acModelNameplaceholder}
//           placeholderTextColor="grey"
//           defaultValue={updateAssociative[deviceIndex]?.model_name}
//           onChangeText={handleChange("ModelName")}
//           editable={true}
//           autoCorrect={false}
//           spellCheck={false}
//          />
//         </View>
//         <Text style={styles.formErrorText}>{touched.ModelName && errors.ModelName}</Text>
//         <View style={{ width: "100%" }}>
//          <Text {...elementProps("EditDevice_Capacity")} style={styles.fieldTitle}>
//           {Globalstrings.capacity}
//          </Text>
//          <TextInput
//           {...elementProps("EditDevice_Capacity_Input")}
//           style={styles.TextInput}
//           placeholder={Globalstrings.enteracapacityinton}
//           defaultValue={
//            updateAssociative[deviceIndex]?.capacity
//             ? updateAssociative[deviceIndex]?.capacity + ""
//             : ""
//           }
//           placeholderTextColor={"grey"}
//           keyboardType="numeric"
//           onChangeText={handleChange("capacity")}
//          />
//          {errors.capacity && touched.capacity && (
//           <Text style={styles.formErrorText}>{errors.capacity}</Text>
//          )}
//         </View>

//         <View style={{ paddingTop: "4%", width: "100%" }}>
//          <Text {...elementProps("EditDevice_RoomSize")} style={styles.fieldTitle}>
//           {Globalstrings.roomSize}
//          </Text>
//          <View {...elementProps("RoomSize_SelectDropdown0")}>
//           <SelectDropdown
//            {...elementProps("RoomSize_SelectDropdown1")}
//            renderDropdownIcon={dropdown}
//            defaultButtonText={
//             updateAssociative[deviceIndex]?.room_size == ""
//              ? Globalstrings.selectroomsize
//              : updateAssociative[deviceIndex]?.room_size
//            }
//            defaultValue={updateAssociative[deviceIndex].room_size}
//            rowTextStyle={styles.dropdownTextStyle}
//            dropdownIconPosition="right"
//            buttonTextStyle={styles.ButtonTextStyle}
//            buttonStyle={{
//             width: "100%",
//             borderRadius: 10,
//             borderWidth: 1,
//             borderColor: "rgba(255,255, 255, 0.3)",
//             backgroundColor: SECONDARY_COLOR,
//            }}
//            data={Room_Size}
//            onSelect={(selectedItem, index) => {
//             setFieldValue("room_size", selectedItem);
//            }}
//           />
//          </View>
//         </View>

//         <Text style={styles.formErrorText}>{touched.room_size && errors.room_size}</Text>

//         <View style={styles.HorizontalButtonStyle}>
//          <PressableEx
//           style={styles.SecondaryButton}
//           onPress={() => {
//            props.dataCancel();
//           }}
//           {...elementProps("EditDevice_Cancel_Button")}
//          >
//           <Text
//            {...elementProps("EditDevice_Cancel_ButtonText")}
//            style={styles.SecondaryButtonText}
//           >
//            {Globalstrings.cancel}
//           </Text>
//          </PressableEx>
//          <PressableEx
//           // style={styles.PrimaryButton}
//           onPress={handleSubmit}
//           {...elementProps("EditDevice_Save_Button")}
//          >
//           <LinearGradient
//            // start={{ x: 0, y: 0 }}
//            // end={{ x: 1, y: 1 }}
//            colors={[COLOR_1, COLOR_2]}
//            style={styles.PrimaryButton}
//           >
//            <Text
//             {...elementProps("EditDevice_Save_ButtonText")}
//             style={styles.PrimaryButtonText}
//            >
//             {Globalstrings.save}
//            </Text>
//           </LinearGradient>
//          </PressableEx>
//         </View>
//        </View>
//       )}
//      </Formik>
//     </View>
//    </SafeAreaView>
//   );
//  };
//  const styles = StyleSheet.create({
//   TextInput: {
//    color: "#fff",
//    borderWidth: 1,
//    borderColor: "rgba(255,255, 255, 0.3)",
//    borderRadius: 10,
//    fontFamily: "ApercuPro-Medium",
//    fontSize: 15,
//    paddingVertical: "4%",
//    paddingHorizontal: 15,
//    backgroundColor: SECONDARY_COLOR,
//   },
//   formErrorText: {
//    fontFamily: "ApercuPro-Medium",
//    fontSize: 13,
//    color: "#d64045",
//    textAlign: "left",
//    paddingLeft: "5%",
//   },
//   pickerStyle: {
//    borderWidth: 1,
//    borderColor: "rgba(255,255, 255, 0.3)",
//    color: "#fff",
//    borderRadius: 10,
//    fontFamily: "ApercuPro-Medium",
//    fontSize: 15,
//    paddingHorizontal: 10,
//    backgroundColor: SECONDARY_COLOR,
//   },
//   PrimaryButtonText: {
//    fontFamily: "ApercuPro-Medium",
//    fontSize: 15,
//    color: text_color,
//   },
//   PrimaryButton: {
//    backgroundColor: PRIMARY,
//    height: 50,
//    color: "#fff",
//    marginHorizontal: 20,
//    borderRadius: 35,
//    alignItems: "center",
//    justifyContent: "center",
//    paddingHorizontal: 40,
//    marginVertical: 20,
//    paddingVertical: 10,
//   },
//   dropdownPickerText: {
//    textAlign: "left",
//    fontFamily: "ApercuPro-Medium",
//    fontSize: 15,
//    fontWeight: "bold",
//    flexDirection: "column",
//    // justifyContent: "space-evenly",
//    color: "black",
//   },

//   SecondaryButtonText: {
//    fontFamily: "ApercuPro-Medium",
//    fontSize: 15,
//    color: text_color,
//   },
//   SecondaryButton: {
//    height: 50,
//    color: PRIMARY,
//    marginHorizontal: 20,
//    borderRadius: 35,
//    borderColor: PRIMARY,
//    borderWidth: 1,
//    alignItems: "center",
//    justifyContent: "center",
//    paddingHorizontal: 40,
//    marginVertical: 20,
//    paddingVertical: 10,
//   },
//   HorizontalButtonStyle: {
//    paddingVertical: 10,
//    flexDirection: "row",
//    justifyContent: "space-around",
//    color: "white",
//   },

//   dropdownTextStyle: {
//    textAlign: "left",
//    fontFamily: "ApercuPro-Medium",
//    fontSize: 15,
//    fontWeight: "bold",
//    flexDirection: "column",
//    justifyContent: "space-evenly",
//    color: "black",
//   },
//   ButtonTextStyle: {
//    textAlign: "left",
//    fontFamily: "ApercuPro-Medium",
//    fontSize: 15,
//    // fontWeight: "bold",
//    flexDirection: "column",
//    justifyContent: "space-evenly",
//    color: "#fff",
//   },
//   fieldTitle: {
//    fontSize: 15,
//    color: "#C0C0C0",
//    paddingLeft: "2%",
//    paddingBottom: "1%",
//    fontFamily: "ApercuPro-Regular",
//   },
//  });
//  export default GeyserInfo;

// geyserinfo backlog --------------------------------------------------------

// saveConsole("device details data ==>", deviceDetailAPI_data);
// var { frame } = await device_name_set(edit_data.DeviceName);
// saveConsole("Device name and Capacity frame sending ", frame);
// sendMessage(frame, updateAssociative[updateDevIndex].serial_no);
// props.isloading(true);
// saveConsole(
//  LOG_TYPE[0],
//  CONSOLE_MODE[3],
//  MODULE_NUMBER[10] + "14",
//  "SEND " + `API_ID: ${7} ` + `Data: ${deviceDetailAPI_data}`
// );

// AddDevice.js page ------------------------------------------------------------------------------------------------------------------

// import React, { Component, useState, useEffect, useCallback } from "react";
// import {
//  View,
//  Alert,
//  Text,
//  TextInput,
//  Dimensions,
//  StyleSheet,
//  TouchableOpacity,
//  SafeAreaView,
//  ScrollView,
//  Keyboard,
//  Pressable,
//  Switch,
//  BackHandler,
//  ActivityIndicator,
// } from "react-native";
// import LinearGradient from "react-native-linear-gradient";
// import { Picker } from "@react-native-picker/picker";
// // import { useState, useEffect } from 'react';
// import { Formik, Field, Form } from "formik";
// import * as Yup from "yup";
// import Dialog from "react-native-dialog";
// import { AuthContext } from "../Store/context";
// import {
//  getBluetoothId,
//  getConnectionSuccess,
//  getcrediantial,
//  getDeviceIp,
//  getFactoryDefault,
//  getRouterIp,
//  setBluetoothId,
//  setConnectionSuccess,
//  setDeviceIp,
//  setFactoryDefault,
//  setRouterIp,
//  device_config_availbilty,
//  getselectedDevice,
//  getAllDeviceList,
// } from "../Application_Configuration_Modules/pojoFile/common_pojo";
// import LottieView from "lottie-react-native";
// import LocalStrings from "../config/localization";
// import DebounceButton from "./DebounceButton";
// import { deviceConfig } from "../Application_Configuration_Modules/commonFunctions/functionJson";
// import { StackActions } from "@react-navigation/native";
// import {
//  device_Specific_details,
//  device_details_overall_editAPI,
//  device_details_update_api,
// } from "../Application_Configuration_Modules/api/auth/http_api";
// import SelectDropdown from "react-native-select-dropdown";
// import Entypo from "react-native-vector-icons/Entypo";
// import {
//  BUTTON_BACKGROUND_COLOR,
//  BUTTON_TEXT_COLOR,
//  COLOR_1,
//  COLOR_2,
//  PRIMARY,
//  PRIMARY_COLOR,
//  SECONDARY_COLOR,
//  descriptionColor,
//  isDarkMode,
// } from "../config/theme";

// import withPreventDoubleClick from "../Application_Configuration_Modules/commonScreen/withPreventDoubleClick";
// import { saveConsole } from "../Application_Configuration_Modules/applicationLog/console";
// import {
//  Capacity_Range,
//  Default_Duration_OFF,
//  Default_Duration_ON,
//  Default_HighTemperature,
//  Default_Infinity_Toggle,
//  Default_LowTemperature,
//  PRODUCT_TYPE,
//  Room_Size,
// } from "../constants";
// import EventEmitter from "react-native-eventemitter";
// import {
//  offline_buffer_storage,
//  offline_replace_storage,
// } from "../Application_Configuration_Modules/commonFunctions/offlineBuffer.js";
// import { toastShow } from "../Application_Configuration_Modules/screenComponents/All_toast";
// import Globalstrings from "../Application_Configuration_Modules/Localisation/Localisation";
// import {
//  CONSOLE_MODE,
//  LOG_TYPE,
//  MODULE_NUMBER,
// } from "../Application_Configuration_Modules/commonConfiguration/commonConstants";
// import { elementProps } from "../helper/elementid";
// import DialogService from "../Application_Configuration_Modules/Component_Layer/DialogBox/popUpClass.js";

// const PressableEx = withPreventDoubleClick(TouchableOpacity);

// const NameRexExp = /^[a-zA-Z0-9]([._-](?![._-])|[a-zA-Z0-9]){1,20}[a-zA-Z0-9]$/;
// //const MobileExp = /^([a-zA-Z0-9_ \-]+)$/;
// // const modelRexExp = /^[a-zA-Z0-9]([._-](?![._-])|[a-zA-Z0-9]){0,20}[a-zA-Z0-9]$/;
// const modelRexExp = /^[A-Za-z0-9 ]+$/;
// const RegistrationvalidationSchema = Yup.object().shape({
//  DeviceName: Yup.string()
//   .trim()
//   .required(Globalstrings.deviceNameRequired)
//   .min(3, Globalstrings.deviceMinChar)
//   .required(Globalstrings.deviceNameEmpty)
//   .max(17, Globalstrings.deviceNameMaxChar)
//   .matches(NameRexExp, Globalstrings.deviceNameMustBe),
//  ModelName: Yup.string()
//   // .min(0,"model name minimum more than 3 character")
//   .matches(modelRexExp, Globalstrings.selectModelName)
//   .max(20, Globalstrings.modelNameMaxChar),
//  capacity: Yup.string()
//   .transform((originalValue, originalObject) => {
//    // Replace commas with dots to allow both formats (e.g., "1,234" and "1.234")
//    const processedValue = originalValue.replace(",", ".");
//    return processedValue;
//   })
//   .matches(/^\d+(\.\d{1,2})?$/, "Invalid number")
//   .typeError("Invalid number")
//   .test(
//    "is-between-0-and-5",
//    Globalstrings.formatString(
//     Globalstrings.capacityRangevalue,
//     Capacity_Range.min_capacity,
//     Capacity_Range.max_capacity
//    ),
//    (value) => {
//     const numericValue = parseFloat(value);
//     if (value) {
//      return (
//       numericValue >= Capacity_Range.min_capacity &&
//       numericValue <= Capacity_Range.max_capacity
//      );
//     } else {
//      return true;
//     }
//    }
//   ),
//  // brandpicker: Yup.number().moreThan(0, Globalstrings.selectBrandName),
//  // modalpicker: Yup.number().moreThan(0, Globalstrings.selectModelName),
//  // capacitypicker: Yup.number().moreThan(0, Globalstrings.selectCapacity),
// });
// const AddDevices = ({ route, navigation }) => {
//  saveConsole(
//   LOG_TYPE[0],
//   CONSOLE_MODE[6],
//   MODULE_NUMBER[10] + "17",
//   `Data: ${JSON.stringify(route?.params)}`
//  );
//  //  saveConsole("add device page route", route);
//  var Default_Device_Name = route?.params?.params?.name;
//  // var Device_serial_No = route?.params?.params?.serial_no;
//  var Device_serial_No = {
//   serial_no: route?.params?.params?.serial_no,
//  };
//  var serial = getFactoryDefault();
//  var device_config = device_config_availbilty();

//  //  saveConsole("device config availability in addnewDevice", device_config);
//  var device_internet = getConnectionSuccess();
//  var router_ip = getRouterIp();
//  var device_ip = getDeviceIp();
//  var Bluetooth_ip = getBluetoothId();
//  var router = getcrediantial();
//  var auth_not_done;
//  const {
//   loginState,
//   signOut,
//   setOnOFFStatus,
//   testDevice,
//   EmailId,
//   setDevice,
//   deviceStateUpdate,
//  } = React.useContext(AuthContext);
//  const { MobileNumber, UserName, _id } =
//   loginState.userToken == ""
//    ? loginState.guestDetails
//      ? loginState.guestDetails
//      : {}
//    : loginState.userDetails
//    ? loginState.userDetails
//    : {};
//  const { associative_devices, userDetails } = loginState;
//  const [brandPicker, setBrandPicker] = useState("Select Brand");
//  const [DeviceInfoDetails, setDeviceInfoDetails] = useState({
//   modelPicker: "",
//   capacity: "",
//   room_size: "",
//   auto_onoff_enable: false,
//   sch_ovr_auto_onoff: false,
//   high_temp_thrs: 28,
//   low_temp_thrs: 24,
//  });
//  const [modelPicker, setModelPicker] = useState("");
//  // const [capacityPicker, setcapacityPicker] = useState("Select Capacity");
//  // const [allDevices, setAllDevices] = useState(associative_devices);
//  const [modelIndex, setModelIndex] = useState(0);
//  // const [selectedDeviceIndex, setSelectedDeviceIndex] = useState(0);
//  const [isLoading, setIsLoading] = useState(true);
//  const [Isapicall, setIsapicall] = useState(false);
//  const [add_NewBrand, setAdd_NewBrand] = useState(false);

//
//  var BrandName = [
//   "+ Add a new field",
//   "Carrier",
//   "Godrej",
//   "Haier",
//   "Kenstar",
//   "LG",
//   "Mitsubishi",
//   "Onida",
//   "Samsung",
//   "Blue Star",
//   "Voltas",
//   "Videocon",
//   "Hitachi",
//   "Daikin",
//   "Panasonic",
//   "Whirlpool",
//  ];

//  var priority = {};
//  if (router_ip != "0") {
//   priority[0] = "rtr";
//   priority[1] = "ble";
//  } else {
//   priority[0] = "ble";
//   priority[1] = "ap";
//  }

//  let productTypeinString = serial.hardware_type;
//  productTypeinString = productTypeinString.toString();
//  var data = {
//   id: _id,
//   cur_firm_vrs: serial.cur_firm_vrs,
//   hw_vrs: serial.hw_vrs,
//   product_type: productTypeinString,
//   serial_no: serial.serial_no,
//   name: Default_Device_Name,
//   is_admin: false,
//   brand_name: brandPicker == "Select Brand" ? "" : brandPicker,
//   model_name: "",
//   capacity: "",
//   room_size: "",
//   device_internet: device_internet,
//   max_alaram_supported: device_config?.max_alaram_supported
//    ? device_config?.max_alaram_supported
//    : 0,
//   device_OTA_State: 0,
//   update_Status: "NotUpdated",
//   svr_ota: false,
//   router_ssid: router.ssid,
//   router_mac: router.mac_addr,
//   brand_name: brandPicker == "Select Brand" ? "" : brandPicker,
//   model_name: "",
//   capacity: "",
//   room_size: "",
//   // hot_water_beyond_limitation: true,
//   // malfun_notify_recovery: false,
//   // hot_water_ready_notify:false,
//   low_temp_thrs: DeviceInfoDetails.low_temp_thrs,
//   high_temp_thrs: DeviceInfoDetails.high_temp_thrs,
//   auto_onoff_enable: DeviceInfoDetails.auto_onoff_enable,
//   sch_ovr_auto_onoff: DeviceInfoDetails.sch_ovr_auto_onoff,
//   dev_led_quiet_mode: false,
//   build_number: serial?.build_number,
//  };
//  // var capacity = ["5", "10", "15", "20", "25", "30", "Others"];

//  const dropdown = () => {
//   return (
//    <View>
//     <Entypo name="chevron-small-down" size={18} color={PRIMARY} />
//    </View>
//   );
//  };

//  const deviceDetailsApiFunc = async (deviceDetailsAPI_Input) => {
//   // saveConsole(
//   //  "device_details_update_api input data ==> 11111111111111111 ",
//   //  deviceDetailsAPI_Input
//   // );
//   // saveConsole(
//   //  LOG_TYPE[0],
//   //  CONSOLE_MODE[3],
//   //  MODULE_NUMBER[8] + "3",
//   //  "SEND " + `API_ID: ${7} ` + `Data: ${deviceDetailsAPI_Input}`
//   // );
//   device_details_update_api(deviceDetailsAPI_Input, MODULE_NUMBER[10] + "3")
//    .then(async (response) => {
//     // saveConsole(
//     //  LOG_TYPE[0],
//     //  CONSOLE_MODE[3],
//     //  MODULE_NUMBER[8] + "4",
//     //  "RECV " + `API_ID: ${7} ` + `Data: ${response}`
//     // );
//     // saveConsole(
//     //  "deviceDetailsApiFunc func Edited device details API response  ==> ",
//     //  response
//     // );
//     setIsapicall(false);
//     if (response.status == "success") {
//      toastShow(Globalstrings.deviceDetailsUpdated);
//      navigation.navigate("UserConfig", data);
//
//     } else if (response.status_code == 1001) {
//      navigation.navigate("UserConfig", data);
//      // serialNumberUnauthorisedByServer(data?.serial_no);
//      saveConsole(
//       infoLog,
//       fileName,
//       "serialNumberUnauthorisedByServer called by API ",
//       data?.serial_no
//      );
//     } else {
//      api_buffer_storage({ data: data, id: 5 });
//     }
//    })
//    .catch(async (err) => {
//     setIsapicall(false);
//     navigation.navigate("UserConfig", data);
//     await offline_replace_storage({
//      data: deviceDetailsAPI_Input,
//      id: 4,
//     });
//     // saveConsole(
//     //  LOG_TYPE[2],
//     //  CONSOLE_MODE[3],
//     //  MODULE_NUMBER[8] + "5",
//     //  "RECV " + `API_ID: ${7} ` + `Data: ${response}`
//     // );
//     // saveConsole("Device details updated failed", err);
//    });
//  };

//  const onSubmit = async (e) => {
//   setIsapicall(true);
//   let index = associative_devices.findIndex(
//    (asso_device) => asso_device.serial_no == serial?.serial_no
//   );
//   // saveConsole("AddDevice comp OnSubmit func ==> 111111111111111111111111", e);
//   data.name = e.DeviceName.trim();
//   e.ModelName = e.ModelName.trim();
//   e.ModelName = e.ModelName?.replace(/ +/g, " ");
//   data.model_name = e.ModelName;
//   data["brand_name"] = brandPicker;
//   data.capacity = e.capacity;
//   data.room_size = e.room_size;
//   data["capacity"] = e.capacity;
//   data["room_size"] = e.room_size;

//   // saveConsole(
//   //  "add device data onSubmit func to user config page ==> 222222222222222222",
//   //  serial,
//   //  data
//   // );
//   var All_Device = [...associative_devices];
//   saveConsole(
//    LOG_TYPE[0],
//    CONSOLE_MODE[6],
//    MODULE_NUMBER[10] + "2",
//    `Data: ${JSON.stringify(All_Device)}`
//   );
//   // saveConsole("All_Device in add device page 3333333333333333333", All_Device);
//   var temp_data = {
//    age: userDetails.age,
//    gender: userDetails.gender,
//    serial_no: All_Device[index]?.serial_no,
//    latitude: All_Device[index]?.latitude,
//    longitude: All_Device[index]?.longitude,
//    brand_name: data.brand_name,
//    model_name: data.model_name,
//    capacity: data.capacity,
//    name: data.name,
//    room_size: data.room_size,
//   };
//   if (All_Device.length <= 1 && All_Device.length) {
//    var deviceDetailsAPI_Input = {
//     brand_name: data.brand_name == "Select Brand" ? "" : data.brand_name,
//     model_name: data.model_name,
//     capacity: data.capacity,
//     room_size: data.room_size,
//     // heating_dur_usg_limit: on_duration,
//     // inverse_schedule_dur: off_duration,
//     // low_temp_thrs: e.low_temp_thrs,
//     // high_temp_thrs: e.high_temp_thrs,
//     // auto_onoff_enable: e.auto_onoff_enable,
//     // sch_ovr_auto_onoff: e.sch_ovr_auto_onoff,
//     // proper_volt_thrsh: 180,
//     // low_volt_thrs: 160,
//     serial_no: data.serial_no,
//     name: data?.name,
//    };

//    deviceDetailsApiFunc(deviceDetailsAPI_Input);
//    // navigation.navigate("UserConfig", data);
//   } else {
//    //  saveConsole("Checking serial number match 4444444444444444", serial.serial_no);
//    var deviceName_exists_Check = All_Device.findIndex(
//     (ele) => ele.serial_no != serial.serial_no && ele.name == e.DeviceName.trim()
//    );
//    //  saveConsole("deviceName_exists_Check ===> 5555555555555555", deviceName_exists_Check);
//    if (deviceName_exists_Check == -1) {
//     // saveConsole("data passing to userconfig page 66666666666666", data);
//     // add one api here
//     var deviceDetailsAPI_Input = {
//      brand_name: data.brand_name == "Select Brand" ? "" : data.brand_name,
//      model_name: data.model_name,
//      capacity: data.capacity,
//      room_size: data.room_size,
//      // heating_dur_usg_limit: on_duration,
//      // inverse_schedule_dur: off_duration,
//      // low_temp_thrs: e.low_temp_thrs,
//      // high_temp_thrs: e.high_temp_thrs,
//      // auto_onoff_enable: e.auto_onoff_enable,
//      // sch_ovr_auto_onoff: e.sch_ovr_auto_onoff,
//      // proper_volt_thrsh: 180,
//      // low_volt_thrs: 160,
//      serial_no: data.serial_no,
//      name: data?.name,
//     };

//     deviceDetailsApiFunc(deviceDetailsAPI_Input);
//     // navigation.navigate("UserConfig", data);
//    } else {
//     saveConsole(
//      LOG_TYPE[1],
//      CONSOLE_MODE[6],
//      MODULE_NUMBER[10] + "4",
//      `Data: ${deviceName_exists_Check}`
//     );
//     setIsapicall(false);
//     toastShow(Globalstrings.deviceNameAlreadyExist);
//    }
//   }
//  };

//  const goBack = async (res, device_index) => {
//   clearTimeout(auth_not_done);
//   // try {
//   var loadingState;
//   setIsLoading((nextState) => {
//    loadingState = nextState;
//
//    return loadingState;
//   });
//   //  // saveConsole("entering into", loadingState);
//   //
//   if (loadingState && !associative_devices[device_index]?.connection) {
//    let e = {
//     auto_onoff_enable: false,
//     sch_ovr_auto_onoff: false,
//     dev_led_quiet_mode: false,
//     high_temp_thrs: Default_HighTemperature,
//     low_temp_thrs: Default_LowTemperature,
//     // WaterFlow: 20,
//     heatingDuration: Default_Duration_ON,
//     inverse_Duration: Default_Duration_OFF,
//     infinityOn_Toggle: Default_Infinity_Toggle,
//     // maxVolume: 20,
//     // toggle: true,
//     // PIN: 1234,
//    };
//    let details = associative_devices;
//    let index = associative_devices.findIndex(
//     (asso_device) => asso_device.serial_no == serial.serial_no
//    );
//    if (res) {
//     let { frame, datas } = await deviceConfig(e, data.name);
//     // saveConsole("offline_buffer_storage", datas);
//     offline_buffer_storage(serial.serial_no, [{ json: datas, ack: 0 }]);
//    }
//    let source = {
//     auto_onoff_enable: e.auto_onoff_enable,
//     sch_ovr_auto_onoff: e.sch_ovr_auto_onoff,
//     // dev_led_quiet_mode:e.dev_led_quiet_mode,
//     high_temp_thrs: e.high_temp_thrs,
//     low_temp_thrs: e.low_temp_thrs,
//     heating_dur_usg_limit: e.heatingDuration,
//     inverse_schedule_dur: e.inverse_Duration,
//     infinityOn_Toggle: e.infinityOn_Toggle,
//     brand_name: brandPicker,
//     model_name: "",
//     capacity: "",
//     room_size: "",
//     serial_no: serial.serial_no,
//     // malfun_notify_recovery: false,
//     // proper_volt_thrsh: 180,
//     // low_volt_thrs: 160,
//     name: data.name,
//    };
//    //  saveConsole("associative_devices ==> ", associative_devices);
//    await deviceStateUpdate(
//     associative_devices,
//     source,
//     data.serial_no,
//     MODULE_NUMBER[10] + "5"
//    );
//    //   // deviceDetailsApiFunc(source);
//    navigation.dispatch(StackActions.popToTop());
//    setTimeout(() => {
//     setRouterIp("0");
//     setDeviceIp("0");
//     setBluetoothId("0");
//     setConnectionSuccess(false);
//     setFactoryDefault({});
//    }, 3000);
//    return true;
//   } else {
//
//    toastShow(Globalstrings.verifyComplete);
//    saveConsole(
//     LOG_TYPE[1],
//     CONSOLE_MODE[6],
//     MODULE_NUMBER[10] + "6",
//     "Authentication success in background"
//    );
//    //   //  saveConsole("authentication success and connection established in background");
//   }
//   // } catch (err) {
//   //
//   // }
//  };

//  const AuthSuccessCheck = useCallback(async (serial_no) => {
//   // saveConsole(
//   //  "file: AddDevice.js:231 , AuthSuccessCheck , serial_no:",
//   //  serial_no,
//   //  serial.serial_no
//   // );
//   if (serial_no == serial.serial_no) {
//    clearTimeout(auth_not_done);
//    setIsLoading(false);
//    EventEmitter.off("AuthenticationSuccessCheck", AuthSuccessCheck);
//    // var { frame, datas } = await periodic_voltage_current_power();
//    // saveConsole(
//    //   "file: AddDevice.js:230 , periodic_voltage_current_power , frame:",
//    //   frame
//    // );
//    // sendMessage(frame, data.serial_no);
//   } else {
//    clearTimeout(auth_not_done);
//    //  saveConsole("file: AddDevice.js:230 , AuthSuccessCheck , serial_no:", serial_no);
//   }
//  }, []);

//  const auth_res_not_received = () => {
//   auth_not_done = setTimeout(() => {
//    let details = associative_devices;
//    let index = associative_devices.findIndex(
//     (asso_device) => asso_device.serial_no == serial.serial_no
//    );
//    //  saveConsole("file: AddDevice.js:263 , auth_not_done=setTimeout , index:", index);
//    //  saveConsole("details[index]?.connection", details[index]?.connection);

//    if (details[index]?.connection) {
//     clearTimeout(auth_not_done);
//     auth_res_not_received();
//    } else {
//     clearTimeout(auth_not_done);
//     DialogService.show({
//      model: 3,
//      title: Globalstrings.VerificationTimeout,
//      desc: LocalStrings.PleaseCheckYourDeviceConnection,
//      //  but1Text: Globalstrings.cancel,
//      //  but1Func: async () => {},
//      but2Text: Globalstrings.ok,
//      but2Func: () => goBack(true, index),
//     });
//     // Alert.alert(
//     //  Globalstrings.VerificationTimeout,
//     //  LocalStrings.PleaseCheckYourDeviceConnection,
//     //  [{ text: Globalstrings.ok, onPress: () => goBack(true, index) }]
//     // );
//    }
//   }, 30000);
//  };
//  const forceBackOff = () => {
//   return true;
//  };
//  const Un_registered_serial_number_fun = () => {
//   clearTimeout(auth_not_done);
//   setIsLoading(false);
//   navigation.navigate("Home");
//  };
//  useEffect(() => {
//   saveConsole(
//    LOG_TYPE[0],
//    CONSOLE_MODE[6],
//    MODULE_NUMBER[10] + "1",
//    `Data: ${JSON.stringify(serial)}`
//   );
//   get_device_details();
//   auth_res_not_received();
//   EventEmitter.on("AuthenticationSuccessCheck", AuthSuccessCheck);
//   EventEmitter.on("Un_registered_serial_number", Un_registered_serial_number_fun);
//   BackHandler.addEventListener("hardwareBackPress", forceBackOff);
//   return () => {
//    BackHandler.removeEventListener("hardwareBackPress", forceBackOff);
//    EventEmitter.off("AuthenticationSuccessCheck", AuthSuccessCheck);
//    EventEmitter.off("Un_registered_serial_number", Un_registered_serial_number_fun);
//   };
//  }, []);

//  const get_device_details = async () => {
//   // saveConsole("Device_serial_No ---->", Device_serial_No);
//   device_Specific_details(Device_serial_No, MODULE_NUMBER[10] + "7")
//    .then(async (response) => {
//     // saveConsole(
//     //  LOG_TYPE[0],
//     //  CONSOLE_MODE[3],
//     //  MODULE_NUMBER[8] + "9",
//     //  "RECV " + `API_ID: ${12} ` + `Data: ${response}`
//     // );
//     // saveConsole("file: AddDevice.js , .then , response: ====>", response);
//     if (response) {
//      if (response?.status == "success") {
//       // setIsLoading(false);
//       // saveConsole(
//       //  "useEffect device info | API response data ==> ",
//       //  JSON.stringify(response?.resultData)
//       // );
//       let brand_name =
//        response?.resultData?.brand_name != ""
//         ? response?.resultData?.brand_name
//         : "Select Brand";
//       setBrandPicker(brand_name);
//       let capacity =
//        response.resultData.capacity != null ? "" + response.resultData.capacity + "" : "";
//       let model_name = response.resultData.model_name;
//       let room_size = response.resultData.room_size;
//       let auto_onoff_enable = response.resultData.auto_onoff_enable;
//       let high_temp_thrs = response.resultData.high_temp_thrs;
//       let low_temp_thrs = response.resultData.low_temp_thrs;
//       let sch_ovr_auto_onoff = response.resultData.sch_ovr_auto_onoff;
//       // saveConsole(capacity, model_name, room_size, "setDeviceInfoDetailscapacity");
//       setDeviceInfoDetails({
//        modelPicker: model_name,
//        capacity: capacity,
//        room_size: room_size,
//        auto_onoff_enable: auto_onoff_enable,
//        high_temp_thrs: high_temp_thrs,
//        low_temp_thrs: low_temp_thrs,
//        sch_ovr_auto_onoff: sch_ovr_auto_onoff,
//       });
//       // let source = {
//       //   brand_name: response?.resultData?.brand_name,
//       //   model_name: response?.resultData?.model_name,
//       //   capacity: response?.resultData?.capacity == null ? '' : response?.resultData?.capacity,
//       //   room_size: response?.resultData?.room_size == null ? '' : response?.resultData?.room_size,
//       // };
//       // await deviceStateUpdate(
//       //   associative_devices,
//       //   source,
//       //   associative_devices[deviceIndex]?.serial_no
//       // );
//      } else if (response.status_code == 1001) {
//       serialNumberUnauthorisedByServer(data?.serial_no);
//       saveConsole(
//        infoLog,
//        fileName,
//        "serialNumberUnauthorisedByServer called by API ",
//        data?.serial_no
//       );
//      } else {
//      }
//     } else {
//      // getDeviceDetailsVal(associative_devices[deviceIndex]);
//     }
//    })
//    .catch((e) => {
//     // saveConsole(
//     //  LOG_TYPE[2],
//     //  CONSOLE_MODE[3],
//     //  MODULE_NUMBER[8] + "10",
//     //  "RECV " + `API_ID: ${12} ` + `Data: ${e}`
//     // );
//     // setIsLoading(false);
//     // getDeviceDetailsVal(associative_devices[deviceIndex]);
//     // saveConsole(errorLog, "device_details api Error:", e);
//    });
//  };

//  if (isLoading === true) {
//   return (
//    <View
//     style={{
//      flex: 1,
//      justifyContent: "center",
//      alignItems: "center",
//      backgroundColor: SECONDARY_COLOR,
//     }}
//    >
//     <Text style={{ color: "#fff", fontSize: 18 }}>{LocalStrings.VerifyingSmaZer}</Text>
//     <Text style={{ color: "#fff", paddingTop: 10, paddingHorizontal: 10 }}>
//      {Globalstrings.NotePleaseDontLockPutYourMobileInTheBackgroundWhilePairing}
//     </Text>
//     <View style={{ paddingTop: 5 }}>
//      <LottieView
//       style={{
//        height: 400,
//        width: 800,
//        // backgroundColor:"red"
//       }}
//       source={require("../Application_Configuration_Modules/commonAssets/lottie/lottie_loading 2.json")}
//       autoPlay={true}
//       //colorFilters={this.props.colorFilters[this.props.keys[this.state.index]]}
//      />
//     </View>
//    </View>
//   );
//  }

//  return (
//   <SafeAreaView>
//    <LinearGradient
//     start={{ x: 0, y: 0 }}
//     end={{ x: 1, y: 1 }}
//     colors={[PRIMARY_COLOR, PRIMARY_COLOR]}
//     style={{
//      width: "100%",
//      height: "100%",
//      flexDirection: "column",
//      justifyContent: "space-between",
//     }}
//    >
//     {Isapicall && (
//      <View
//       style={{
//        height: "100%",
//        position: "absolute",
//        zIndex: 1,
//        justifyContent: "center",
//        alignItems: "center",
//        width: "100%",
//        // backgroundColor: "rgba(0,0,0,0)",
//       }}
//      >
//       <ActivityIndicator size="large" color={PRIMARY} />
//      </View>
//     )}
//     <View
//      style={{
//       width: "100%",
//       padding: 20,
//       justifyContent: "center",
//       alignItems: "center",
//      }}
//     >
//      <Text
//       {...elementProps("Add_Device_Title")}
//       style={{ color: "#fff", fontFamily: "OpenSans-Bold" }}
//      >
//       {Globalstrings.allDevices}
//      </Text>
//     </View>
//     <Formik
//      enableReinitialize={true}
//      initialValues={{
//       DeviceName: Default_Device_Name,
//       ModelName: DeviceInfoDetails.modelPicker,
//       capacity: DeviceInfoDetails.capacity,
//       BrandName: "",
//       room_size: DeviceInfoDetails.room_size,
//       // brandpicker: -1,
//       // modalpicker: -1,
//       // capacitypicker: -1,
//      }}
//      validationSchema={RegistrationvalidationSchema}
//      onSubmit={onSubmit}
//     >
//      {({
//       handleChange,
//       handleBlur,
//       setFieldValue,
//       handleSubmit,
//       isValid,
//       isSubmitting,
//       touched,
//       values,
//       errors,
//      }) => (
//       <ScrollView>
//        <View
//         style={{
//          flexDirection: "column",
//          paddingVertical: 10,
//          paddingHorizontal: 15,
//         }}
//        >
//         <View style={{ paddingTop: "2%" }}>
//          {/* <View>
//           <Dialog.Container
//            contentStyle={{ backgroundColor: "#FFFFFF" }}
//            visible={add_NewBrand}
//           >

//            <Dialog.Description>
//             <Text
//              style={{
//               fontSize: 16,
//               color: descriptionColor,
//               fontFamily: "ApercuPro-Regular",
//              }}
//             >
//              {"Type your brand name"}
//             </Text>
//            </Dialog.Description>
//            <Dialog.Input
//             name="info"
//             placeholder={"Type Here"}
//             keyboardType="ascii-capable"
//             style={{
//              color: "#000",
//              fontFamily: "OpenSans-Regular",
//              paddingLeft: "5%",
//             }}
//             value={brandPicker}
//             onChangeText={(tcnum) => {
//              setBrandPicker(tcnum);
//             }}
//            ></Dialog.Input>
//            <Dialog.Button
//             style={{ fontFamily: "ApercuPro-Medium" }}
//             label={Globalstrings.cancel}
//             onPress={() => {
//              setAdd_NewBrand(false);
//              setBrandPicker("");
//              // setViewTcAlert(false)
//             }}
//            />
//            <Dialog.Button
//             style={{ fontFamily: "ApercuPro-Medium" }}
//             label={"OK"}
//             onPress={() => {
//              setFieldValue("BrandName", 0);
//              setBrandPicker(brandPicker);
//              setAdd_NewBrand(false);
//             }}
//            />
//           </Dialog.Container>
//          </View>  */}

//          <Text
//           {...elementProps("Add_Device_DeviceName")}
//           style={{
//            fontFamily: "ApercuPro-Regular",
//            fontSize: 15,
//            color: "#fff",
//            paddingVertical: 10,
//           }}
//          >
//           {LocalStrings.deviceName}
//          </Text>
//          <TextInput
//           {...elementProps("Add_Device_YourDevice")}
//           style={{
//            borderWidth: 1,
//            borderColor: "rgba(255,255, 255, 0.3)",
//            borderRadius: 10,
//            height: 52,
//            fontFamily: "ApercuPro-Medium",
//            fontSize: 15,
//            paddingHorizontal: 20,
//            backgroundColor: SECONDARY_COLOR,
//            color: "#ffffff",
//           }}
//           name="DeviceName"
//           // refInput = {mobileName}
//           defaultValue={Default_Device_Name}
//           onChangeText={handleChange("DeviceName")}
//          />
//          {errors.DeviceName && touched.DeviceName && (
//           <Text style={{ fontSize: 10, color: "red" }}>{errors.DeviceName}</Text>
//          )}
//         </View>

//         <View style={{ paddingTop: "2%" }}>
//          <View style={{ width: "100%" }}>
//           <Text {...elementProps("Add_Device_Ac_BrandName")} style={styles.fieldTitle}>
//            {Globalstrings.brandName}
//           </Text>
//           <SelectDropdown
//            renderDropdownIcon={dropdown}
//            defaultButtonText={brandPicker}
//            defaultValue={brandPicker}
//            rowTextStyle={styles.dropdownTextStyle}
//            dropdownIconPosition="right"
//            buttonTextStyle={styles.ButtonTextStyle}
//            search={true}
//            buttonStyle={{
//             width: "100%",
//             borderRadius: 10,
//             borderWidth: 1,
//             borderColor: "rgba(255,255, 255, 0.3)",
//             backgroundColor: SECONDARY_COLOR,
//            }}
//            data={BrandName}
//            searchPlaceHolder="Search a brand name"
//            searchPlaceHolderColor="#7d857f"
//            onSelect={(selectedItem, index) => {
//             // setModelPicker(model[index][0])
//             // })
//             if (index == 0) {
//              setAdd_NewBrand(true);
//              DialogService.show({
//               model: 4,
//               title: "Add Brand",
//               desc: "Type your brand name",
//               input2Plac: "Type here",
//               input2Value: brandPicker,
//               but1Text: "Cancel",
//               but2Text: "CREATE",

//               but1Func: () => {},
//               but2Func: (brandPicker) => {
//                setFieldValue("BrandName", brandPicker);
//                setBrandPicker(brandPicker);
//                setAdd_NewBrand(false);
//               },
//              });
//              setBrandPicker("");
//             } else {
//              setFieldValue("BrandName", selectedItem);
//              setBrandPicker(selectedItem);
//
//             }
//            }}
//            buttonTextAfterSelection={(selectedItem, index) => {
//             return index == 0 ? brandPicker : selectedItem;
//             // return selectedItem;
//            }}
//            rowTextForSelection={(item, index) => {
//             return item;
//            }}
//           />
//          </View>
//         </View>

//         <View style={{ paddingTop: "2%" }}>
//          <Text
//           {...elementProps("Add_Device_Ac_ModelName")}
//           style={{
//            fontFamily: "ApercuPro-Regular",
//            fontSize: 15,
//            color: "#fff",
//            paddingVertical: 10,
//           }}
//          >
//           {Globalstrings.modelName}
//          </Text>

//          <View style={{ width: "100%" }}>
//           <TextInput
//            {...elementProps("Add_Device_Ac_ModelName_Input")}
//            style={{
//             borderWidth: 1,
//             borderColor: "rgba(255,255, 255, 0.3)",
//             borderRadius: 10,
//             height: 52,
//             fontFamily: "ApercuPro-Medium",
//             fontSize: 15,
//             paddingHorizontal: 20,
//             backgroundColor: SECONDARY_COLOR,
//             color: "#ffffff",
//            }}
//            placeholder="Enter AC model name"
//            placeholderTextColor="gray"
//            defaultValue={DeviceInfoDetails.modelPicker}
//            onChangeText={handleChange("ModelName")}
//           />
//          </View>
//          <Text style={styles.formErrorText}>{touched.ModelName && errors.ModelName}</Text>
//         </View>

//         <View style={{}}>
//          <Text
//           {...elementProps("Add_Device_Capacity")}
//           style={{
//            fontFamily: "ApercuPro-Regular",
//            fontSize: 15,
//            color: "#fff",
//            paddingVertical: 10,
//           }}
//          >
//           {Globalstrings.capacity}
//          </Text>
//          <TextInput
//           {...elementProps("Add_Device_Capacity_Input")}
//           style={{
//            borderWidth: 1,
//            borderColor: "rgba(255,255, 255, 0.3)",
//            borderRadius: 10,
//            height: 52,
//            fontFamily: "ApercuPro-Medium",
//            fontSize: 15,
//            paddingHorizontal: 20,
//            backgroundColor: SECONDARY_COLOR,
//            color: "#ffffff",
//           }}
//           defaultValue={DeviceInfoDetails.capacity}
//           placeholder={"Enter capacity in ton"}
//           placeholderTextColor={"gray"}
//           keyboardType="numeric"
//           // name="WaterFlow"
//           onChangeText={handleChange("capacity")}
//          />
//          {errors.capacity && touched.capacity && (
//           <Text style={styles.formErrorText}>{errors.capacity}</Text>
//          )}
//         </View>
//         <View style={{ paddingTop: "4%", width: "100%" }}>
//          <Text {...elementProps("Add_Device_RoomSize")} style={styles.fieldTitle}>
//           {Globalstrings.roomSize}
//          </Text>
//          <SelectDropdown
//           {...elementProps("Add_Device_RoomSize_(Input")}
//           renderDropdownIcon={dropdown}
//           defaultButtonText={"Select room size"}
//           defaultValue={DeviceInfoDetails.room_size}
//           // defaultValue={deviceDetails.roomSize}
//           rowTextStyle={styles.dropdownTextStyle}
//           dropdownIconPosition="right"
//           buttonTextStyle={styles.ButtonTextStyle}
//           buttonStyle={{
//            width: "100%",
//            borderRadius: 10,
//            borderWidth: 1,
//            borderColor: "rgba(255,255, 255, 0.3)",
//            backgroundColor: SECONDARY_COLOR,
//           }}
//           data={Room_Size}
//           searchPlaceHolder="Search a brand name"
//           searchPlaceHolderColor="#7d857f"
//           onSelect={(selectedItem, index) => {
//            setFieldValue("room_size", selectedItem);
//           }}
//          />
//         </View>

//         <Text style={styles.formErrorText}>{touched.room_size && errors.room_size}</Text>
//         <View
//          style={{
//           paddingVertical: 10,
//           flexDirection: "row",
//           justifyContent: "space-around",
//          }}
//         >
//          <PressableEx onPress={handleSubmit}>
//           <LinearGradient
//            {...elementProps("Add_Device_Next_Button")}
//            // start={{ x: 0, y: 0 }}
//            // end={{ x: 1, y: 1 }}
//            colors={[COLOR_1, COLOR_2]}
//            style={styles.button}
//           >
//            <Text
//             {...elementProps("Add_Device_Next_Button_Text")}
//             style={{
//              fontFamily: "ApercuPro-Medium",
//              fontSize: 15,
//              color: BUTTON_TEXT_COLOR,
//             }}
//            >
//             {Globalstrings.next}
//            </Text>
//           </LinearGradient>
//          </PressableEx>
//         </View>
//        </View>
//       </ScrollView>
//      )}
//     </Formik>
//    </LinearGradient>
//   </SafeAreaView>
//  );
// };

// const styles = StyleSheet.create({
//  dropdownTextStyle: {
//   textAlign: "left",
//   fontFamily: "ApercuPro-Medium",
//   fontSize: 15,
//   fontWeight: "bold",
//   flexDirection: "column",
//   justifyContent: "space-evenly",
//   color: "black",
//  },
//  button: {
//   height: 50,
//   color: "#fff",
//   marginHorizontal: 20,
//   borderRadius: 35,
//   alignItems: "center",
//   justifyContent: "center",
//   shadowOffset: { width: 2, height: 2 },
//   shadowColor: "black",
//   shadowOpacity: 0.2,
//   elevation: 5,
//   paddingHorizontal: 40,
//   marginVertical: 20,
//   paddingVertical: 10,
//  },
//  ButtonTextStyle: {
//   textAlign: "left",
//   fontFamily: "ApercuPro-Medium",
//   fontSize: 15,
//   // fontWeight: "bold",
//   flexDirection: "column",
//   justifyContent: "space-evenly",
//   color: "#fff",
//  },
//  formErrorText: {
//   fontFamily: "ApercuPro-Medium",
//   fontSize: 10,
//   color: "red",
//   textAlign: "left",
//  },
//  container: {
//   flex: 1,
//   padding: "0%",
//   // flexDirection: "column",
//  },
//  horizontal: {
//   // flexDirection: "row",
//   // justifyContent: "space-around",
//   // padding: 10,
//  },
//  fieldTitle: {
//   fontSize: 15,
//   color: "#C0C0C0",
//   // paddingBottom: "1%",
//   paddingVertical: 10,
//   fontFamily: "ApercuPro-Regular",
//  },
// });

// export default AddDevices;

//  GeyserInfo.js------------------------------------------------------------------------------------------------

// import {
//        View,
//        Text,
//        TextInput,
//        StyleSheet,
//        Pressable,
//        SafeAreaView,
//        TouchableOpacity,
//        BackHandler,
//        ScrollView,
//       } from "react-native";
//       import Dialog from "react-native-dialog";
//       import React from "react";
//       import { Formik } from "formik";
//       import * as Yup from "yup";
//       import { Picker } from "@react-native-picker/picker";
//       import { useState, useEffect } from "react";
//       import { toastShow } from "../Application_Configuration_Modules/screenComponents/All_toast";
//       import { AuthContext } from "../Store/context";
//       import {
//        device_details_edit,
//        device_details_overall_editAPI,
//        device_details_update_api,
//       } from "../Application_Configuration_Modules/api/auth/http_api";
//       import AsyncStorage from "@react-native-async-storage/async-storage";
//       import {
//        api_buffer_storage,
//        offline_replace_storage,
//       } from "../Application_Configuration_Modules/commonFunctions/offlineBuffer";
//       import SelectDropdown from "react-native-select-dropdown";
//       import Entypo from "react-native-vector-icons/Entypo";
//       import {
//        BUTTON_BACKGROUND_COLOR,
//        BUTTON_BORDER_COLOR,
//        BUTTON_TEXT_COLOR,
//        COLORED_TEXT,
//        COLOR_1,
//        COLOR_2,
//        PRIMARY,
//        PRIMARY_COLOR,
//        SECONDARY,
//        SECONDARY_COLOR,
//        text_color,
//        isDarkMode,
//        descriptionColor,
//        infoColor,
//       } from "../config/theme";
//       import withPreventDoubleClick from "../Application_Configuration_Modules/commonScreen/withPreventDoubleClick";
//       import Globalstrings from "../Application_Configuration_Modules/Localisation/Localisation";
//       import LinearGradient from "react-native-linear-gradient";
//       import LocalStrings from "../config/localization";
//       import { Capacity_Range, Room_Size } from "../constants";
//       import { MODULE_NUMBER } from "../Application_Configuration_Modules/commonConfiguration/commonConstants";
//       import { elementProps } from "../helper/elementid";
//       import DialogService from "../Application_Configuration_Modules/Component_Layer/DialogBox/popUpClass";

//       const PressableEx = withPreventDoubleClick(TouchableOpacity);
//       var BrandName = [
//        "+ Add a new field",
//        "Carrier",
//        "Godrej",
//        "Haier",
//        "Kenstar",
//        "LG",
//        "Mitsubishi",
//        "Onida",
//        "Samsung",
//        "Blue Star",
//        "Voltas",
//        "Videocon",
//        "Hitachi",
//        "Daikin",
//        "Panasonic",
//        "Whirlpool",
//       ];

//       const GeyserInfo = (props) => {
//        let deviceIndex = props.deviceIndex;
//        const [updateAssociative, setUpdateAssociative] = useState(props.associativeDevices);
//        const [add_NewBrand, setAdd_NewBrand] = useState(false);
//        const [updateDevIndex, setUpdateDevIndex] = useState(props.deviceIndex);
//        const [brandPicker, setBrandPicker] = useState("Select Brand");

//        const NameRexExp = /^[a-zA-Z0-9]([._-](?![._-])|[a-zA-Z0-9]){1,20}[a-zA-Z0-9]$/;
//        const modelRexExp = /^[A-Za-z0-9 ]+$/;
//        const DeviceEditValidation = Yup.object().shape({
//         DeviceName: Yup.string()
//          .trim()
//          .required(Globalstrings.deviceNameRequired)
//          .max(17, Globalstrings.deviceNameMaxChar)
//          .min(3, Globalstrings.deviceMinChar)
//          .matches(NameRexExp, Globalstrings.deviceNameMustBe),
//         ModelName: Yup.string()
//          .matches(modelRexExp, Globalstrings.selectModelName)
//          .max(20, Globalstrings.modelNameMaxChar),

//         capacity: Yup.string()
//          .transform((originalValue, originalObject) => {
//           // Replace commas with dots to allow both formats (e.g., "1,234" and "1.234")
//           const processedValue = originalValue.replace(",", ".");
//           return processedValue;
//          })
//          .matches(/^\d+(\.\d{1,2})?$/, "Invalid number")
//          .typeError("Invalid number")
//          .test(
//           "is-between-0-and-5",
//           Globalstrings.formatString(
//            Globalstrings.capacityRangevalue,
//            Capacity_Range.min_capacity,
//            Capacity_Range.max_capacity
//           ),
//           (value) => {
//            const numericValue = parseFloat(value);
//            if (value) {
//             return (
//              numericValue >= Capacity_Range.min_capacity &&
//              numericValue <= Capacity_Range.max_capacity
//             );
//            } else {
//             return true;
//            }
//           }
//          ),
//        });
//        const goBack1 = () => {
//         props.showUpdate();
//         return true;
//        };
//        useEffect(() => {
//         const backHandler = BackHandler.addEventListener("hardwareBackPress", goBack1);
//         return () => {
//          backHandler.remove();
//         };
//        }, []);

//        const deviceDetailsEditFun = async (edited_details) => {
//         // saveConsole("edited_details----------------------->", edited_details);
//         edited_details.ModelName = edited_details?.ModelName?.trim();
//         edited_details.ModelName = edited_details?.ModelName?.replace(/ +/g, " ");
//         var edit_data = {
//          DeviceName: edited_details?.DeviceName?.trim(),
//          BrandName: edited_details?.BrandName,
//          ModelName: edited_details?.ModelName,
//          capacity: edited_details?.capacity,
//          room_size: edited_details?.room_size,
//         };
//         var deviceDetailAPI_data = {
//          brand_name: edit_data.BrandName,
//          model_name: edit_data.ModelName,
//          capacity: edit_data.capacity,
//          room_size: edit_data.room_size,
//          serial_no: updateAssociative[updateDevIndex].serial_no,
//          name: edit_data.DeviceName,
//         };

//         // saveConsole("device details data ==>", deviceDetailAPI_data);
//         // var { frame } = await device_name_set(edit_data.DeviceName);
//         // saveConsole("Device name and Capacity frame sending ", frame);
//         // sendMessage(frame, updateAssociative[updateDevIndex].serial_no);
//         // props.isloading(true);
//         // saveConsole(
//         //  LOG_TYPE[0],
//         //  CONSOLE_MODE[3],
//         //  MODULE_NUMBER[10] + "14",
//         //  "SEND " + `API_ID: ${7} ` + `Data: ${deviceDetailAPI_data}`
//         // );
//         device_details_update_api(deviceDetailAPI_data, MODULE_NUMBER[10] + "14")
//          .then(async (response) => {
//           if (response) {
//            //  saveConsole("EDIT API function | Edited ", response);
//            toastShow(Globalstrings.DeviceDetailsUpdated);
//           } else if (response.status_code == 1001) {
//            //  serialNumberUnauthorisedByServer(data?.serial_no);
//            saveConsole(
//             infoLog,
//             fileName,
//             "serialNumberUnauthorisedByServer called by API ",
//             data?.serial_no
//            );
//           } else {
//            await offline_replace_storage({
//             data: deviceDetailAPI_data,
//             id: 4,
//            });
//            // setDeviceDetails(deviceDetailAPI_data);

//           }
//          })
//          .catch(async (err) => {

//           // setDeviceDetails(deviceDetailAPI_data);

//           await offline_replace_storage({ data: deviceDetailAPI_data, id: 4 });
//           toastShow(Globalstrings.DeviceDetailsUpdatedLocally);
//           // saveConsole(
//           //  LOG_TYPE[2],
//           //  CONSOLE_MODE[3],
//           //  MODULE_NUMBER[10] + "16",
//           //  "RECV " + `API_ID: ${7} ` + `Data: ${err}`
//           // );
//          });
//         props.dataSave(edit_data);
//         // setPlaceholders(edit_data);

//         // let details = updateAssociative;
//         // details[deviceIndex].device_name = edit_data.DeviceName;
//         // details[deviceIndex].deviceDetails = deviceDetails_editedData;
//
//        };
//        const Device_name_Duplication_Check = (edited_details) => {
//         // saveConsole("edited_details data", edited_details);
//         if (updateAssociative[updateDevIndex].connection) {
//          // if(getAuthStatus(updateAssociative[updateDevIndex].device_Id)){
//          var All_Device = [...updateAssociative];
//          if (All_Device.length <= 1 && All_Device.length) {
//           // saveConsole("Only one device found in that", edited_details);
//           deviceDetailsEditFun(edited_details);
//          } else {
//           var deviceName_exists_Check = All_Device.findIndex(
//            (ele) =>
//             ele.serial_no != updateAssociative[updateDevIndex].serial_no &&
//             ele.name == edited_details?.DeviceName.trim()
//           );
//           // saveConsole(
//           //  "deviceName_exists_Check =====>",
//           //  deviceName_exists_Check,
//           //  updateAssociative[updateDevIndex].serial_no
//           // );
//           if (deviceName_exists_Check == -1) {
//            deviceDetailsEditFun(edited_details);
//           } else {
//            toastShow(Globalstrings.enteredAlreadyExistedDeviceName);
//           }
//          }
//          // }else{
//          //   toastShow("Verification not done, Please try again later")
//          // }
//         } else {
//          toastShow(Globalstrings.plsConnectWithDevice);
//         }
//        };
//        const dropdown = () => {
//         return (
//          <View>
//           <Entypo name="chevron-small-down" size={18} color={PRIMARY} />
//          </View>
//         );
//        };

//        return (
//         <SafeAreaView>
//          <View>
//           <Formik
//            initialValues={{
//             DeviceName: updateAssociative[deviceIndex]?.name,
//             BrandName: updateAssociative[deviceIndex]?.brand_name,
//             capacity: updateAssociative[deviceIndex]?.capacity,
//             ModelName: updateAssociative[deviceIndex]?.model_name,
//             room_size: updateAssociative[deviceIndex]?.room_size,
//            }}
//            enableReinitialize={false}
//            validationSchema={DeviceEditValidation}
//            onSubmit={Device_name_Duplication_Check}
//           >
//            {({ handleChange, handleSubmit, setFieldValue, touched, values, errors }) => (
//             <View style={{ flexDirection: "column", paddingHorizontal: "5%" }}>
//              <View style={{ paddingVertical: "2%" }}>
//               <View>
//                <View>
//                 {/* <Dialog.Container
//                  contentStyle={{ backgroundColor: "#FFFFFF" }}
//                  visible={add_NewBrand}
//                 >
//                  <Dialog.Description>
//                   <Text
//                    style={{
//                     fontSize: 16,
//                     color: descriptionColor,
//                     fontFamily: "ApercuPro-Regular",
//                    }}
//                   >
//                    {"Type your brand name"}
//                   </Text>
//                  </Dialog.Description>
//                  <Dialog.Input
//                   name="info"
//                   placeholder={"Type Here"}
//                   keyboardType="ascii-capable"
//                   style={{
//                    color: infoColor,
//                    fontFamily: "OpenSans-Regular",
//                    paddingLeft: "5%",
//                   }}
//                   value={brandPicker}
//                   onChangeText={(tcnum) => {
//                    setBrandPicker(tcnum);
//                   }}
//                  ></Dialog.Input>
//                  <Dialog.Button
//                   style={{ fontFamily: "ApercuPro-Medium" }}
//                   label={Globalstrings.cancel}
//                   onPress={() => {
//                    setAdd_NewBrand(false);
//                    // setBrandPicker("");
//                    // setViewTcAlert(false)
//                   }}
//                  />
//                  <Dialog.Button
//                   style={{ fontFamily: "ApercuPro-Medium" }}
//                   label={"create"}
//                   onPress={() => {
//                    setFieldValue("BrandName", brandPicker);
//                    setBrandPicker(brandPicker);
//                    setAdd_NewBrand(false);
//                   }}
//                  />
//                 </Dialog.Container> */}
//                </View>

//                <Text {...elementProps("EditDevice_Device_Name")} style={styles.fieldTitle}>
//                 {LocalStrings.deviceName}
//                </Text>
//                <TextInput
//                 {...elementProps("EditDevice_YourDevice")}
//                 style={styles.TextInput}
//                 placeholder={
//                  updateAssociative[deviceIndex]?.name
//                   ? updateAssociative[deviceIndex]?.name
//                   : "Enter a device name"
//                 }
//                 placeholderTextColor="grey"
//                 defaultValue={updateAssociative[deviceIndex]?.name}
//                 onChangeText={handleChange("DeviceName")}
//                 editable={true}
//                 autoCorrect={false}
//                />
//                <Text style={styles.formErrorText}>{touched.DeviceName && errors.DeviceName}</Text>
//               </View>
//              </View>

//              <View {...elementProps("Edit_brand_name_box")} style={{ width: "100%" }}>
//               <Text {...elementProps("EditDevice_Brand_Name1")} style={styles.fieldTitle}>
//                {Globalstrings.brandName}
//               </Text>
//               <View {...elementProps("EditDevice_dropdwn1")}>
//                <SelectDropdown
//                 {...elementProps("EditDevice_Select_Brand1")}
//                 renderDropdownIcon={dropdown}
//                 defaultButtonText={
//                  updateAssociative[deviceIndex]?.brand_name == ""
//                   ? Globalstrings.selectBrand
//                   : updateAssociative[deviceIndex]?.brand_name
//                 }
//                 defaultValue={brandPicker}
//                 rowTextStyle={styles.dropdownTextStyle}
//                 dropdownIconPosition="right"
//                 buttonTextStyle={styles.ButtonTextStyle}
//                 search={true}
//                 buttonStyle={{
//                  width: "100%",
//                  borderRadius: 10,
//                  borderWidth: 1,
//                  borderColor: "rgba(255,255, 255, 0.3)",
//                  backgroundColor: SECONDARY_COLOR,
//                 }}
//                 data={BrandName}
//                 searchPlaceHolder="Search a brand name"
//                 searchPlaceHolderColor="#7d857f"
//                 onSelect={(selectedItem, index) => {
//                  // setModelPicker(model[index][0])
//                  // })
//                  if (index == 0) {
//                   setAdd_NewBrand(true);
//                   DialogService.show({
//                    model: 4,
//                    title: "Add Brand",
//                    desc: "Type your brand name",
//                    input2Plac: "Type here",
//                    input2Value: brandPicker,
//                    but1Text: "Cancel",
//                    but2Text: "CREATE",

//                    but1Func: () => {},
//                    but2Func: (brandPicker) => {
//                     setFieldValue("BrandName", brandPicker);
//                     setBrandPicker(brandPicker);
//                     setAdd_NewBrand(false);
//                    },
//                   });
//                   setBrandPicker("");
//                  } else {
//                   setFieldValue("BrandName", selectedItem);
//                   setBrandPicker(selectedItem);

//                  }
//                 }}
//                 buttonTextAfterSelection={(selectedItem, index) => {
//                  return index == 0 ? brandPicker : selectedItem;
//                  // return selectedItem;
//                 }}
//                 rowTextForSelection={(item, index) => {
//                  return item;
//                 }}
//                />
//               </View>
//              </View>

//              <Text style={styles.formErrorText}>{touched.BrandName && errors.BrandName}</Text>

//              <View style={{ width: "100%" }}>
//               <Text {...elementProps("EditDevice_Model_Name")} style={styles.fieldTitle}>
//                {Globalstrings.modelName}
//               </Text>
//               <TextInput
//                {...elementProps("Edit_devc_model_name")}
//                style={styles.TextInput}
//                // defaultValue="Model name"
//                //  placeholder={
//                //   updateAssociative[deviceIndex]?.model_name == "" ? Globalstrings.modelName : ""
//                //  }
//                placeholder={Globalstrings.acModelNameplaceholder}
//                placeholderTextColor="grey"
//                defaultValue={updateAssociative[deviceIndex]?.model_name}
//                onChangeText={handleChange("ModelName")}
//                editable={true}
//                autoCorrect={false}
//                spellCheck={false}
//               />
//              </View>
//              <Text style={styles.formErrorText}>{touched.ModelName && errors.ModelName}</Text>
//              <View style={{ width: "100%" }}>
//               <Text {...elementProps("EditDevice_Capacity")} style={styles.fieldTitle}>
//                {Globalstrings.capacity}
//               </Text>
//               <TextInput
//                {...elementProps("EditDevice_Capacity_Input")}
//                style={styles.TextInput}
//                placeholder={Globalstrings.enteracapacityinton}
//                defaultValue={
//                 updateAssociative[deviceIndex]?.capacity
//                  ? updateAssociative[deviceIndex]?.capacity + ""
//                  : ""
//                }
//                placeholderTextColor={"grey"}
//                keyboardType="numeric"
//                onChangeText={handleChange("capacity")}
//               />
//               {errors.capacity && touched.capacity && (
//                <Text style={styles.formErrorText}>{errors.capacity}</Text>
//               )}
//              </View>

//              <View style={{ paddingTop: "4%", width: "100%" }}>
//               <Text {...elementProps("EditDevice_RoomSize")} style={styles.fieldTitle}>
//                {Globalstrings.roomSize}
//               </Text>
//               <View {...elementProps("RoomSize_SelectDropdown0")}>
//                <SelectDropdown
//                 {...elementProps("RoomSize_SelectDropdown1")}
//                 renderDropdownIcon={dropdown}
//                 defaultButtonText={
//                  updateAssociative[deviceIndex]?.room_size == ""
//                   ? Globalstrings.selectroomsize
//                   : updateAssociative[deviceIndex]?.room_size
//                 }
//                 defaultValue={updateAssociative[deviceIndex].room_size}
//                 rowTextStyle={styles.dropdownTextStyle}
//                 dropdownIconPosition="right"
//                 buttonTextStyle={styles.ButtonTextStyle}
//                 buttonStyle={{
//                  width: "100%",
//                  borderRadius: 10,
//                  borderWidth: 1,
//                  borderColor: "rgba(255,255, 255, 0.3)",
//                  backgroundColor: SECONDARY_COLOR,
//                 }}
//                 data={Room_Size}
//                 onSelect={(selectedItem, index) => {
//                  setFieldValue("room_size", selectedItem);
//                 }}
//                />
//               </View>
//              </View>

//              <Text style={styles.formErrorText}>{touched.room_size && errors.room_size}</Text>

//              <View style={styles.HorizontalButtonStyle}>
//               <PressableEx
//                style={styles.SecondaryButton}
//                onPress={() => {
//                 props.dataCancel();
//                }}
//                {...elementProps("EditDevice_Cancel_Button")}
//               >
//                <Text
//                 {...elementProps("EditDevice_Cancel_ButtonText")}
//                 style={styles.SecondaryButtonText}
//                >
//                 {Globalstrings.cancel}
//                </Text>
//               </PressableEx>
//               <PressableEx
//                // style={styles.PrimaryButton}
//                onPress={handleSubmit}
//                {...elementProps("EditDevice_Save_Button")}
//               >
//                <LinearGradient
//                 // start={{ x: 0, y: 0 }}
//                 // end={{ x: 1, y: 1 }}
//                 colors={[COLOR_1, COLOR_2]}
//                 style={styles.PrimaryButton}
//                >
//                 <Text
//                  {...elementProps("EditDevice_Save_ButtonText")}
//                  style={styles.PrimaryButtonText}
//                 >
//                  {Globalstrings.save}
//                 </Text>
//                </LinearGradient>
//               </PressableEx>
//              </View>
//             </View>
//            )}
//           </Formik>
//          </View>
//         </SafeAreaView>
//        );
//       };
//       const styles = StyleSheet.create({
//        TextInput: {
//         color: "#fff",
//         borderWidth: 1,
//         borderColor: "rgba(255,255, 255, 0.3)",
//         borderRadius: 10,
//         fontFamily: "ApercuPro-Medium",
//         fontSize: 15,
//         paddingVertical: "4%",
//         paddingHorizontal: 15,
//         backgroundColor: SECONDARY_COLOR,
//        },
//        formErrorText: {
//         fontFamily: "ApercuPro-Medium",
//         fontSize: 13,
//         color: "#d64045",
//         textAlign: "left",
//         paddingLeft: "5%",
//        },
//        pickerStyle: {
//         borderWidth: 1,
//         borderColor: "rgba(255,255, 255, 0.3)",
//         color: "#fff",
//         borderRadius: 10,
//         fontFamily: "ApercuPro-Medium",
//         fontSize: 15,
//         paddingHorizontal: 10,
//         backgroundColor: SECONDARY_COLOR,
//        },
//        PrimaryButtonText: {
//         fontFamily: "ApercuPro-Medium",
//         fontSize: 15,
//         color: text_color,
//        },
//        PrimaryButton: {
//         backgroundColor: PRIMARY,
//         height: 50,
//         color: "#fff",
//         marginHorizontal: 20,
//         borderRadius: 35,
//         alignItems: "center",
//         justifyContent: "center",
//         paddingHorizontal: 40,
//         marginVertical: 20,
//         paddingVertical: 10,
//        },
//        dropdownPickerText: {
//         textAlign: "left",
//         fontFamily: "ApercuPro-Medium",
//         fontSize: 15,
//         fontWeight: "bold",
//         flexDirection: "column",
//         // justifyContent: "space-evenly",
//         color: "black",
//        },

//        SecondaryButtonText: {
//         fontFamily: "ApercuPro-Medium",
//         fontSize: 15,
//         color: text_color,
//        },
//        SecondaryButton: {
//         height: 50,
//         color: PRIMARY,
//         marginHorizontal: 20,
//         borderRadius: 35,
//         borderColor: PRIMARY,
//         borderWidth: 1,
//         alignItems: "center",
//         justifyContent: "center",
//         paddingHorizontal: 40,
//         marginVertical: 20,
//         paddingVertical: 10,
//        },
//        HorizontalButtonStyle: {
//         paddingVertical: 10,
//         flexDirection: "row",
//         justifyContent: "space-around",
//         color: "white",
//        },

//        dropdownTextStyle: {
//         textAlign: "left",
//         fontFamily: "ApercuPro-Medium",
//         fontSize: 15,
//         fontWeight: "bold",
//         flexDirection: "column",
//         justifyContent: "space-evenly",
//         color: "black",
//        },
//        ButtonTextStyle: {
//         textAlign: "left",
//         fontFamily: "ApercuPro-Medium",
//         fontSize: 15,
//         // fontWeight: "bold",
//         flexDirection: "column",
//         justifyContent: "space-evenly",
//         color: "#fff",
//        },
//        fieldTitle: {
//         fontSize: 15,
//         color: "#C0C0C0",
//         paddingLeft: "2%",
//         paddingBottom: "1%",
//         fontFamily: "ApercuPro-Regular",
//        },
//       });
//       export default GeyserInfo;
