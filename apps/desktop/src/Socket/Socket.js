import React, { useEffect } from "react";
import io from "socket.io-client";
import eventEmitter from "../store/eventemitter.js";
import {
 CONNECTION_STATUS,
 DEV_SOCKET_IO_ADDRESS_FALSE,
 DEV_SOCKET_IO_ADDRESS_TRUE,
 ERROR,
 INFO,
 MESSAGE_TRANSFER,
 SERVER,
} from "../core/Constant.js";
import { decodePayload } from "../helper/encodeDecode/decode/decode.js";
import { messageDistributer } from "../helper/Common_MessageDistributer/MessageDistributer.js";
import { saveConsoles } from "../core/logManager.js";

let sockets = {};
let allowToCreateSocket = false;
let deviceArray = [];

export function createSocket(serial_no, status) {
 console.error("createSocket called with serial_no:", DEV_SOCKET_IO_ADDRESS_FALSE);
 var options = {
  rejectUnauthorized: false,
  secure: true,
 };
 let socketIOAddress = status ? DEV_SOCKET_IO_ADDRESS_TRUE : DEV_SOCKET_IO_ADDRESS_FALSE;
 var socket = io.connect(socketIOAddress, {
  path: "/socket.io",
  jsonp: true,
  options,
 });

 sockets[serial_no] = socket;
 sockets[serial_no].serialNo = serial_no;
}

export const socketConnectionLisnter = async (associateDevice) => {
 saveConsoles(`${INFO} ${CONNECTION_STATUS} Attempting to establish a socket connection...`);
 try {
  const connect = (data) =>
   saveConsoles(`Connected to the secure server, ${JSON.stringify(data)}`);
  console.log("socket================================>", associateDevice);

  const periodicTemperature = async (data) => {
   saveConsoles(
    `${INFO} ${MESSAGE_TRANSFER} ${
     data.serial_no
    } periodicTemperature function Socket.io. ${JSON.stringify(data)}`
   );
   var Jsondata = await decodePayload(data.payload, data.serial_no);
   messageDistributer(Jsondata, data.serial_no, SERVER);
  };

  const connectStatus = (serial_no, status) => {
   saveConsoles(
    `${INFO} ${MESSAGE_TRANSFER} ${serial_no} connectStatus function Socket.io. ${JSON.stringify(
     status
    )}`
   );
   eventEmitter.emit("setConnection", { data: status, serial_no });
  };

  const disconnect = (allDevicesList) => {
   allDevicesList.forEach(({ serial_no }) => {
    eventEmitter.emit("setConnection", { data: false, serial_no });
   });
  };

  const socket = await window.electron.socketConnection(
   associateDevice,
   connect,
   periodicTemperature,
   connectStatus,
   disconnect
  );

  console.log("Socket Response:", socket); // Log the response here
  return socket; // Ensure the response is returned
 } catch (error) {
  saveConsoles(
   `${ERROR} ${MESSAGE_TRANSFER} Socket connection listener ERROR : ${JSON.stringify(error)}`
  );
 }
};

export const socketDisconnectFunc = async () => {
 try {
  await window.electron.socketDisconnect();
  console.log("Device disconnected");
 } catch (e) {
  saveConsoles(
   `${ERROR} ${MESSAGE_TRANSFER} socketDisconnectFunc socket Disconnect  ERROR : ${JSON.stringify(
    e
   )}`
  );
 }
};

export function emitMessage(frame, data, serialNo, readOnly) {
 try {
  window.electron.sendMessage(frame, data, serialNo, readOnly);
  console.log("Emit message");
 } catch (e) {
  saveConsoles(
   `${ERROR} ${MESSAGE_TRANSFER} emitMessage function ERROR : ${JSON.stringify(e)}`
  );
 }
}

const SocketComponent = (props) => {
 useEffect(() => {
  const initiateSocketConnection = async () => {
   const socins = await socketConnectionLisnter();
   console.log("Socket Instance:", socins);
   props.socketIns(socins);
   console.log("sdfsdfsdfsfsfsdfsdfsdfdsf=>", props);
  };

  initiateSocketConnection();

  return () => {
   socketDisconnectFunc();
  };
 }, []);

 return null;
};

export default SocketComponent;
