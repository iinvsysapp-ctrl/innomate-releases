import {
  getStorageItem,
  setStorageItem,
  removeStorageItem,
  updateStorageItem,
} from '../utils/storage_helper.js';
import {
  setLoading,
  setError,
  setUserDetailsDirect,
  clearUser,
  setLanguage as setLanguageAction,
} from './application_slice.js';

const USER_KEY = 'USER_DETAILS';
const LANGUAGE_KEY = 'APP_LANGUAGE';

export const fetchUserDetails = () => async dispatch => {
  dispatch(setLoading(true));
  try {
    const data = await getStorageItem(USER_KEY);
    dispatch(setUserDetailsDirect(data ?? {}));
    return data;
  } catch (err) {
    dispatch(setError(err.message));
  } finally {
    dispatch(setLoading(false));
  }
};

export const saveUserDetails = data => async dispatch => {
  dispatch(setLoading(true));
  try {
    await setStorageItem(USER_KEY, data);
    dispatch(setUserDetailsDirect(data));
  } catch (err) {
    dispatch(setError(err.message));
  } finally {
    dispatch(setLoading(false));
  }
};

export const updateUserDetailsPartial = partial => async dispatch => {
  dispatch(setLoading(true));
  try {
    const updated = await updateStorageItem(USER_KEY, partial);
    dispatch(setUserDetailsDirect(updated));
  } catch (err) {
    dispatch(setError(err.message));
  } finally {
    dispatch(setLoading(false));
  }
};

export const removeAllData = () => async dispatch => {
  dispatch(setLoading(true));
  try {
    await removeStorageItem(USER_KEY);
    await removeStorageItem(LANGUAGE_KEY);
    dispatch(clearUser());
  } catch (err) {
    dispatch(setError(err.message));
  } finally {
    dispatch(setLoading(false));
  }
};

export const saveLanguage = lang => async dispatch => {
  try {
    await setStorageItem(LANGUAGE_KEY, lang);
    dispatch(setLanguageAction(lang));
  } catch (err) {
    dispatch(setError(err.message));
  }
};
