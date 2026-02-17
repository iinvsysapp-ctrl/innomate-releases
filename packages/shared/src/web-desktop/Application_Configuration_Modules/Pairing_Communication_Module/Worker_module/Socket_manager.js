// import TcpSocket from "react-native-tcp-socket";
import TcpSockets from "../../TCP_Socket_Config/src/index";
import { saveConsole } from "../../applicationLog/console";
import {
  CONSOLE_MODE,
  HARDWARE_TYPE,
  LOG_TYPE,
} from "../../commonConfiguration/commonConstants";

// const { TcpSockets } = NativeModules;
const infoLog = "[info] ";
const errorLog = "[err] ";
const warnLog = "[warn]";
const JSFile = "TcpSocket.js ";

const withRetries =
  ({ attempt, maxRetries, delay }) =>
  async (...args) => {
    let retryCount = 0;
    do {
      try {
        return await attempt(...args);
      } catch (error) {
        const isLastAttempt = retryCount === maxRetries;
        if (isLastAttempt) {
          return Promise.reject(error);
        }
      }

      // Wait for the exponentially increasing delay period before
      // retrying again.
      await new Promise((resolve) => setTimeout(resolve, delay));
    } while (retryCount++ < maxRetries);
  };

export const createTcpSocket = async (IP, TIMEOUT) => {
  let id, client;
  let timeout = new Promise((resolve, reject) => {
    id = setTimeout(() => {
      clearTimeout(id);

      // if (client){
      //   if (typeof client.destroy == "function") {
      //     client.destroy();
      //     saveConsole(infoLog, JSFile, "if client destroy function", typeof client.destroy);
      //   } else {
      //     saveConsole(infoLog, JSFile, "else client destroy function", typeof client.destroy);
      //   }
      // }
      reject("Timed out in " + TIMEOUT + "ms.");
    }, TIMEOUT);
  });
  let promise = new Promise(async (resolve, reject) => {
    const OPTIONS = {
      port: 3332,
      host: IP,
      interface: "wifi",
      // timeout: 20000,
      ca: require("../../commonAssets/cert/cacert.pem"),
    };
    try {
      client = TcpSockets.connectTLS(OPTIONS, async () => {
        resolve(client);
      });
      client.on("error", (err) => {
        saveConsole(
          LOG_TYPE[0],
          CONSOLE_MODE[7],
          HARDWARE_TYPE.SOCKET,
          "Error in client(creation) " + JSON.stringify(err)
        );
      });
      client.on("close", (cls) => {
        saveConsole(
          LOG_TYPE[0],
          CONSOLE_MODE[7],
          HARDWARE_TYPE.SOCKET,
          "socket closed(creation) " + cls
        );
      });
    } catch (error) {
      reject("socket is not connected", error);
    }
  });
  return Promise.race([promise, timeout]).finally(() => {
    clearTimeout(id);
  });
};

export const wrapperCreateSocket = withRetries({
  attempt: createTcpSocket,
  maxRetries: 0,
  delay: 10000,
});

export const ota_wrapperCreateSocket = withRetries({
  attempt: createTcpSocket,
  maxRetries: 2,
  delay: 10000,
});
