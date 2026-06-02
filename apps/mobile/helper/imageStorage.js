import { Alert, Platform } from 'react-native';
import RNFS from 'react-native-fs';
import { launchImageLibrary, launchCamera } from 'react-native-image-picker';
import { check, request, PERMISSIONS, RESULTS, openSettings } from 'react-native-permissions';

// ─── Storage paths ────────────────────────────────────────────────────────────

const BASE_DIR =
  Platform.OS === 'android'
    ? RNFS.ExternalDirectoryPath
    : RNFS.DocumentDirectoryPath;

export const IMAGE_DIR = `${BASE_DIR}/images`;

// Android supports WebP natively (API 14+); iOS uses JPEG
const FILE_EXT = Platform.OS === 'android' ? '.webp' : '.jpg';

// ─── Size limit (configurable) ────────────────────────────────────────────────
// Change MAX_IMAGE_SIZE_MB to 5 or 15 (or any value) as required.
// The limit is enforced on the COMPRESSED image the picker returns, so the
// file actually stored on disk will never exceed this value.
export const MAX_IMAGE_SIZE_MB = 10;
const _MAX_BYTES = MAX_IMAGE_SIZE_MB * 1024 * 1024;

// ─── Picker / compression options ────────────────────────────────────────────
//
// Compression applied by react-native-image-picker before returning:
//   • maxWidth / maxHeight : 1280 px  → image is resized to fit inside 1280×1280
//   • quality              : 0.8      → JPEG encoded at 80 % quality
//
// What this means for a 10 MB original photo (e.g. iPhone 12MP ≈ 4032×3024):
//   1. Resize  4032×3024 → 1280×960  (pixel count reduced ×9.8)
//   2. JPEG quality 0.8               (roughly ×1.4 size reduction over quality 1.0)
//   Combined: ~10 MB → roughly 400 KB – 800 KB  (≈ 15–25× compression)
//   Actual output varies by image content; solid/flat images compress more.
//
const _PICKER_OPTIONS = {
  mediaType   : 'photo',
  quality     : 0.8,
  maxWidth    : 1280,
  maxHeight   : 1280,
  includeBase64: false,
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
  typeof uri === 'string' && uri.startsWith('file://')
    ? uri.slice(7)
    : uri;

// ─── Core API ─────────────────────────────────────────────────────────────────

/**
 * Copy imageUri into local WebP storage for imageId.
 * react-native-image-crop-picker already compresses during picking, so this
 * step is a straight file copy + cache registration.
 */
export const saveImage = async (imageId, imageUri) => {
  try {
    if (!imageId)  return { success: false, error: 'imageId is required' };
    if (!imageUri) return { success: false, error: 'imageUri is required' };

    await _ensureDir();

    const destPath = _buildPath(imageId);

    if (await RNFS.exists(destPath)) {
      await RNFS.unlink(destPath);
    }

    await RNFS.copyFile(_rawPath(imageUri), destPath);

    const stat    = await RNFS.stat(destPath);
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
    if (!imageId) return { success: false, error: 'imageId is required' };

    // Hot path: in-memory cache
    const cached = _pathCache.get(imageId);
    if (cached) {
      if (await RNFS.exists(cached.path)) {
        return { success: true, uri: `file://${cached.path}?t=${cached.version}`, path: cached.path };
      }
      _pathCache.delete(imageId);
    }

    // Primary path (.webp / .jpg)
    const path = _buildPath(imageId);
    if (await RNFS.exists(path)) {
      const stat    = await RNFS.stat(path);
      const version = new Date(stat.mtime).getTime();
      _pathCache.set(imageId, { path, version });
      return { success: true, uri: `file://${path}?t=${version}`, path };
    }

    // Migration fallback: look for old .jpg file
    const legacyPath = `${IMAGE_DIR}/${imageId}.jpg`;
    if (await RNFS.exists(legacyPath)) {
      const stat    = await RNFS.stat(legacyPath);
      const version = new Date(stat.mtime).getTime();
      _pathCache.set(imageId, { path: legacyPath, version });
      return { success: true, uri: `file://${legacyPath}?t=${version}`, path: legacyPath };
    }

    return { success: false, error: 'Image not found' };
  } catch (err) {
    return { success: false, error: err?.message ?? String(err) };
  }
};

/**
 * Permanently delete an image from local storage.
 */
export const deleteImage = async (imageId) => {
  try {
    if (!imageId) return { success: false, error: 'imageId is required' };

    const path = _buildPath(imageId);

    if (!(await RNFS.exists(path))) {
      return { success: false, error: 'Image not found' };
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
  camera: Platform.OS === 'ios'
    ? PERMISSIONS.IOS.CAMERA
    : PERMISSIONS.ANDROID.CAMERA,

  gallery: Platform.OS === 'ios'
    ? PERMISSIONS.IOS.PHOTO_LIBRARY
    : Number(Platform.Version) >= 33
      ? PERMISSIONS.ANDROID.READ_MEDIA_IMAGES
      : PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE,
};

const _LABEL = { camera: 'Camera', gallery: 'Photo Library' };

// Show an alert when the permission is permanently blocked.
// Offers a direct link to the OS Settings page.
const _showBlockedAlert = (label) =>
  Alert.alert(
    `${label} Permission Required`,
    `${label} access has been denied. Please enable it in your device Settings to continue.`,
    [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Open Settings', onPress: openSettings },
    ],
  );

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
  const label      = _LABEL[type];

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
  Alert.alert(
    `${label} Unavailable`,
    `${label} is not available on this device.`,
    [{ text: 'OK' }],
  );
  return false;
};

// ─── Image pickers ────────────────────────────────────────────────────────────

/**
 * Decide which file path to actually save.
 *
 * Problem: re-encoding a small, already-compressed JPEG at quality 0.8 can
 * produce a LARGER file (different quantization tables). We must keep the
 * SMALLER of (original, compressed).
 *
 * Android: asset.originalPath → true pre-compression path available.
 * iOS    : picker compresses in-place; original path is not exposed, so we
 *          compare the compressed output against the size threshold only.
 *
 * Returns { usedPath, origSize, compSize, decision }
 */
const _smartPath = async (asset) => {
  const compSize = asset.fileSize ?? 0;
  const compPath = asset.uri?.replace('file://', '');

  // ── Android: compare real original vs compressed ──────────────────────────
  if (Platform.OS === 'android' && asset.originalPath) {
    try {
      const origStat = await RNFS.stat(asset.originalPath);
      const origSize = origStat.size;

      if (origSize <= compSize) {
        return {
          usedPath : asset.originalPath,
          origSize,
          compSize,
          decision : 'KEPT_ORIGINAL',   // compressed is bigger — discard it
        };
      }
      return {
        usedPath : compPath,
        origSize,
        compSize,
        decision : 'USED_COMPRESSED',   // compressed is genuinely smaller
      };
    } catch (_) { /* stat failed — fall through to compressed */ }
  }

  // ── iOS (or Android stat failed): no original available ──────────────────
  return {
    usedPath : compPath,
    origSize : null,
    compSize,
    decision : 'USED_COMPRESSED_IOS',
  };
};

const _logResult = (source, asset, { origSize, compSize, decision }) => {
  const sep     = '─'.repeat(60);
  const compKb  = compSize ? (compSize / 1024).toFixed(1)       : '?';
  const compMb  = compSize ? (compSize / 1024 / 1024).toFixed(3) : '?';
  const origKb  = origSize != null ? (origSize / 1024).toFixed(1)       : null;
  const origMb  = origSize != null ? (origSize / 1024 / 1024).toFixed(3) : null;
  const dim     = `${asset.width ?? '?'}×${asset.height ?? '?'}`;

  console.log(`\n[RoomImage] ${sep}`);
  console.log(`[RoomImage] 📂 SOURCE       : ${source}`);

  if (origKb !== null) {
    console.log(`[RoomImage] 📁 ORIGINAL     : ${origKb} KB  (${origMb} MB)`);
    console.log(`[RoomImage] 📷 COMPRESSED   : ${dim} px  |  ${compKb} KB  (${compMb} MB)`);
    const ratio = origSize > 0 ? (origSize / compSize).toFixed(2) : '?';
    console.log(`[RoomImage] 📉 RATIO        : ${ratio}×  (original ÷ compressed)`);

    if (decision === 'KEPT_ORIGINAL') {
      console.log(`[RoomImage] ✅ DECISION     : KEPT ORIGINAL — compression made the file BIGGER (${origKb} KB ≤ ${compKb} KB), discarding compressed copy`);
    } else {
      const savedKb = ((origSize - compSize) / 1024).toFixed(1);
      console.log(`[RoomImage] ✅ DECISION     : USED COMPRESSED — saved ${savedKb} KB`);
    }
  } else {
    console.log(`[RoomImage] 📷 COMPRESSED   : ${dim} px  |  ${compKb} KB  (${compMb} MB)`);
    console.log(`[RoomImage] ℹ️  DECISION     : iOS — original not accessible, using compressed output`);
  }

  console.log(`[RoomImage] 🔒 SIZE LIMIT   : ${MAX_IMAGE_SIZE_MB} MB  ← applied on final chosen file`);
  console.log(`[RoomImage] ${sep}\n`);
};

const _handleAsset = async (source, asset, resolve, reject) => {
  const result = await _smartPath(asset);
  _logResult(source, asset, result);

  // Size check on the file we will actually store
  let finalSize = result.compSize;
  if (result.decision === 'KEPT_ORIGINAL' && result.origSize != null) {
    finalSize = result.origSize;
  }

  if (finalSize > _MAX_BYTES) {
    const actual = (finalSize / 1024 / 1024).toFixed(1);
    reject(new Error(`IMAGE_TOO_LARGE:${actual}:${MAX_IMAGE_SIZE_MB}`));
    return;
  }

  resolve(result.usedPath);
};

/** @returns {Promise<string|null>} absolute file path or null if cancelled / denied */
export const pickFromGallery = async () => {
  const granted = await _ensurePermission('gallery');
  if (!granted) return null;

  return new Promise((resolve, reject) => {
    launchImageLibrary(_PICKER_OPTIONS, async (response) => {
      if (response.didCancel) { resolve(null); return; }
      if (response.errorCode) { reject(new Error(response.errorMessage)); return; }
      const asset = response.assets?.[0];
      if (!asset?.uri) { resolve(null); return; }
      await _handleAsset('Gallery', asset, resolve, reject);
    });
  });
};

/** @returns {Promise<string|null>} absolute file path or null if cancelled / denied */
export const pickFromCamera = async () => {
  const granted = await _ensurePermission('camera');
  if (!granted) return null;

  return new Promise((resolve, reject) => {
    launchCamera({ ..._PICKER_OPTIONS, cameraType: 'back' }, async (response) => {
      if (response.didCancel) { resolve(null); return; }
      if (response.errorCode) { reject(new Error(response.errorMessage)); return; }
      const asset = response.assets?.[0];
      if (!asset?.uri) { resolve(null); return; }
      await _handleAsset('Camera', asset, resolve, reject);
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
export const pickAndSaveImage = async (imageId, source = 'gallery') => {
  try {
    const uri =
      source === 'camera'
        ? await pickFromCamera()
        : await pickFromGallery();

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
      .filter((f) => f.isFile() && (f.name.endsWith('.webp') || f.name.endsWith('.jpg')))
      .map((f) => ({
        imageId: f.name.replace(/\.(webp|jpg)$/, ''),
        path   : f.path,
        uri    : `file://${f.path}`,
        size   : f.size,
        mtime  : f.mtime,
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
