import { firmwareStorageURL, TextExtention } from "../../constants";
import RNFS from "react-native-fs";
import { CONSOLE_MODE, LOG_TYPE, MODULE_NUMBER } from "../commonConfiguration/commonConstants";
import { saveConsole } from "@packages/shared";
/**
 * Storing binfile data into Mobile cache storage
 * @param {*} binData
 * @param {*} build_number
 */
export const store_binData = async (binData, build_number) => {
	return new Promise(async (resolve, reject) => {
		try {
			RNFS.writeFile(firmwareStorageURL + build_number + TextExtention, binData, "ascii")
				.then(async (res) => {
					resolve();
				})
				.catch((er) => {
					reject();
				});
		} catch (err) {
			saveConsole(
				LOG_TYPE[2],
				CONSOLE_MODE[6],
				MODULE_NUMBER[3] + "187",
				` error while storing bin data into storage ${err}`,
			);
		}
	});
};

/**
 * Retrieving  binfile data from Mobile cache storage
 * @param {*} build_number
 * @return binData
 */
export const retrieve_binData = async (build_number) => {
	return new Promise(async (resolve, reject) => {
		await RNFS.readFile(firmwareStorageURL + build_number + TextExtention)
			.then(async (retrieved_data) => {
				let binData = await JSON.parse("[" + retrieved_data + "]");
				resolve(binData);
			})
			.catch((err) => {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE[6],
					MODULE_NUMBER[3] + "188",
					` error while retrieve bin data from storage ${err}`,
				);
				reject(false);
			});
	});
};

/**
 * remove binfile data into Mobile cache storage
 * @param {*} build_number
 */
export const remove_binData = async (build_number) => {
	return new Promise(async (resolve, reject) => {
		try {
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE[6],
				MODULE_NUMBER[3] + "189",
				` error while retrieve bin data from storage ${err}`,
			);
			RNFS.exists(firmwareStorageURL + build_number + TextExtention)
				.then(async (result) => {
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE[6],
						MODULE_NUMBER[3] + "190",
						` does binFile exists => ${result}`,
					);
					return (
						RNFS.unlink(firmwareStorageURL + build_number + TextExtention)
							.then(async (res) => {
								saveConsole(
									LOG_TYPE[0],
									CONSOLE_MODE[6],
									MODULE_NUMBER[3] + "191",
									` FILE DELETED ${build_number}`,
								);
								resolve(res);
							})
							// `unlink` will throw an error, if the item to unlink does not exist
							.catch((err) => {
								saveConsole(
									LOG_TYPE[2],
									CONSOLE_MODE[6],
									MODULE_NUMBER[3] + "192",
									` remove_binData catch 1 ${err?.message}`,
								);
							})
					);
				})
				.catch((e) => {
					saveConsole(
						LOG_TYPE[2],
						CONSOLE_MODE[6],
						MODULE_NUMBER[3] + "193",
						` remove_binData catch 2 ${e}`,
					);
					reject(e);
				});
		} catch (err) {
			saveConsole(
				LOG_TYPE[2],
				CONSOLE_MODE[6],
				MODULE_NUMBER[3] + "194",
				` error while remove bin data from storage ${err}`,
			);
		}
	});
};

/**
 * remove binfile data into Mobile cache storage
 * @param {*} build_number
 */
export const read_binData = async (build_number) => {
	return new Promise(async (resolve, reject) => {
		try {
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE[6],
				MODULE_NUMBER[3] + "195",
				` read bin data firmwareStorageURL + build_number + TextExtention ${build_number}`,
			);
			RNFS.exists(firmwareStorageURL + build_number + TextExtention)
				.then((res) => {
					if (res) {
						saveConsole(LOG_TYPE[0], CONSOLE_MODE[6], MODULE_NUMBER[3] + "196", ` file available`);
						resolve(true);
					} else {
						saveConsole(LOG_TYPE[2], CONSOLE_MODE[6], MODULE_NUMBER[3] + "197", ` no file`);
						reject(false);
					}
				})
				.catch((err) => {
					saveConsole(
						LOG_TYPE[2],
						CONSOLE_MODE[6],
						MODULE_NUMBER[3] + "198",
						` error message ${(err.message, err.code)}`,
					);
					reject(false);
				});
		} catch (err) {
			saveConsole(
				LOG_TYPE[2],
				CONSOLE_MODE[6],
				MODULE_NUMBER[3] + "199",
				` error while remove bin data from storage ${err}`,
			);
			reject(false);
		}
	});
};
