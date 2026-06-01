import RNFS from "react-native-fs";
import { TextExtention, certStorageURL } from "../../constants";
import { log } from "@packages/shared";
/**
 * Storing certFile into Mobile cache storage
 * @param {*} certFile
 * @param {*} certType
 */

export const store_certFile = async (certFile, certType) => {
	return new Promise(async (resolve, reject) => {
		try {
			RNFS.writeFile(certStorageURL + certType + TextExtention, certFile, "ascii")
				.then(async (res) => {
					resolve();
				})
				.catch((er) => {
					reject();
				});
		} catch (err) {
			log.err("while storing bin data into storage", err);
		}
	});
};

/**
 * Retrieving  certFile data from Mobile cache storage
 * @param {*} certType
 * @return certFile
 */
export const retrieve_certFile = async (certType) => {
	return new Promise(async (resolve, reject) => {
		await RNFS.readFile(certStorageURL + certType + TextExtention)
			.then(async (retrieved_data) => {
				try {
					let certFile = await JSON.parse("[" + retrieved_data + "]");
					resolve(certFile);
				} catch (error) {
					log.err("retrieve_certFile JSON.parse", error);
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
 * remove certFile data into Mobile cache storage
 * @param {*} certType
 */
export const remove_certFile = async (certType) => {
	return new Promise(async (resolve, reject) => {
		try {
			log.sys("remove cert file from certStorageURL + certType", certType);
			RNFS.exists(certStorageURL + certType + TextExtention)
				.then(async (result) => {
					log.sys("certFile exist", result);
					return (
						RNFS.unlink(certStorageURL + certType + TextExtention)
							.then(async (res) => {
								log.sys("FILE DELETED", certType);
								resolve(res);
							})
							// `unlink` will throw an error, if the item to unlink does not exist
							.catch((err) => {
								log.err("remove_certFile unlink", err);
							})
					);
				})
				.catch((e) => {
					log.err("remove_certFile exists", e);
					reject(e);
				});
		} catch (err) {
			log.err("while remove cert file from storage", err);
		}
	});
};

// create a path you want to delete
// var path = RNFS.DocumentDirectoryPath + '/test.txt';

// return RNFS.unlink(path)
//   .then(() => {

//   })
//   // `unlink` will throw an error, if the item to unlink does not exist
//   .catch((err) => {

//   });
