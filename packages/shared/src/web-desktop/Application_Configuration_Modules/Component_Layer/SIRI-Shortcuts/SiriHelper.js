import {
  addShortcutListener,
  clearAllShortcuts,
  clearShortcutsWithIdentifiers,
  donateShortcut,
  getShortcuts,
  presentShortcut,
} from "react-native-siri-shortcut";
import { APP_IDENTIFIER, INVOCATION_NAME } from "../../../constants";
import { getAsyncStorage } from "../../commonFunctions/common_appStateHandler";
import { getVA_Actions, setVA_Actions } from "../../pojoFile/common_pojo";
import { store } from "../../../Redux_Architecture/store";
import EventEmitter from "react-native-eventemitter";

/**
 * @description Siri_Handler changes
 */
class Siri_Handler {
  constructor() {
    this.associative_devices = [];
    this.listener = null;
  }

  /**
   *
   * @param {*} d_name
   * @param {*} onoff
   * @returns
   */
  createDynamicShortcutFor_DeviceOnOff(d_name, onoff) {
    const deviceName = d_name.replace(/\s+/g, "");
    const activityType = `${APP_IDENTIFIER}.${onoff}.${deviceName.replace(/\s+/g, "")}`;

    return {
      activityType,
      title: `Turn ${onoff} ${deviceName}`,
      //  suggestedInvocationPhrase: `Ask ${INVOCATION_NAME} to Turn ${onoff} ${deviceName}`,
      suggestedInvocationPhrase: `Turn ${onoff} ${deviceName} ${INVOCATION_NAME}`,
      userInfo: {
        action: onoff,
        name: deviceName,
      },
      persistentIdentifier: activityType,
      isEligibleForSearch: true,
      isEligibleForPrediction: true,
      needsSave: true,
    };
  }

  triggerInitialShortcut = async (associative_devices) => {
    this.associative_devices = associative_devices;
    this.listener && this.listener?.remove();
    this.listener = addShortcutListener(this.shortcutListener_Invocation);
    const initialShortcut = await getShortcuts();
    this.handleSiriShortcut(initialShortcut);
  };

  // Main listener entry point
  shortcutListener_Invocation = async ({ userInfo, activityType }) => {
    if (!this.isValidUserInfo(userInfo)) return;

    const specificDevice = await this.devicename_ToSerial(userInfo);

    if (!specificDevice?.name) return;

    const actionPayload = this.getActionPayload(userInfo.action);
    if (!actionPayload) return; // Invalid action

    const isConnected = this.isDeviceConnected(specificDevice.serial_no);
    if (isConnected) {
      this.triggerOnlineAction(specificDevice.serial_no, actionPayload.action);
    } else {
      this.startTimerVA(specificDevice.serial_no);
      this.triggerOfflineAction(specificDevice.serial_no, actionPayload);
    }
  };

  startTimerVA = (serial_no) => {
    EventEmitter.emit("start_VATimer", true, serial_no);
  };

  stopTimerVA = (serial_no) => {
    EventEmitter.emit("start_VATimer", false, serial_no);
    this.clearVAAction(serial_no);
  };

  // ---------------------- Helpers -------------------------

  isValidUserInfo(userInfo) {
    return userInfo?.name && userInfo?.action;
  }

  isDeviceConnected(serial_no) {
    const connection = store.getState().Connection_type_status.connection_type[serial_no];
    return connection?.connection || false;
  }

  triggerOnlineAction(serial_no, action) {
    EventEmitter.emit("va_event", serial_no, action);
  }

  triggerOfflineAction(serial_no, actionPayload) {
    setVA_Actions(serial_no, actionPayload);
  }

  clearVAAction = (serial_no) => {
    setVA_Actions(serial_no, {});
  };

  getActionPayload(action) {
    switch (action) {
      case "on":
        return { action: 1, name: "on" };
      case "off":
        return { action: 0, name: "off" };
      default:
        return null;
    }
  }

  devicename_ToSerial = async (userInfo) => {
    this.associative_devices = this.associative_devices?.length
      ? this.associative_devices
      : await getAsyncStorage("associativeDevices");
    return this.associative_devices.find((device) => device.name == userInfo.name) || null;
  };

  /**
   *
   * @param {*} initialShortcut
   */
  handleSiriShortcut(initialShortcut) {
    const deviceActionsMap = new Map();
    if (initialShortcut?.length) {
      initialShortcut.forEach((shortcut) => {
        const { name, action } = shortcut.options.userInfo || {};
        if (name && action) {
          if (!deviceActionsMap.has(name)) {
            deviceActionsMap.set(name, new Set());
          }
          deviceActionsMap.get(name).add(action);
        }
      });
    }

    // Step 2: Check each device for missing actions
    const toDonate = [];

    this.associative_devices.forEach((device) => {
      const name = device.name;
      const actions = deviceActionsMap.get(name) || new Set();

      if (!actions.has("on")) {
        toDonate.push({ name, action: "on" });
      }
      if (!actions.has("off")) {
        toDonate.push({ name, action: "off" });
      }
    });
    if (toDonate?.length) {
     
      this.processShortcutsRecursively(toDonate, 0);
    }
  }

  handleVAAction = (serial_no) => {
    let actionStatus = getVA_Actions(serial_no);
    switch (actionStatus?.name) {
      case "on":
        this.clearVAAction(serial_no);
        this.triggerOnlineAction(serial_no, actionStatus.action);
        break;
      case "off":
        this.clearVAAction(serial_no);
        this.triggerOnlineAction(serial_no, actionStatus.action);
        break;
      default:
        break;
    }
  };

  processShortcutsRecursively = (toDonateArray, index) => {
    if (index >= toDonateArray.length) {
      return;
    }

    const { name, action } = toDonateArray[index];

    const shortcut = this.createDynamicShortcutFor_DeviceOnOff(name, action);

    donateShortcut(shortcut);

    presentShortcut(shortcut, (param) => {
      // Call recursively for the next item
      this.processShortcutsRecursively(toDonateArray, index + 1);
    });
  };

  removeOnOffIdentifier = async (deviceName) => {
    this.clearShortcutWithIndetifiers_Func(`${APP_IDENTIFIER}.on.${deviceName}`);
    this.clearShortcutWithIndetifiers_Func(`${APP_IDENTIFIER}.off.${deviceName}`);
  };

  /** 
 LOG  [D: 17/6/2025 T: 18:0:44:473 PM ] 
  *@param specific clear shortcuts Identifier
  * @param {*} shortcutIdentifier
  */
  clearShortcutWithIndetifiers_Func = async (shortcutIdentifier) => {
    try {
      await clearShortcutsWithIdentifiers([shortcutIdentifier]);
    } catch (e) {}
  };

  /**
   *
   */
  async clearShortcuts() {
    try {
      await clearAllShortcuts();
    } catch (e) {}
  }
}

const Siri_Shortcuts = new Siri_Handler();
export default Siri_Shortcuts;
