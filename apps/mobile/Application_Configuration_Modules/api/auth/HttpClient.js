import React, { Component } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { APP_CONFIG, log } from "@packages/shared";
import { PRODUCT_TYPE } from "../../../constants";

// Global request toggle: true → requests hit the server, false → cancelled.
const API = true;

if (PRODUCT_TYPE != "5") {
	axios.interceptors.request.use(async (config) => {
		const token = await AsyncStorage.getItem("userToken");
		if (API) {
			if (token != null) {
				var interupt = { "x-auth-token": token };
				config.headers = Object.assign(config.headers, interupt);
			}
		} else {
			axios.CancelToken();
		}
		//  else {
		//   tempToken = getTempToken();
		//   if (tempToken != null) {
		//     var interupt = { "x-auth-token": tempToken };
		//     config.headers = Object.assign(config.headers, interupt);
		//   }
		// }
		//  config.url= join(APP_CONFIG.BASEURL, config.url);

		return config;
	});

	axios.interceptors.response.use(
		(res) => {
			// saveConsole("res", res);
			return res;
		},
		(err) => {
			log.sys("axios.interceptors.response", err);
			if (err.toString() == "Error: Request failed with status code 401") {
				// toastShow("Unauthorized User");
			}
			return err;
		},
	);
}

export const httpClient = axios;
