import { trackPromise } from "react-promise-tracker";
import axios from "axios";
import { API_IDS, CONSOLE_MODE, LOG_TYPE } from "../commonConfiguration/commonConstants";
import { saveConsole } from "@packages/shared";
import { httpClient } from "../api/auth/HttpClient";
import { BASEURL_COMMON } from "../api/base_url";

/**
 * @param {string} URL - The API endpoint URL.
 * @param {string} Method - HTTP method (GET, POST, PUT, DELETE).
 * @param {Object} Payload - The data to send with the request (for POST/PUT/DELETE).
 * @param {Object} Config - Optional configuration like headers.
 * @param {string} Module_Log_Number - Log identifier for tracking.
 * @returns {Promise} - The response from the API.
 */
const API_Method_Func = async (
	URL,
	Method = "GET",
	Payload = {},
	Config = {},
	Module_Log_Number = "",
) => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[3],
		Module_Log_Number,
		`SEND API_ID: ${API_IDS[35]} Data: ${Method} API call to ${URL}`,
	);

	return trackPromise(
		httpClient({
			responseType: "json",
			method: Method,
			url: URL,
			data: Payload,
			headers: Config?.headers || { "Content-Type": "application/json" },
			timeout: Config?.timeout || 10000,
		})
			.then((response) => {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`RECV API_ID: ${API_IDS[35]} Data: ${Method} API response ${JSON.stringify(
						response.data,
					)}`,
				);
				return response.data;
			})
			.catch((err) => {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`Error: ${Method} API call to ${URL} failed: ${JSON.stringify(err)}`,
				);
				throw err;
			}),
	);
};

const certVersCompare_API = (Module_Log_Number = "") => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[3],
		Module_Log_Number,
		`SEND API_ID: ${API_IDS[35]} Data: certVersCompare API call`,
	);
	return trackPromise(
		httpClient
			.request({
				responseType: "json",
				url: BASEURL_COMMON + "cert/certCompare",
				method: "get",
				headers: {
					"Content-Type": "application/octet-streamg",
				},
			})
			.then(async (response) => {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`RECV API_ID: ${API_IDS[35]} Data: certVersCompare API response ${JSON.stringify(
						response.request._response,
					)}`,
				);
				return response.request._response;
			})
			.catch((err) => {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE[3],
					Module_Log_Number,
					`Data: setDeviceConDisAPI API Error ${JSON.stringify(err)}`,
				);
			}),
	);
};
export { API_Method_Func, certVersCompare_API };
