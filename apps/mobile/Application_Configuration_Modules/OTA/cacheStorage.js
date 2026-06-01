import { firmwareStorageURL, TextExtention } from "../../constants";
import RNFS from "react-native-fs";
import { log } from "@packages/shared";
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
					log.err("store_binData writeFile", er);
					reject();
				});
		} catch (err) {
			log.err("while storing bin data into storage", err);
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
				try {
					let binData = await JSON.parse("[" + retrieved_data + "]");
					resolve(binData);
				} catch (error) {
					log.err("retrieve_binData JSON.parse", error);
					reject(false);
				}
			})
			.catch((err) => {
				log.err("while retrieve bin data from storage", err);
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
			RNFS.exists(firmwareStorageURL + build_number + TextExtention)
				.then(async (result) => {
					log.sys("does binFile exists", result);
					return (
						RNFS.unlink(firmwareStorageURL + build_number + TextExtention)
							.then(async (res) => {
								log.sys("FILE DELETED", build_number);
								resolve(res);
							})
							// `unlink` will throw an error, if the item to unlink does not exist
							.catch((err) => {
								log.err("remove_binData catch 1", err);
							})
					);
				})
				.catch((e) => {
					log.err("remove_binData catch 2", e);
					reject(e);
				});
		} catch (err) {
			log.err("while remove bin data from storage", err);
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
			log.sys("read_binData", build_number);
			RNFS.exists(firmwareStorageURL + build_number + TextExtention)
				.then((res) => {
					if (res) {
						log.sys("file available");
						resolve(true);
					} else {
						log.sys("no file");
						reject(false);
					}
				})
				.catch((err) => {
					log.err("read_binData inner", err);
					reject(false);
				});
		} catch (err) {
			log.err("read_binData outer", err);
			reject(false);
		}
	});
};
