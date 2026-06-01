import { trackPromise } from "react-promise-tracker";
import axios from "axios";
import { API_IDS } from "../commonConfiguration/commonConstants";
import { log } from "@packages/shared";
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
	log.sys("SEND API_ID: Data: API call to", { API_IDS: API_IDS[35], Method, URL });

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
				log.sys("RECV API_ID: Data: API response", { API_IDS: API_IDS[35], Method, data: JSON.stringify(response.data) });
				return response.data;
			})
			.catch((err) => {
				log.err("API call to failed", { Method, URL, err });
				throw err;
			}),
	);
};

const certVersCompare_API = (Module_Log_Number = "") => {
	log.sys("SEND API_ID: Data: certVersCompare API call", API_IDS[35]);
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
				log.sys("RECV API_ID: Data: certVersCompare API response", { API_IDS: API_IDS[35], _response: JSON.stringify(response.request._response) });
				return response.request._response;
			})
			.catch((err) => {
				log.err("certVersCompare_API API", err);
			}),
	);
};
export { API_Method_Func, certVersCompare_API };
