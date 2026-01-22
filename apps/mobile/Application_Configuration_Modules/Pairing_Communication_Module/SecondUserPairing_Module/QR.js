import React, { useState, useEffect } from "react";
import { SafeAreaView, View, Text } from "react-native";
import QRCode from "react-native-qrcode-svg";
import { PRIMARY, SECONDARY, width } from "../../../config/theme";
import { AuthContext } from "../../../Store/context";
import CheckBox from "@react-native-community/checkbox";
import { saveConsole } from "../../applicationLog/console";
import LocalStrings from "../../../config/localization";
import Globalstrings from "../../Localisation/Localisation";
import { elementProps } from "../../../helper/elementid";
const infoLog = "[info] ";
const errorLog = "[err ] ";
const warnLog = "[warn ] ";
const js = "QR";

const QR = (props) => {
  saveConsole(infoLog, js, "props", props);
  var selectedDevice = {
    devId: props.name.params.device_Id,
    serial: props.name.params.serial_no,
    devname: props.name.params.name,
    firmvrs: props.name.params.cur_firm_vrs,
    is_admin: false,
    hardvrs: props.name.params.hw_vrs,
    prod: props.name.params.product_type,
    maxalm: props.name.params.max_alaram_supported,
    devOTAS: props.name.params.device_OTA_State,
    updaS: props.name.params.update_Status,
    rinfname: props.name.params.router_ssid,
    rinfmac: props.name.params.router_mac,
    branNa: props.name.params.brand_name,
    modNa: props.name.params.model_name,
    lat: props.name.params.latitude,
    lon: props.name.params.longitude,
    // WiInfo: props.name.params.Wifi_mac,
    BLInfo: props.name.params.BLE_mac,
    cap: props.name.params.capacity,
    rom: props.name.params.room_size,
    build: props.name.params.build_number,
    IP_add: props.name.params.IP_add,
    low_volt_thrs: props.low_volt_thrs,
    high_volt_thrsh: props.high_volt_thrsh,
    enable_low_volt: props.enable_low_volt, //0- disable 1-enable
    enable_high_volt: props.enable_high_volt, //0- disable 1-enable
    energy_config_mode: props.energy_config_mode,
  };
  saveConsole(infoLog, js, "selectedDevice", selectedDevice);
  const { loginState } = React.useContext(AuthContext);
  const { associative_devices } = loginState;
  const [assign_admin, Setassign_admin] = useState(false);
  const [qrSelectedValue, setQrSelectedValue] = useState(JSON.stringify(selectedDevice));

  const onChangeadmin = () => {
    qrSelectedValue.adminConfig;
  };
  useEffect(() => {}, [qrSelectedValue]);
  return (
    <SafeAreaView style={{ width: width, justifyContent: "center", alignItems: "center" }}>
      <View
        style={{
          height: width * 0.85,
          width: width * 0.85,
          backgroundColor: "rgba(75,75,75,0.2)",
          justifyContent: "space-evenly",
          alignItems: "center",
          borderRadius: 15,
          //   borderTopLeftRadius: 10,
        }}
      >
        <View
          style={{
            backgroundColor: "white",
            height: width * 0.68,
            width: width * 0.68,
            justifyContent: "center",
            alignItems: "center",
            borderRadius: 10,
          }}
        >
          <QRCode
            {...elementProps("ShareDevice_QR_Code")}
            value={qrSelectedValue}
            size={width * 0.59}
            logo={require("../../../assets/images/logo.png")}
            logoBackgroundColor="black"
            //   logoSize={17}
            logoSize={width * 0.05}
          />
        </View>
      </View>
      <View
        style={{
          paddingTop: "5%",
          paddingHorizontal: "5%",
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            paddingBottom: "3%",
          }}
        >
          <CheckBox
            {...elementProps("ShareDevice_AssignAsAdmin_Checkbox")}
            type={"checkbox"}
            tintColors={{ true: "#F15927", false: SECONDARY }}
            name="red"
            style={{ color: "#fff", borderColor: "#fff" }}
            value={assign_admin}
            onValueChange={(nextvalue) => {
              Setassign_admin(nextvalue), (selectedDevice.is_admin = nextvalue);
              setQrSelectedValue(JSON.stringify(selectedDevice));
            }}
          />
          <Text
            {...elementProps("ShareDevice_AssignAsAdmin")}
            style={{
              fontFamily: "ApercuPro-Medium",
              color: PRIMARY,
              fontWeight: "bold",
              marginLeft: "2%",
            }}
          >
            {Globalstrings.assignAsAdmin}
          </Text>
        </View>
        <Text
          {...elementProps("ShareDevice_QRPrivateMessage")}
          style={{
            fontFamily: "ApercuPro-Medium",
            color: "rgba(255,255,255,0.75)",
            textAlign: "center",
            paddingBottom: "8%",
          }}
        >
          {Globalstrings.qRPrivateMessage}
        </Text>
      </View>
    </SafeAreaView>
  );
};

export default QR;
