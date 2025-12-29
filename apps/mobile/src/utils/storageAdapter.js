import AsyncStorage from '@react-native-async-storage/async-storage';
import {setStorageAdapter} from '@repo/storage';

setStorageAdapter({
  getItem: key => AsyncStorage.getItem(key),
  setItem: (key, value) => AsyncStorage.setItem(key, value),
  removeItem: key => AsyncStorage.removeItem(key),
});
