// import AESCrypto from "react-native-AESCrypto-crypto";
import { security_Config } from "@packages/shared";
import { saveConsole } from "@packages/shared";
import base64 from "react-native-base64";
import { NativeModules } from "react-native";
import {
	setSecurity_context,
	getSecurity_context,
	setConnection_securityDetails,
} from "@packages/shared";
import { CONSOLE_MODE, LOG_TYPE, MODULE_NUMBER } from "../commonConfiguration/commonConstants";

//From AESCrypto security module
const { AESCrypto } = NativeModules;

// BLE secret key must be provided via APP_CONFIG — never hardcode in source.
// Set BLE_SECRET_KEY in your environment/config and ensure it is excluded from version control.
import { APP_CONFIG as _APP_CONFIG } from "@packages/shared";
const secret_Key = _APP_CONFIG?.BLE_SECRET_KEY;
if (!secret_Key) {
	throw new Error("BLE_SECRET_KEY is not configured. Set it in APP_CONFIG.");
}

//Random Number data//
var Random_number;

// converting byte array function

// Use a lookup table to find the index.
const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

const lookup = typeof Uint8Array === "undefined" ? [] : new Uint8Array(256);
for (let i = 0; i < chars.length; i++) {
	lookup[chars.charCodeAt(i)] = i;
}

const byteArrayDecode = async (base64) => {
	let bufferLength = base64.length * 0.75,
		len = base64.length,
		i,
		p = 0,
		encoded1,
		encoded2,
		encoded3,
		encoded4;

	if (base64[base64.length - 1] === "=") {
		bufferLength--;
		if (base64[base64.length - 2] === "=") {
			bufferLength--;
		}
	}

	const arraybuffer = new ArrayBuffer(bufferLength),
		bytes = new Uint8Array(arraybuffer);

	for (i = 0; i < len; i += 4) {
		encoded1 = lookup[base64.charCodeAt(i)];
		encoded2 = lookup[base64.charCodeAt(i + 1)];
		encoded3 = lookup[base64.charCodeAt(i + 2)];
		encoded4 = lookup[base64.charCodeAt(i + 3)];

		bytes[p++] = (encoded1 << 2) | (encoded2 >> 4);
		bytes[p++] = ((encoded2 & 15) << 4) | (encoded3 >> 2);
		bytes[p++] = ((encoded3 & 3) << 6) | (encoded4 & 63);
	}
	return bytes;
};

//random key length always 16
var randomkey_Genrate = async () => {
	return await AESCrypto.randomKey(16);
};

// Encrypt the Payload frame data
export var encrypt_data = async (rawdata, random_value) => {
	var byteArray = rawdata;

	var cipher = [];
	cipher = byteArray;

	var len = cipher.length;
	var len_divided = Math.floor(len / 16);
	var new_len = (len_divided + 1) * 16;
	var pad_Len = new_len - len;
	for (var i = 0; i < pad_Len; i++) {
		cipher.push(0);
	}
	// saveConsole("infoLog", JSName, "pad_Length..", pad_Len);
	// saveConsole("infoLog", JSName, "cipheroverall data..", cipher);
	var base64_Value = base64.encodeFromByteArray(cipher);

	return await AESCrypto.encrypt(base64_Value, secret_Key, random_value, "aes-256-cbc")
		.then(async (ciphered) => {
			//FOR BYTE ARRAY DATA
			var Encrypted_cipherData = await byteArrayDecode(ciphered);
			return Encrypted_cipherData;
		})
		.catch((err) => {
			saveConsole(
				LOG_TYPE[2],
				CONSOLE_MODE[6],
				MODULE_NUMBER[14] + "1",
				`ERROR IN ENCRYPTING ${JSON.stringify(err)}`,
			);
			return false;
		});
};

export var decrypt_data = async (cipher_data, random_value) => {
	var cipher_A = [];
	cipher_data.forEach(function (element) {
		cipher_A.push(element);
	});
	var len = cipher_A.length;
	var len_divided = Math.floor(len / 16);

	var new_len = (len_divided + 1) * 16;

	var pad_Len = new_len - len;
	for (var i = 0; i < pad_Len; i++) {
		cipher_A.push(0);
	}
	try {
		var decoded_datas = base64.encodeFromByteArray(cipher_A);
		var decoded_Cipherdata = await AESCrypto.decrypt(
			decoded_datas,
			secret_Key,
			random_value,
			"aes-256-cbc",
		);
		var original_RawData = await byteArrayDecode(decoded_Cipherdata);
	} catch (error) {
		saveConsole(
			LOG_TYPE[2],
			CONSOLE_MODE[6],
			MODULE_NUMBER[14] + "100",
			`ERROR IN DECRYPTING ${JSON.stringify(error)}`,
		);
	}

	return original_RawData;
};

export var testDecrypt = async (randnumber) => {
	var rawdata = [141, 2, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0];
	var byteArray = rawdata;

	var cipher = [];
	cipher = byteArray;

	var len = cipher.length;
	var len_divided = Math.floor(len / 16);
	var new_len = (len_divided + 1) * 16;
	var pad_Len = new_len - len;

	for (var i = 0; i < pad_Len; i++) {
		cipher.push(0);
	}

	var base64_Value = base64.encodeFromByteArray(cipher);
	var encrypted = await AESCrypto.encrypt(base64_Value, secret_Key, randnumber, "aes-256-cbc");

	var decryptedData = await AESCrypto.decrypt(encrypted, secret_Key, randnumber, "aes-256-cbc");
	var original_RawData = await byteArrayDecode(decryptedData);

	return { encrypted, original_RawData };
};

export const decode_Securitydata = async (data) => {
	if (data?.updated_status == 0) {
		return true;
	} else {
		return false;
	}
};

//Intial authentication message
export const securityAuthentication = async (isPairing, serial_number) => {
	var securityContext_data = getSecurity_context();
	Random_number = await randomkey_Genrate();

	if (isPairing) {
		securityContext_data.default.random_number = Random_number;
		setSecurity_context(securityContext_data);
	}

	if (!isPairing && serial_number) {
		setConnection_securityDetails(
			{
				serial_Number: serial_number,
				randomNumber: Random_number,
			},
			0,
		);
	}
	try {
		var security_Data = {
			security_mode: 1,
			app_id: 0,
			Random_number: Random_number,
			secret_key: 0,
		};
		var { frame, trancact } = await security_Config(security_Data);
		!isPairing && serial_number ? (frame = { frame, trancact }) : "";
		return frame;
	} catch (error) {
		saveConsole(
			LOG_TYPE[2],
			CONSOLE_MODE[6],
			MODULE_NUMBER[14] + "2",
			`ERROR SECURITY MESSAGE AUTHENTICATION ${JSON.stringify(error)}`,
		);
	}
};

//****************genrating secretkey***************//
// export const generateKey = async (password, salt, cost, length) => {

//   var a = await AESCrypto.pbkdf2(password, salt, cost, length);

//   var b = await randomkey_Genrate();
//   return { a, b };
// };
