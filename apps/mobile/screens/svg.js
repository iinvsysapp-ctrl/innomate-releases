import { elementProps } from "@packages/shared";
import React, { Component } from "react";

import Svg, {
  Path,
  G,
  Rect,
  Circle,
  Defs,
  LinearGradient,
  Stop,
  RadialGradient,
  Ellipse,
  Text,
  TSpan,
} from "react-native-svg";
import LocalStrings from "../config/localization";
import { saveConsole } from "../Application_Configuration_Modules/applicationLog/console";
import EventEmitter from "react-native-eventemitter";
import { ActivityIndicator, View } from "react-native";
import {
  SERVER,
  BLE,
  WIFI,
  MDNS,
} from "../Application_Configuration_Modules/Pairing_Communication_Module/config/communicationConfig";
import ConnectionHandler from "../Application_Configuration_Modules/Pairing_Communication_Module/Communication_Module/establish_Communication";
import { width } from "../config/theme";

/* SVGR has dropped some elements not supported by react-native-svg: filter */

export default class SvgComponent extends Component {
  constructor(props) {
    super(props);
    this.state = {
      onColour:
        this.props.OnOff != undefined && this.props.OnOff == true
          ? ["#8FFF00", "#8FFF00", "#8FFF00"]
          : ["#FF0505", "#FF0505", "#FF0505"],
      connected: this.props.connection,
      lconn: this.props.localConnection,
      serconn: this.props.serverConnection,
      temp: this.props.temp,
      power: this.props.power,
      voltage: this.props.voltage,
      current: this.props.current,
      geezer_name: this.props.geezer_name,
      loading: this.props.loading,
      temp_connect_status: this.props.temp_connect_status,
      connectionType: this.props.serial_no
        ? ConnectionHandler.messageSendingStatus?.get(this.props.serial_no)
        : false,
    };
  }
  componentDidMount() {
    // saveConsole(
    //  " componentDidMount this. props.temp ============>" + this.props.temp,
    //  this.props.current,
    //  this.props.voltage,
    //  this.props.OnOff != undefined && this.props.OnOff == true
    // );
    // saveConsole(
    //  "connectionType details ",
    //  this.props.connectionType,
    //  typeof this.props.connectionType,
    //  this.props.serial_no
    // );
    // saveConsole(
    //  "connectionType details1 ",
    //  this.props.serial_no
    //   ? ConnectionHandler.messageSendingStatus.get(this.props.serial_no)
    //   : false,
    //  this.props.serial_no
    // );
  }

