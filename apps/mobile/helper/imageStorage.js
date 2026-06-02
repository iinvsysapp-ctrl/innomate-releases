import { DialogService, Globalstrings } from "@packages/shared";
import { Alert, Platform } from "react-native";
import RNFS from "react-native-fs";
import ImageCropPicker from "react-native-image-crop-picker";
import { launchImageLibrary, launchCamera } from "react-native-image-picker";
import { check, request, PERMISSIONS, RESULTS, openSettings } from "react-native-permissions";

// ─── Storage paths ────────────────────────────────────────────────────────────

const BASE_DIR =
 Platform.OS === "android" ? RNFS.ExternalDirectoryPath : RNFS.DocumentDirectoryPath;

export const IMAGE_DIR = `${BASE_DIR}/images`;

// Android supports WebP natively (API 14+); iOS uses JPEG
const FILE_EXT = Platform.OS === "android" ? ".webp" : ".jpg";

// ─── Size limit (configurable) ────────────────────────────────────────────────
// Change MAX_IMAGE_SIZE_MB to 5 or 15 (or any value) as required.
// The limit is enforced on the COMPRESSED image the picker returns, so the
// file actually stored on disk will never exceed this value.
export const MAX_IMAGE_SIZE_MB = 2;
const _MAX_BYTES = MAX_IMAGE_SIZE_MB * 1024 * 1024;

// ─── Picker options ───────────────────────────────────────────────────────────
// No quality / maxWidth / maxHeight here — the picker just selects the file.
// All compression + resize is applied inside _cropImage (openCropper) so there
// is only ONE compression pass. This also makes asset.fileSize the TRUE original
// size on both Android and iOS (fixes the "original unavailable on iOS" issue).
const _PICKER_OPTIONS = {
 mediaType: "photo",
 includeBase64: false,
 includeExtra: true, // iOS: exposes originalPath so true original size is logged
};

// ─── Crop size limits (configurable) ─────────────────────────────────────────
export const CROP_MAX_WIDTH = 1280; // output px — change as needed
export const CROP_MAX_HEIGHT = 1280;
export const CROP_MIN_WIDTH = 100; // reject crop if output is smaller than this
export const CROP_MIN_HEIGHT = 100;

// ─── Crop + compression options ───────────────────────────────────────────────
//
// WHY the ratio buttons (1:1 / 3:4 / 16:9) appear even with freeStyleCropEnabled:
//   freeStyleCropEnabled:true only ADDS free drag — it does NOT remove the
//   preset ratio toolbar. You must also set:
//     hideBottomControls:true  → Android (UCrop): hides the entire ratio bar
//     aspectRatioLockEnabled:false + aspectRatioX/Y:0 → iOS: unlocks fixed ratio
//
const _CROP_OPTIONS = {
 // ── disable preset ratio buttons ────────────────────────────────────────
 hideBottomControls: true, // Android: removes 1:1 / 3:4 / 16:9 toolbar
 aspectRatioLockEnabled: false, // iOS: no locked aspect ratio
 aspectRatioX: 0, // 0 = free on both platforms
 aspectRatioY: 0,

 // ── enable freestyle crop ────────────────────────────────────────────────
 freeStyleCropEnabled: true, // drag any corner/edge freely

 // ── output compression (single pass) ────────────────────────────────────
 compressImageQuality: 0.8,
 compressImageMaxWidth: CROP_MAX_WIDTH,
 compressImageMaxHeight: CROP_MAX_HEIGHT,

 // ── UI ───────────────────────────────────────────────────────────────────
 mediaType: "photo",
 includeExif: false,
 cropperToolbarTitle: "Crop Image",
 cropperChooseText: "Use Photo",
 cropperCancelText: "Cancel",
 showCropGuidelines: true,
 showCropFrame: true,
};

// ─── In-memory path cache ─────────────────────────────────────────────────────

const _pathCache = new Map(); // imageId → { path, version }

// ─── Internal helpers ─────────────────────────────────────────────────────────

const _ensureDir = async () => {
 if (!(await RNFS.exists(IMAGE_DIR))) {
  await RNFS.mkdir(IMAGE_DIR);
 }
};

