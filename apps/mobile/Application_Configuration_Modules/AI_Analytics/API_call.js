import { trackPromise } from "react-promise-tracker";
import { httpClient } from "../api/auth/HttpClient";
import { APP_CONFIG } from "@packages/shared";

const config = {
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000,
};

const setStaticData_API = (Static_Data) => {
  
  return trackPromise(
    httpClient
      .post(APP_CONFIG.BASEURL1 + "implicit/staticData", Static_Data, config)
      .then((response) => response.data)
      .catch((error) => {
        return error;
      })
  );
};

const setSessionData_API = (Static_Data) => {
  return trackPromise(
    httpClient
      .post(APP_CONFIG.BASEURL1 + "implicit/sessionData", Static_Data, config)
      .then((response) => response.data)
      .catch((error) => {
        return error;
      })
  );
};

const setPeriodicData_API = (Static_Data) => {
  return trackPromise(
    httpClient
      .post(APP_CONFIG.BASEURL1 + "implicit/periodicData", Static_Data, config)
      .then((response) => response.data)
      .catch((error) => {
        return error;
      })
  );
};

export { setStaticData_API, setSessionData_API, setPeriodicData_API };