  componentDidUpdate(prevProps) {
    if (this.props !== prevProps) {
      this.setState({
        onColour:
          this.props.OnOff != undefined && this.props.OnOff == true
            ? ["#8FFF00", "#8FFF00", "#8FFF00"]
            : ["#FF0505", "#FF0505", "#FF0505"],
        connected: this.props.connection,
        lconn: this.props.localConnection,
        serconn: this.props.serverConnection,
        temp: this.props.temp,
        power: this.props.power,
        voltage: this.props.voltage,
        current: this.props.current,
        geezer_name: this.props.geezer_name,
        loading: this.props.loading,
        temp_connect_status: this.props.temp_connect_status,
      });
    }
  }
  wattCalculation = (value) => {
    // saveConsole("Function Name wattCalculation", value);
    var value1;
    if (value >= 1000) {
      value1 = value / 1000;
      if (value1 >= 1000) {
        value1 = value1 / 1000;
        return value1.toFixed(1) + "MW";
      } else {
        return value1.toFixed(1) + "KW";
      }
    } else {
      return value + "W";
    }
  };
  // opacity={this.state.connected ? 1 : 0.5}
  //      width={this.props.height * 0.6}
  //      height={this.props.height}
  //      // width={198}
  //      // height={265}
  //      viewBox="0 0 198 265"
  //      fill="none"
  //      xmlns="http://www.w3.org/2000/svg"
  render() {
    return (
      <>
        {(this.props.loading ||
          (!(this.props.auth_status == 2) && this.props.auth_status != undefined)) && (
          <View
            style={{
              height: "100%",
              position: "absolute",
              zIndex: 1,
              justifyContent: "center",
              alignItems: "center",
              width: "100%",
              backgroundColor: "rgba(0,0,0,0)",
            }}
          >
            <ActivityIndicator size="large" color="black" />
          </View>
        )}
        <Svg
          opacity={this.state.connected || this.state.lconn || this.state.serconn ? 1 : 0.5}
          width={width - 50}
          height={101}
          viewBox="0 0 332 101"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          {...this.props}
          // {...this.props.elementProps(`PairedGeyser_Img_svg_${this.props.index}`)}
          {...(typeof this.props.elementProps === "function"
            ? this.props.elementProps(`PairedGeyser_Img_svg_${this.props.index}`)
            : {})}
        >
          <G filter="url(#filter0_d_2624_53)">
            <Path
              d="M323.215 4H9.108C6.67 4 4.586 5.747 4.233 8.158 1.366 27.75-1.271 65.16 4.132 95.988c.41 2.344 2.467 4.015 4.845 4.015h312.316c2.153 0 4.073-1.367 4.612-3.45 4.973-19.254 7.097-62.31 2.093-88.684C327.565 5.586 325.539 4 323.215 4z"
              fill="url(#paint0_linear_2624_53)"
            />
            <Path
              d="M323.215 4H9.108C6.67 4 4.586 5.747 4.233 8.158 1.366 27.75-1.271 65.16 4.132 95.988c.41 2.344 2.467 4.015 4.845 4.015h312.316c2.153 0 4.073-1.367 4.612-3.45 4.973-19.254 7.097-62.31 2.093-88.684C327.565 5.586 325.539 4 323.215 4z"
              fill="url(#paint1_linear_2624_53)"
            />
            <Path
              d="M323.215 4H9.108C6.67 4 4.586 5.747 4.233 8.158 1.366 27.75-1.271 65.16 4.132 95.988c.41 2.344 2.467 4.015 4.845 4.015h312.316c2.153 0 4.073-1.367 4.612-3.45 4.973-19.254 7.097-62.31 2.093-88.684C327.565 5.586 325.539 4 323.215 4z"
              stroke="#CBCBCB"
            />
          </G>
          <Path
            d="M1.656 66.3C.762 51.286.437 29.82 2.963 13.114 3.781 7.7 8.6 4 14.074 4h303.452c5.694 0 10.613 4 11.363 9.645 2.21 16.643 3.286 40.905.54 55.818-.877 4.762-5.278 7.682-10.121 7.682H13.37c-6.174 0-11.347-4.682-11.714-10.845z"
            stroke="#CBCBCB"
          />
          <Path
            d="M313.693 77.144H19.285c0 14.392 3.663 22.011 3.663 22.011l287.082.847c1.831 0 3.663-4.572 3.663-22.858z"
            fill="#888"
            stroke="#CBCBCB"
          />
          <G filter="url(#filter1_d_2624_53)">
            <Rect
              x={28.4282}
              y={80.0027}
              width={274.293}
              height={12.8575}
              rx={2}
              fill="url(#paint2_linear_2624_53)"
            />
          </G>
          <G filter="url(#filter2_i_2624_53)">
            <Path
              d="M24.527 88.863a2 2 0 011.98-1.718h278.136c.995 0 1.839.732 1.98 1.718l1.259 8.858a2 2 0 01-1.98 2.281H25.247a2 2 0 01-1.98-2.281l1.26-8.858z"
              fill="url(#paint3_linear_2624_53)"
            />
          </G>
          <G fill="#C4C4C4" stroke="#CBCBCB">
            <Path d="M103.403 93.575v5h2.286V86.432h-.458c-.304 1.428-1.097 4.857-1.828 7.143zM107.567 91.946c.228-.731.646-.366 1.108-.736.656-.524.227-1.553-.435-2.07a2.019 2.019 0 01-.773-1.482l-.409-7.656v11.89c0 .14.114.253.253.253a.275.275 0 00.256-.2z" />
          </G>
          <G fill="#C4C4C4" stroke="#CBCBCB">
            <Path d="M192.09 93.575v5h2.286V86.432h-.457c-.305 1.428-1.097 4.857-1.829 7.143zM196.258 91.946c.228-.731.646-.366 1.108-.736.656-.524.227-1.553-.435-2.07a2.019 2.019 0 01-.773-1.482l-.409-7.656v11.89c0 .14.114.253.253.253.119 0 .22-.085.256-.2z" />
          </G>
          <G fill="#C4C4C4" stroke="#CBCBCB">
            <Path d="M299.979 92.144v5h2.285V85h-.457c-.305 1.428-1.097 4.857-1.828 7.143zM304.147 90.516c.228-.73.646-.366 1.108-.735.656-.525.226-1.554-.435-2.071a2.02 2.02 0 01-.774-1.481l-.408-7.657v11.89c0 .14.113.254.253.254.119 0 .22-.086.256-.2z" />
          </G>
          <G fill="#C4C4C4" stroke="#CBCBCB">
            <Path d="M25.686 92.144v5h2.286V85.002h-.457c-.305 1.43-1.097 4.858-1.829 7.143zM29.851 90.517c.228-.731.646-.366 1.109-.736.656-.524.226-1.553-.436-2.07a2.019 2.019 0 01-.773-1.482l-.408-7.656v11.89c0 .14.113.253.252.253.12 0 .22-.085.256-.2z" />
          </G>
          <Path
            d="M313.692 78.059H19.285c0 14.392 3.663 22.011 3.663 22.011l287.081-.068c1.832 0 3.663-3.657 3.663-21.943z"
            fill="url(#paint4_linear_2624_53)"
          />
          {/* <Rect
            x={303}
            y={53}
            width={13.9}
            height={13.9}
            rx={1}
            fill={
              this.state?.OnOff == false &&
              this.state.current <= "0" &&
              this.state.voltage <= "0"
                ? "#FF0505"
                : "#8FFF00"
            }
          /> */}
          {/* <G>
            <Path
              d="M257.71 14.71L252 9h-1v7.59L246.41 12 245 13.41l5.59 5.59-5.59 5.59 1.41 1.41 4.59-4.59V29h1l5.71-5.71-4.3-4.29 4.3-4.29zM253 12.83l1.88 1.88-1.88 1.88v-3.76zm1.88 10.46L253 25.17v-3.76l1.88 1.88z"
              fill={this.state.connectionType == BLE ? "#0287BF" : "#777"}
            />
            <Path
              d="M270 16l2 2c4.97-4.97 13.03-4.97 18 0l2-2c-6.07-6.07-15.92-6.07-22 0zm8 8l3 3 3-3a4.237 4.237 0 00-6 0zm-4-4l2 2a7.074 7.074 0 0110 0l2-2c-3.86-3.86-10.13-3.86-14 0zM309.14 10.386c-2.058.672-5.166 3.906-5.796 6.006-1.134 3.822-.336 7.098 2.436 9.828 3.906 3.948 9.534 3.948 13.44 0 3.948-3.906 3.948-9.534 0-13.44-2.73-2.73-6.3-3.57-10.08-2.394zm2.94 2.394c0 1.89-.084 2.1-.924 2.1-.546 0-1.218-.168-1.554-.378-.882-.546.882-3.318 2.394-3.78.042-.042.084.882.084 2.058zm2.982-.126c1.008 1.596.672 2.226-1.176 2.226-.882 0-.966-.21-.966-2.1 0-2.436.672-2.478 2.142-.126zm-6.048.084c-.672 1.218-1.092 1.554-1.638 1.344-1.176-.42-1.05-1.008.462-2.016 1.974-1.344 2.226-1.218 1.176.672zm8.106-.714c1.512 1.05 1.638 1.638.504 2.058-.546.21-.966-.126-1.638-1.344-1.05-1.89-.798-2.016 1.134-.714zm-9.408 4.284c-.126.672-.252 1.554-.252 1.974 0 .672-.336.798-1.89.798-2.184 0-2.352-.42-1.092-3.234.798-1.722.84-1.764 2.142-1.26 1.176.462 1.302.63 1.092 1.722zm12.768-.504c1.302 2.856 1.176 3.276-1.05 3.276-1.554 0-1.89-.126-1.89-.798 0-.42-.126-1.344-.252-2.016-.252-1.176-.084-1.344 2.268-2.184.084-.042.504.756.924 1.722zm-9.114-.084c.546 0 .714.378.714 1.68v1.68h-1.89c-2.016 0-2.1-.126-1.638-2.52.252-1.092.42-1.302 1.176-1.092.504.126 1.218.252 1.638.252zm5.082.882c.462 2.352.378 2.478-1.638 2.478h-1.89v-1.638c0-1.722-.042-1.722 2.772-2.1.252 0 .588.546.756 1.26zm-8.988 4.116c0 .42.126 1.302.252 1.974.21 1.092.084 1.26-1.092 1.722-1.302.504-1.344.462-2.142-1.26-1.26-2.814-1.092-3.234 1.092-3.234 1.554 0 1.89.126 1.89.798zm4.62.84c0 1.554-.084 1.638-1.554 1.848-.84.168-1.596.21-1.68.168-.042-.084-.21-.924-.378-1.89l-.294-1.764H312.08v1.638zm4.452.126c-.168.966-.336 1.806-.378 1.89-.084.042-.84 0-1.68-.168-1.47-.21-1.554-.294-1.554-1.848V19.92H316.826l-.294 1.764zm4.788-1.05c0 .42-.378 1.554-.798 2.52-.798 1.722-.84 1.764-2.142 1.26-1.176-.462-1.302-.63-1.092-1.722.126-.672.252-1.554.252-1.974 0-.672.336-.798 1.89-.798 1.512 0 1.89.126 1.89.714zm-9.24 5.586c0 2.436-.672 2.478-2.142.126-1.008-1.596-.672-2.226 1.218-2.226.84 0 .924.21.924 2.1zm3.318-1.722c.462.294.42.63-.336 1.848-1.47 2.352-2.142 2.31-2.142-.126 0-1.89.084-2.1.966-2.1.504 0 1.176.168 1.512.378zm-5.67 3.318c-.168.252-2.52-1.092-3.066-1.764-.462-.546-.42-.714.42-1.05.882-.294 1.134-.168 1.89 1.176.462.84.84 1.554.756 1.638zm8.778-2.226c.042.42-2.52 2.31-3.108 2.31-.168 0 .084-.756.588-1.638.714-1.26 1.05-1.554 1.68-1.344.42.168.798.462.84.672z"
              fill="#777"
            />
            
          </G> */}
          <G>
            <Path
              d="M270 16l2 2c4.97-4.97 13.03-4.97 18 0l2-2c-6.07-6.07-15.92-6.07-22 0zm8 8l3 3 3-3a4.237 4.237 0 00-6 0zm-4-4l2 2a7.074 7.074 0 0110 0l2-2c-3.86-3.86-10.13-3.86-14 0z"
              fill={
                (this.state.connectionType == WIFI || this.state.connectionType == MDNS) &&
                this.state.lconn
                  ? "#0287BF"
                  : "#777"
              }
              {...(typeof this.props.elementProps === "function"
                ? this.props.elementProps(
                    `PairedGeyser_Img_svg_STA_${this.props.index}_${
                      (this.state.connectionType === WIFI ||
                        this.state.connectionType === MDNS) &&
                      this.state.lconn
                        ? "blue"
                        : "grey"
                    }`
                  )
                : {})}
              //  {...this.props.elementProps(`PairedGeyser_Img_svg_STA_${this.props.index}`)}
            />
            <Path
              d="M309.14 10.386c-2.058.672-5.166 3.906-5.796 6.006-1.134 3.822-.336 7.098 2.436 9.828 3.906 3.948 9.534 3.948 13.44 0 3.948-3.906 3.948-9.534 0-13.44-2.73-2.73-6.3-3.57-10.08-2.394zm2.94 2.394c0 1.89-.084 2.1-.924 2.1-.546 0-1.218-.168-1.554-.378-.882-.546.882-3.318 2.394-3.78.042-.042.084.882.084 2.058zm2.982-.126c1.008 1.596.672 2.226-1.176 2.226-.882 0-.966-.21-.966-2.1 0-2.436.672-2.478 2.142-.126zm-6.048.084c-.672 1.218-1.092 1.554-1.638 1.344-1.176-.42-1.05-1.008.462-2.016 1.974-1.344 2.226-1.218 1.176.672zm8.106-.714c1.512 1.05 1.638 1.638.504 2.058-.546.21-.966-.126-1.638-1.344-1.05-1.89-.798-2.016 1.134-.714zm-9.408 4.284c-.126.672-.252 1.554-.252 1.974 0 .672-.336.798-1.89.798-2.184 0-2.352-.42-1.092-3.234.798-1.722.84-1.764 2.142-1.26 1.176.462 1.302.63 1.092 1.722zm12.768-.504c1.302 2.856 1.176 3.276-1.05 3.276-1.554 0-1.89-.126-1.89-.798 0-.42-.126-1.344-.252-2.016-.252-1.176-.084-1.344 2.268-2.184.084-.042.504.756.924 1.722zm-9.114-.084c.546 0 .714.378.714 1.68v1.68h-1.89c-2.016 0-2.1-.126-1.638-2.52.252-1.092.42-1.302 1.176-1.092.504.126 1.218.252 1.638.252zm5.082.882c.462 2.352.378 2.478-1.638 2.478h-1.89v-1.638c0-1.722-.042-1.722 2.772-2.1.252 0 .588.546.756 1.26zm-8.988 4.116c0 .42.126 1.302.252 1.974.21 1.092.084 1.26-1.092 1.722-1.302.504-1.344.462-2.142-1.26-1.26-2.814-1.092-3.234 1.092-3.234 1.554 0 1.89.126 1.89.798zm4.62.84c0 1.554-.084 1.638-1.554 1.848-.84.168-1.596.21-1.68.168-.042-.084-.21-.924-.378-1.89l-.294-1.764H312.08v1.638zm4.452.126c-.168.966-.336 1.806-.378 1.89-.084.042-.84 0-1.68-.168-1.47-.21-1.554-.294-1.554-1.848V19.92H316.826l-.294 1.764zm4.788-1.05c0 .42-.378 1.554-.798 2.52-.798 1.722-.84 1.764-2.142 1.26-1.176-.462-1.302-.63-1.092-1.722.126-.672.252-1.554.252-1.974 0-.672.336-.798 1.89-.798 1.512 0 1.89.126 1.89.714zm-9.24 5.586c0 2.436-.672 2.478-2.142.126-1.008-1.596-.672-2.226 1.218-2.226.84 0 .924.21.924 2.1zm3.318-1.722c.462.294.42.63-.336 1.848-1.47 2.352-2.142 2.31-2.142-.126 0-1.89.084-2.1.966-2.1.504 0 1.176.168 1.512.378zm-5.67 3.318c-.168.252-2.52-1.092-3.066-1.764-.462-.546-.42-.714.42-1.05.882-.294 1.134-.168 1.89 1.176.462.84.84 1.554.756 1.638zm8.778-2.226c.042.42-2.52 2.31-3.108 2.31-.168 0 .084-.756.588-1.638.714-1.26 1.05-1.554 1.68-1.344.42.168.798.462.84.672z"
              fill={this.state.serconn ? "#0287BF" : "#777"}
              {...(typeof this.props.elementProps === "function"
                ? this.props.elementProps(
                    `PairedGeyser_Img_svg_remote_${this.props.index}_${
                      this.state.serconn ? "blue" : "grey"
                    }`
                  )
                : {})}
              //  {...this.props.elementProps(`PairedGeyser_Img_svg_remote_${this.props.index}`)}
            />
            <Path
              d="M257.71 14.71L252 9h-1v7.59L246.41 12 245 13.41l5.59 5.59-5.59 5.59 1.41 1.41 4.59-4.59V29h1l5.71-5.71-4.3-4.29 4.3-4.29zM253 12.83l1.88 1.88-1.88 1.88v-3.76zm1.88 10.46L253 25.17v-3.76l1.88 1.88z"
              fill={this.state.connectionType == BLE ? "#0287BF" : "#777"}
              {...(typeof this.props.elementProps === "function"
                ? this.props.elementProps(
                    `PairedGeyser_Img_svg_ble_${this.props.index}_${
                      this.state.connectionType == BLE ? "blue" : "grey"
                    }`
                  )
                : {})}
              //  {...this.props.elementProps(`PairedGeyser_Img_svg_ble_${this.props.index}`)}
            />
            <G clipPath="url(#clip0_2624_53)">
              <Path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M225.501 18.392h2.669v-4.377c0-.368-.15-.701-.392-.944a1.332 1.332 0 00-1.887 0 1.332 1.332 0 00-.393.944v4.377h.003zM206.421 10a2.42 2.42 0 011.712 4.133 2.412 2.412 0 01-1.712.71 2.423 2.423 0 010-4.844zm.897 1.523a1.266 1.266 0 00-1.795 0 1.268 1.268 0 00.898 2.167c.349 0 .667-.141.897-.372a1.272 1.272 0 000-1.795zm7.65 14.444c.925 0 1.731-.276 2.417-.833.692-.557 1.073-1.254 1.144-2.092h2.446c-.048.868-.343 1.692-.891 2.473-.553.781-1.286 1.407-2.202 1.873a6.386 6.386 0 01-2.911.696c-2.053 0-3.693-.685-4.908-2.057-1.21-1.373-1.82-3.254-1.82-5.639v-.434c0-1.468.272-2.779.811-3.92.539-1.145 1.315-2.035 2.325-2.67 1.009-.635 2.201-.948 3.578-.948 1.697 0 3.104.505 4.227 1.521 1.119 1.016 1.715 2.336 1.793 3.95h-2.448c-.071-.977-.443-1.78-1.11-2.41-.662-.629-1.487-.944-2.464-.944-1.311 0-2.325.473-3.051 1.416-.72.948-1.083 2.311-1.083 4.104v.486c0 1.74.359 3.083 1.078 4.022.715.934 1.74 1.406 3.069 1.406zm14.851-12.1a.342.342 0 010-.686h1.9a.342.342 0 110 .685h-1.9zm0 1.929a.342.342 0 010-.685h1.9a.342.342 0 110 .685h-1.9zm0 1.932a.342.342 0 110-.685h1.9a.342.342 0 110 .685h-1.9zm0 1.93a.342.342 0 110-.686h1.9a.342.342 0 110 .686h-1.9zm0 1.93a.342.342 0 110-.686h1.9a.342.342 0 110 .685h-1.9zm-.964.408a3.574 3.574 0 11-4.035-.041v-7.94c0-.555.226-1.06.594-1.425a2.012 2.012 0 012.852 0c.366.365.594.87.594 1.425v7.981h-.005z"
                fill={
                  this.state.temp !== undefined &&
                  this.state.temp !== "" &&
                  this.state.temp != "255"
                    ? "#0287BF"
                    : "#777"
                }
                {...(typeof this.props.elementProps === "function"
                  ? this.props.elementProps(`PairedGeyser_Img_svg_temp_${this.props.index}`)
                  : {})}
                // {...this.props.elementProps(`PairedGeyser_Img_svg_temp_${this.props.index}`)}
              />
            </G>
          </G>
          <Path
            d="M162.272 34.746L138 16l42.548 14.713-12.487 11.319L193 67l-41.965-22.068 11.237-10.186z"
            fill={this.state.onColour[0]}
            {...(typeof this.props.elementProps === "function"
              ? this.props.elementProps(`PairedGeyser_Img_svg_z_${this.props.index}`)
              : {})}
            // {...this.props.elementProps(`PairedGeyser_Img_svg_z_${this.props.index}`)}
          />
          <Text
            fill="#000"
            xmlSpace="preserve"
            style={{
              whiteSpace: "pre",
            }}
            fontFamily="Ticking Timebomb BB"
            fontSize={14}
            letterSpacing="0em"
            {...(typeof this.props.elementProps === "function"
              ? this.props.elementProps(`PairedGeyser_Img_svg_name_${this.props.index}`)
              : {})}
            // {...this.props.elementProps(`PairedGeyser_Img_svg_name_${this.props.index}`)}
          >
            <TSpan x={25} y={47.5}>
              {this.props.geezer_name}
            </TSpan>
          </Text>
          <Defs>
            <LinearGradient
              id="paint0_linear_2624_53"
              x1={165.928}
              y1={4}
              x2={165.928}
              y2={100.003}
              gradientUnits="userSpaceOnUse"
            >
              <Stop stopColor="#E0E0E0" />
              <Stop offset={0.125} stopColor="#D6D6D6" stopOpacity={0.875} />
              <Stop offset={0.258245} stopColor="#E2E2E2" />
              <Stop offset={0.414265} stopColor="#E3E3E3" />
              <Stop offset={0.538006} stopColor="#E3E3E3" />
              <Stop offset={0.629466} stopColor="#E3E3E3" />
              <Stop offset={0.708333} stopColor="#E7E7E7" />
              <Stop offset={0.791667} stopColor="#E8E8E8" />
              <Stop offset={0.880208} stopColor="#D0D0D0" />
              <Stop offset={0.90625} stopColor="#CFCFCF" />
              <Stop offset={0.947917} stopColor="#C9C9C9" />
              <Stop offset={0.979167} stopColor="silver" />
            </LinearGradient>
            <LinearGradient
              id="paint1_linear_2624_53"
              x1={28.4293}
              y1={4}
              x2={28.4293}
              y2={100.003}
              gradientUnits="userSpaceOnUse"
            >
              <Stop stopColor="#C7C7C7" />
              <Stop offset={0.130208} stopColor="#E2E2E2" />
              <Stop offset={0.244792} stopColor="#EDEDED" />
              <Stop offset={0.375} stopColor="#F4F4F4" />
              <Stop offset={0.510417} stopColor="#F7F7F7" />
              <Stop offset={0.630557} stopColor="#F6F6F6" />
              <Stop offset={0.765057} stopColor="#F7F7F7" />
              <Stop offset={0.883418} stopColor="#CACACA" />
            </LinearGradient>
            <LinearGradient
              id="paint2_linear_2624_53"
              x1={165.575}
              y1={80.0027}
              x2={165.575}
              y2={92.8602}
              gradientUnits="userSpaceOnUse"
            >
              <Stop stopColor="#CECCCC" />
              <Stop offset={0.130208} stopColor="#C6C5C5" />
              <Stop offset={0.307292} stopColor="#B7B7B7" />
              <Stop offset={0.494792} stopColor="#AEAEAE" />
              <Stop offset={0.697917} stopColor="#9A9A9A" />
              <Stop offset={0.885417} stopColor="#828282" />
            </LinearGradient>
            <LinearGradient
              id="paint3_linear_2624_53"
              x1={165.575}
              y1={87.1448}
              x2={165.575}
              y2={100.002}
              gradientUnits="userSpaceOnUse"
            >
              <Stop stopColor="#CECCCC" />
              <Stop offset={0.130208} stopColor="#C6C5C5" />
              <Stop offset={0.307292} stopColor="#B7B7B7" />
              <Stop offset={0.494792} stopColor="#AEAEAE" />
              <Stop offset={0.697917} stopColor="#9A9A9A" />
              <Stop offset={0.885417} stopColor="#828282" />
              <Stop offset={0.994792} stopColor="#868383" />
            </LinearGradient>
            <LinearGradient
              id="paint4_linear_2624_53"
              x1={166.488}
              y1={78.0588}
              x2={166.488}
              y2={100.917}
              gradientUnits="userSpaceOnUse"
            >
              <Stop stopColor="#F6F6F6" />
              <Stop offset={0.333333} stopColor="#D6D6D6" stopOpacity={0} />
              <Stop offset={0.651042} stopColor="#CBCBCB" />
              <Stop offset={0.979167} stopColor="#CBCBCB" />
            </LinearGradient>
          </Defs>
        </Svg>
      </>
    );
  }
}