const _buildPath = (imageId) => `${IMAGE_DIR}/${imageId}${FILE_EXT}`;

const _rawPath = (uri) =>
 typeof uri === "string" && uri.startsWith("file://") ? uri.slice(7) : uri;

// ─── Core API ─────────────────────────────────────────────────────────────────

/**
 * Copy imageUri into local WebP storage for imageId.
 * react-native-image-crop-picker already compresses during picking, so this
 * step is a straight file copy + cache registration.
 */
export const saveImage = async (imageId, imageUri) => {
 try {
  if (!imageId) return { success: false, error: "imageId is required" };
  if (!imageUri) return { success: false, error: "imageUri is required" };

  await _ensureDir();

  const destPath = _buildPath(imageId);

  if (await RNFS.exists(destPath)) {
   await RNFS.unlink(destPath);
  }

  await RNFS.copyFile(_rawPath(imageUri), destPath);

  const stat = await RNFS.stat(destPath);
  const savedKb = (stat.size / 1024).toFixed(1);
  const savedMb = (stat.size / 1024 / 1024).toFixed(3);
  console.log(`[RoomImage] 💾 Saved to disk: ${savedKb} KB (${savedMb} MB) → ${destPath}`);

  const version = Date.now();
  _pathCache.set(imageId, { path: destPath, version });

  return { success: true, path: destPath, uri: `file://${destPath}?t=${version}` };
 } catch (err) {
  return { success: false, error: err?.message ?? String(err) };
 }
};

/**
 * Return the local file:// URI for a stored image.
 * Falls back to the legacy .jpg extension for smooth migration.
 */
export const getImage = async (imageId) => {
 try {
  if (!imageId) return { success: false, error: "imageId is required" };

  // Hot path: in-memory cache
  const cached = _pathCache.get(imageId);
  if (cached) {
   if (await RNFS.exists(cached.path)) {
    return {
     success: true,
     uri: `file://${cached.path}?t=${cached.version}`,
     path: cached.path,
    };
   }
   _pathCache.delete(imageId);
  }

  // Primary path (.webp / .jpg)
  const path = _buildPath(imageId);
  if (await RNFS.exists(path)) {
   const stat = await RNFS.stat(path);
   const version = new Date(stat.mtime).getTime();
   _pathCache.set(imageId, { path, version });
   return { success: true, uri: `file://${path}?t=${version}`, path };
  }

  // Migration fallback: look for old .jpg file
  const legacyPath = `${IMAGE_DIR}/${imageId}.jpg`;
  if (await RNFS.exists(legacyPath)) {
   const stat = await RNFS.stat(legacyPath);
   const version = new Date(stat.mtime).getTime();
   _pathCache.set(imageId, { path: legacyPath, version });
   return { success: true, uri: `file://${legacyPath}?t=${version}`, path: legacyPath };
  }

  return { success: false, error: "Image not found" };
 } catch (err) {
  return { success: false, error: err?.message ?? String(err) };
 }
};

/**
 * Permanently delete an image from local storage.
 */
export const deleteImage = async (imageId) => {
 try {
  if (!imageId) return { success: false, error: "imageId is required" };

  const path = _buildPath(imageId);

  if (!(await RNFS.exists(path))) {
   return { success: false, error: "Image not found" };
  }

  await RNFS.unlink(path);
  _pathCache.delete(imageId);

  return { success: true };
 } catch (err) {
  return { success: false, error: err?.message ?? String(err) };
 }
};

/**
 * Check whether an image is stored locally.
 */
export const imageExists = async (imageId) => {
 try {
  if (!imageId) return false;
  if (_pathCache.has(imageId)) return true;
  return await RNFS.exists(_buildPath(imageId));
 } catch {
  return false;
 }
};

// ─── Permission helpers ───────────────────────────────────────────────────────

// Which native permission to use per feature + platform.
// Android 13+ (API 33) uses READ_MEDIA_IMAGES; older uses READ_EXTERNAL_STORAGE.
const _PERMISSION = {
 camera: Platform.OS === "ios" ? PERMISSIONS.IOS.CAMERA : PERMISSIONS.ANDROID.CAMERA,

 gallery:
  Platform.OS === "ios"
   ? PERMISSIONS.IOS.PHOTO_LIBRARY
   : Number(Platform.Version) >= 33
   ? PERMISSIONS.ANDROID.READ_MEDIA_IMAGES
   : PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE,
};

