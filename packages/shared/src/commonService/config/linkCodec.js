// linkCodec.js
// ---------------------------------------------------------------------------
// Setup-link payload codec — must stay in sync with the iinvsys dashboard
// (iinvsysdashnewfolder/src/Components/linkCodec.js), which GENERATES the
// links this module decodes.
//
// Link format:  https://innomateweb-68a02.web.app/setup?config=<token>
//
// Encode pipeline:   JSON  →  LZString compress  →  AES encrypt  →  Base64URL
// Decode pipeline:   Base64URL  →  AES decrypt  →  LZString decompress  →  JSON
// ---------------------------------------------------------------------------
import CryptoJS from "crypto-js";
import LZString from "lz-string";

export const SETUP_LINK_SECRET_KEY = "iinvsys-provision-2026";

const fromBase64Url = (b64url) => {
	let b64 = b64url.replace(/-/g, "+").replace(/_/g, "/");
	while (b64.length % 4) b64 += "=";
	return b64;
};

export function decodeConfig(token) {
	const encrypted = fromBase64Url(token);
	const compressed = CryptoJS.AES.decrypt(encrypted, SETUP_LINK_SECRET_KEY).toString(
		CryptoJS.enc.Utf8,
	);
	if (!compressed) throw new Error("Decryption failed — wrong key or corrupted token");
	const json = LZString.decompressFromBase64(compressed);
	if (!json) throw new Error("Decompression failed — corrupted token");
	return JSON.parse(json);
}

export function decodeSetupLink(linkOrToken) {
	let raw = String(linkOrToken || "").trim();
	const m = raw.match(/[?&]config=([^&]+)/);
	if (m) raw = m[1];
	try {
		return decodeConfig(raw);
	} catch (e) {
		console.error("decodeSetupLink: failed to decode config token", e);
	}
}
