import CryptoJS from "crypto-js";
import LZString from "lz-string";

export const SETUP_LINK_SECRET_KEY = "iinvsys-provision-2026";

const fromBase64Url = (b64url) => {
	let b64 = b64url.replace(/-/g, "+").replace(/_/g, "/");
	while (b64.length % 4) b64 += "=";
	return b64;
};

// export function decodeConfig(token) {
// 	try {
// 		const encrypted = fromBase64Url(token);
// 		const compressed = CryptoJS.AES.decrypt(encrypted, SETUP_LINK_SECRET_KEY).toString(
// 			CryptoJS.enc.Utf8,
// 		);
// 		if (!compressed) throw new Error("Decryption failed — wrong key or corrupted token");
// 		const json = LZString.decompressFromBase64(compressed);
// 		if (!json) throw new Error("Decompression failed — corrupted token");
// 		return JSON.parse(json);
// 	} catch (e) {
// 		console.error("decodeConfig: failed to decode config token", e);
// 	}
// }

// export function decodeSetupLink(linkOrToken) {
// 	let raw = String(linkOrToken || "").trim();
// 	const m = raw.match(/[?&]config=([^&]+)/);
// 	if (m) raw = m[1];
// 	try {
// 		return decodeConfig(raw);
// 	} catch (e) {
// 		console.error("decodeSetupLink: failed to decode config token", e);
// 	}
// }
const decodeConfig = (token) => {
	try {
		const encrypted = fromBase64Url(token);
		const compressed = CryptoJS.AES.decrypt(encrypted, SETUP_LINK_SECRET_KEY).toString(
			CryptoJS.enc.Utf8,
		);
		if (!compressed) throw new Error("Decryption failed — wrong key or corrupted token");
		const json = LZString.decompressFromBase64(compressed);
		if (!json) throw new Error("Decompression failed — corrupted token");
		return JSON.parse(json);
	} catch (e) {
		console.error("decodeConfig: failed to decode config token", e);
		throw new Error("Invalid setup link");
	}
};

export function decodeSetupLink(linkOrToken) {
	let raw = String(linkOrToken || "").trim();
	if (!raw) throw new Error("Invalid setup link");
	const m = raw.match(/[?&]config=([^&]+)/);
	if (Array.isArray(m) && m.length > 1) raw = m[1];

	const config = decodeConfig(raw);
	if (!config || typeof config !== "object") {
		throw new Error("Invalid setup link");
	}
	return config;
}