const _LABEL = { camera: "Camera", gallery: "Photo Library" };

// Show an alert when the permission is permanently blocked.
// Offers a direct link to the OS Settings page.
// const _showBlockedAlert = (label) =>
//   Alert.alert(
//     `${label} Permission Required`,
//     `${label} access has been denied. Please enable it in your device Settings to continue.`,
//     [
//       { text: 'Cancel', style: 'cancel' },
//       { text: 'Open Settings', onPress: openSettings },
//     ],
//   );
// Show an alert when the permission is permanently blocked.
// Offers a direct link to the OS Settings page.
const _showBlockedAlert = (label) => {
 DialogService.show({
  model: 3,
  title: `${label} Permission Required`,

  desc: `${label} access has been denied. Please enable it in your device Settings to continue.`,
  but1Text: Globalstrings.cancel,
  but1Func: () => {
   DialogService.hide();
  },
  but2Text: "Open Settings",
  but2Func: () => {
   openSettings();
  },
 });
};

/**
 * Ensure the given permission is granted.
 * - Already granted / limited → returns true immediately.
 * - Not yet asked (denied)    → shows the OS permission popup; returns true if user allows.
 * - Permanently blocked       → shows an alert with "Open Settings"; returns false.
 * - Hardware unavailable      → shows an info alert; returns false.
 *
 * @param {'camera'|'gallery'} type
 * @returns {Promise<boolean>}
 */
const _ensurePermission = async (type) => {
 const permission = _PERMISSION[type];
 const label = _LABEL[type];

 const status = await check(permission);
 console.log(`[RoomImage] Permission check → ${label}: ${status}`);

 if (status === RESULTS.GRANTED || status === RESULTS.LIMITED) {
  return true;
 }

 if (status === RESULTS.DENIED) {
  // Not yet decided — show the system permission dialog.
  const result = await request(permission);
  console.log(`[RoomImage] Permission request → ${label}: ${result}`);
  if (result === RESULTS.GRANTED || result === RESULTS.LIMITED) return true;
  if (result === RESULTS.BLOCKED) _showBlockedAlert(label);
  return false;
 }

 if (status === RESULTS.BLOCKED) {
  _showBlockedAlert(label);
  return false;
 }

 // RESULTS.UNAVAILABLE — hardware not present on this device.
 //  Alert.alert(`${label} Unavailable`, `${label} is not available on this device.`, [
 //   { text: "OK" },
 //  ]);

 DialogService.show({
  model: 3,
  title: `${label} Unavailable`,

  desc: `${label} is not available on this device.`,
  but1Text: "OK",
  but1Func: () => {
   DialogService.hide();
  },
  // but2Text: "Open Settings",
  // but2Func: () => {
  //  openSettings();
  // },
 });

 return false;
};

// ─── Image pickers ────────────────────────────────────────────────────────────

/**
 * Open the crop UI on an already-picked file.
 * Called after react-native-image-picker closes, so there is no simultaneous
 * UIViewController conflict with the React Native Modal (BottomSheet).
 *
 * Returns the absolute path of the cropped file, or null if the user cancelled.
 */
const _cropImage = async (sourceUri) => {
 const uri = sourceUri.startsWith("file://") ? sourceUri : `file://${sourceUri}`;

 // ── iOS gallery timing fix ────────────────────────────────────────────────
 // react-native-image-picker fires the JS callback DURING the
 // PHPickerViewController dismissal animation, before it finishes.
 // Calling openCropper immediately causes iOS to see the previous VC still
 // mid-transition and silently drop the crop presentation — the promise
 // never resolves and the UI shows infinite loading.
 // 600 ms gives the dismissal animation time to fully complete.
 // Camera (UIImagePickerController) dismisses faster so it works without
 // the delay, but the delay is harmless for camera too.
 if (Platform.OS === "ios") {
  await new Promise((r) => setTimeout(r, 600));
 }

 try {
  const cropped = await ImageCropPicker.openCropper({ path: uri, ..._CROP_OPTIONS });
  return { path: cropped.path, width: cropped.width, height: cropped.height };
 } catch (err) {
  if (err?.code === "E_PICKER_CANCELLED") return null;
  throw err;
 }
};

