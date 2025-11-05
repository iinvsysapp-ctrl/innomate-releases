import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Safely set an item in AsyncStorage.
 * @param {string} key
 * @param {any} value
 */
export const setStorageItem = async (key, value) => {
  try {
    const jsonValue = JSON.stringify(value);
    await AsyncStorage.setItem(key, jsonValue);
    return true;
  } catch (error) {
    console.error(`AsyncStorage setItem error for key "${key}":`, error);
    throw error;
  }
};

/**
 * Safely get an item from AsyncStorage.
 * @param {string} key
 * @returns {any|null}
 */
export const getStorageItem = async key => {
  try {
    const value = await AsyncStorage.getItem(key);
    return value != null ? JSON.parse(value) : null;
  } catch (error) {
    console.error(`AsyncStorage getItem error for key "${key}":`, error);
    throw error;
  }
};

/**
 * Safely remove an item from AsyncStorage.
 * @param {string} key
 */
export const removeStorageItem = async key => {
  try {
    await AsyncStorage.removeItem(key);
    return true;
  } catch (error) {
    console.error(`AsyncStorage removeItem error for key "${key}":`, error);
    throw error;
  }
};

/**
 * Update an object item partially (merge existing + new values)
 * @param {string} key
 * @param {object} partialData
 */
export const updateStorageItem = async (key, partialData) => {
  try {
    const existing = await getStorageItem(key);
    const updated = {...(existing || {}), ...partialData};
    await setStorageItem(key, updated);
    return updated;
  } catch (error) {
    console.error(`AsyncStorage updateItem error for key "${key}":`, error);
    throw error;
  }
};

/**
 * Clear all storage keys (use with caution)
 */
export const clearAllStorage = async () => {
  try {
    await AsyncStorage.clear();
    return true;
  } catch (error) {
    console.error('AsyncStorage clear error:', error);
    throw error;
  }
};
