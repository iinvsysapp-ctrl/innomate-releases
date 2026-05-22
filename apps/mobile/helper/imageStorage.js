import { Platform } from 'react-native';
import RNFS from 'react-native-fs';
import ImageCropPicker from 'react-native-image-crop-picker';

// ─── Storage paths ────────────────────────────────────────────────────────────

const BASE_DIR =
  Platform.OS === 'android'
    ? RNFS.ExternalDirectoryPath
    : RNFS.DocumentDirectoryPath;

export const IMAGE_DIR = `${BASE_DIR}/images`;

// Android supports WebP natively (API 14+); iOS uses JPEG
const FILE_EXT  = Platform.OS === 'android' ? '.webp' : '.jpg';
const MIME_TYPE = Platform.OS === 'android' ? 'image/webp' : 'image/jpeg';

// ─── Picker / compression options ────────────────────────────────────────────
// react-native-image-crop-picker compresses during the pick, so no
// secondary compression pass is needed.

const _PICKER_OPTIONS = {
  mediaType            : 'photo',
  cropping             : false,
  compressImageQuality : 0.8,   // 0–1; 0.8 = good quality, ~40–60 % smaller
  compressImageMaxWidth: 1280,
  compressImageMaxHeight: 1280,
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

// ─── Image pickers ────────────────────────────────────────────────────────────

/**
 * Open the device gallery via react-native-image-crop-picker.
 * The picker applies compression/resize before returning the URI,
 * so no secondary compression pass is needed.
 *
 * @returns {Promise<string|null>} absolute file path or null if cancelled
 */
export const pickFromGallery = async () => {
  try {
    const image = await ImageCropPicker.openPicker(_PICKER_OPTIONS);
    return image?.path ?? null;
  } catch (err) {
    if (err?.code === 'E_PICKER_CANCELLED') return null;
    throw err;
  }
};

/**
 * Open the device camera via react-native-image-crop-picker.
 *
 * @returns {Promise<string|null>} absolute file path or null if cancelled
 */
export const pickFromCamera = async () => {
  try {
    const image = await ImageCropPicker.openCamera({ ..._PICKER_OPTIONS, useFrontCamera: false });
    return image?.path ?? null;
  } catch (err) {
    if (err?.code === 'E_PICKER_CANCELLED') return null;
    throw err;
  }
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