const _handleAsset = async (source, asset, resolve, reject) => {
 const sep = "─".repeat(62);
 const origSize = asset.fileSize ?? 0;
 const origKb = (origSize / 1024).toFixed(1);
 const origMb = (origSize / 1024 / 1024).toFixed(3);
 const origDim = `${asset.width ?? "?"}×${asset.height ?? "?"}`;

 console.log(`\n[RoomImage] ${sep}`);
 console.log(`[RoomImage] 📂 SOURCE    : ${source}`);
 console.log(`[RoomImage] 📁 ORIGINAL  : ${origDim} px  |  ${origKb} KB  (${origMb} MB)`);

 // Prefer originalPath (Android) so the cropper works on the true original;
 // fall back to the processed URI returned by the picker (iOS).
 const sourceUri =
  Platform.OS === "android" && asset.originalPath ? `file://${asset.originalPath}` : asset.uri;

 // ── Show crop UI ─────────────────────────────────────────────────────────
 let croppedPath;
 try {
  croppedPath = await _cropImage(sourceUri);
 } catch (err) {
  reject(err);
  return;
 }

 if (!croppedPath) {
  console.log(`[RoomImage] ✂️  CROP : cancelled by user`);
  resolve(null);
  return;
 }

 // _cropImage returns { path, width, height }
 const { path: croppedFilePath, width: cropW, height: cropH } = croppedPath;

 // ── Stat the cropped output for file size ─────────────────────────────────
 const croppedStat = await RNFS.stat(croppedFilePath);
 const cropSize = croppedStat.size;
 const cropKb = (cropSize / 1024).toFixed(1);
 const cropMb = (cropSize / 1024 / 1024).toFixed(3);
 const savedKb = ((origSize - cropSize) / 1024).toFixed(1);
 const reductionPct = origSize > 0 ? ((1 - cropSize / origSize) * 100).toFixed(1) : "?";
 const ratio = origSize > 0 ? (origSize / cropSize).toFixed(2) : "?";

 // ── Full compression summary ──────────────────────────────────────────────
 console.log(`\n[RoomImage] ${sep}`);
 console.log(`[RoomImage] 📂 SOURCE        : ${source}`);
 console.log(`[RoomImage] ${sep}`);
 console.log(`[RoomImage] 📁 ORIGINAL      : ${origDim} px  |  ${origKb} KB  (${origMb} MB)`);
 console.log(
  `[RoomImage] ✂️  AFTER CROP    : ${cropW || "?"}×${
   cropH || "?"
  } px  |  ${cropKb} KB  (${cropMb} MB)`,
 );
 console.log(`[RoomImage] ${sep}`);
 console.log(
  `[RoomImage] 📉 SIZE REDUCED  : ${origKb} KB → ${cropKb} KB  |  saved ${savedKb} KB  |  ${reductionPct}% smaller`,
 );
 console.log(`[RoomImage] 🔁 RATIO         : ${ratio}×  (original ÷ compressed)`);
 console.log(
  `[RoomImage] ⚙️  SETTINGS      : quality=0.8  |  max ${CROP_MAX_WIDTH}×${CROP_MAX_HEIGHT} px  |  min ${CROP_MIN_WIDTH}×${CROP_MIN_HEIGHT} px`,
 );
 console.log(`[RoomImage] 🔒 SIZE LIMIT    : ${MAX_IMAGE_SIZE_MB} MB`);

 // ── Min dimension check ───────────────────────────────────────────────────
 if (cropW > 0 && cropH > 0 && (cropW < CROP_MIN_WIDTH || cropH < CROP_MIN_HEIGHT)) {
  const msg = `Cropped area is too small (${cropW}×${cropH} px). Minimum is ${CROP_MIN_WIDTH}×${CROP_MIN_HEIGHT} px.`;
  console.log(`[RoomImage] ❌ REJECTED     : ${msg}`);
  console.log(`[RoomImage] ${sep}\n`);
  Alert.alert("Crop Too Small", msg, [{ text: "OK" }]);
  resolve(null);
  return;
 }

 // ── Max file-size check ───────────────────────────────────────────────────
 if (cropSize > _MAX_BYTES) {
  const actual = (cropSize / 1024 / 1024).toFixed(1);
  console.log(
   `[RoomImage] ❌ REJECTED     : ${actual} MB exceeds ${MAX_IMAGE_SIZE_MB} MB limit`,
  );
  console.log(`[RoomImage] ${sep}\n`);
  reject(new Error(`IMAGE_TOO_LARGE:${actual}:${MAX_IMAGE_SIZE_MB}`));
  return;
 }

 console.log(`[RoomImage] ✅ RESULT       : PASSED — saving ${cropKb} KB to disk`);
 console.log(`[RoomImage] ${sep}\n`);
 resolve(croppedFilePath);
};

