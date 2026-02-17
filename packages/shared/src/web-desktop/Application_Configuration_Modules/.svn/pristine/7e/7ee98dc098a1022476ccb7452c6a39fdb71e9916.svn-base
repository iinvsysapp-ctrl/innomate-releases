import RNFS from "react-native-fs";
import { TextExtention, certStorageURL } from "../../constants";
import { saveConsole } from "../applicationLog/console";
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
      saveConsole("error while storing bin data into storage");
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
        let certFile = await JSON.parse("[" + retrieved_data + "]");
        resolve(certFile);
      })
      .catch((err) => {
        saveConsole("error while retrieve bin data from storage");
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
      saveConsole("remove cert file from certStorageURL + certType + TextExtention", certType);
      RNFS.exists(certStorageURL + certType + TextExtention)
        .then(async (result) => {
          saveConsole("does certFile exists => ", result);
          return (
            RNFS.unlink(certStorageURL + certType + TextExtention)
              .then(async (res) => {
                saveConsole("FILE DELETED", certType);
                resolve(res);
              })
              // `unlink` will throw an error, if the item to unlink does not exist
              .catch((err) => {
                saveConsole(err.message);
              })
          );
        })
        .catch((e) => {
          saveConsole(e);
          reject(e);
        });
    } catch (err) {
      saveConsole("error while remove cert file from storage", err);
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
