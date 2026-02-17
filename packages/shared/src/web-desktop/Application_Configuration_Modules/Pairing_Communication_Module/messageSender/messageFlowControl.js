import { saveConsole } from "../../applicationLog/console";
import { check_OTA_status } from "../../OTA/binFileDownload";
export let messageFlowState = true;
let JSName = "messageFlowControl.js";

export const messageFlowControlUpdate = async (data) => {
 // saveConsole("InfoLog", JSName,"messageFlowControlUpdate function called ==> ", data)
 // 0 - no flow control, 1- priority flow control, 2 - full flow control
 if (data.flow_ctrl_ste == 0) {
  // saveConsole("InfoLog", JSName,"messageFlow is updated to ==> ", data.flow_ctrl_ste);
  messageFlowState = true;
  check_OTA_status();
 } else if (data.flow_ctrl_ste == 1) {
  messageFlowState = false;
  // saveConsole("InfoLog", JSName,"messageFlow is updated to ==> ", data.flow_ctrl_ste);
 } else if (data.flow_ctrl_ste == 2) {
  messageFlowState = false;
 } else {
  saveConsole("InfoLog", JSName, "Invalid message flow data ==> ", data.flow_ctrl_ste);
 }
};