/** @returns {Promise<string|null>} absolute file path or null if cancelled / denied */
export const pickFromGallery = async () => {
 const granted = await _ensurePermission("gallery");
 if (!granted) return null;

 return new Promise((resolve, reject) => {
  launchImageLibrary(_PICKER_OPTIONS, async (response) => {
   if (response.didCancel) {
    resolve(null);
    return;
   }
   if (response.errorCode) {
    reject(new Error(response.errorMessage));
    return;
   }
   const asset = response.assets?.[0];
   if (!asset?.uri) {
    resolve(null);
    return;
   }
   await _handleAsset("Gallery", asset, resolve, reject);
  });
 });
};

/** @returns {Promise<string|null>} absolute file path or null if cancelled / denied */
export const pickFromCamera = async () => {
 const granted = await _ensurePermission("camera");
 if (!granted) return null;

 return new Promise((resolve, reject) => {
  launchCamera({ ..._PICKER_OPTIONS, cameraType: "back" }, async (response) => {
   if (response.didCancel) {
    resolve(null);
    return;
   }
   if (response.errorCode) {
    reject(new Error(response.errorMessage));
    return;
   }
   const asset = response.assets?.[0];
   if (!asset?.uri) {
    resolve(null);
    return;
   }
   await _handleAsset("Camera", asset, resolve, reject);
  });
 });
};

// ─── Convenience: pick + save ─────────────────────────────────────────────────

/**
 * Full flow: open picker → save with imageId.
 * Compression is handled inside react-native-image-crop-picker.
 *
 * @param {string}              imageId
 * @param {'gallery'|'camera'}  source   Defaults to 'gallery'
 */
export const pickAndSaveImage = async (imageId, source = "gallery") => {
 try {
  const uri = source === "camera" ? await pickFromCamera() : await pickFromGallery();

  if (!uri) return { success: false, cancelled: true };

  return await saveImage(imageId, uri);
 } catch (err) {
  return { success: false, error: err?.message ?? String(err) };
 }
};

// ─── Utilities ────────────────────────────────────────────────────────────────

/**
 * List all images currently in local storage with metadata.
 */
export const listSavedImages = async () => {
 try {
  await _ensureDir();
  const items = await RNFS.readDir(IMAGE_DIR);
  return items
   .filter((f) => f.isFile() && (f.name.endsWith(".webp") || f.name.endsWith(".jpg")))
   .map((f) => ({
    imageId: f.name.replace(/\.(webp|jpg)$/, ""),
    path: f.path,
    uri: `file://${f.path}`,
    size: f.size,
    mtime: f.mtime,
   }));
 } catch {
  return [];
 }
};

/**
 * Pre-warm the path cache for a list of imageIds.
 */
export const warmCache = async (imageIds = []) => {
 const checks = imageIds.map(async (id) => {
  if (_pathCache.has(id)) return;
  const path = _buildPath(id);
  if (await RNFS.exists(path)) {
   const stat = await RNFS.stat(path);
   _pathCache.set(id, { path, version: new Date(stat.mtime).getTime() });
  }
 });
 await Promise.all(checks);
};

/** Free in-memory cache (call from an AppState memoryWarning handler). */
export const clearPathCache = () => _pathCache.clear();

/** Returns the absolute directory path (useful for debugging). */
export const getImageDirectory = () => IMAGE_DIR;
