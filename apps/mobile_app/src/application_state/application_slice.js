import {createSlice} from '@reduxjs/toolkit';

const initialState = {
  userDetails: {
    username: 'Test',
  },
  loading: false,
  error: null,
  showUpdateScreen: false,
  language: 'en',
};

const applicationSlice = createSlice({
  name: 'application',
  initialState,
  reducers: {
    setUserDetailsDirect(state, action) {
      state.userDetails = action.payload;
    },
    setLoading(state, action) {
      state.loading = action.payload;
    },
    setError(state, action) {
      state.error = action.payload;
    },
    showUpdateScreen(state) {
      state.showUpdateScreen = true;
    },
    hideUpdateScreen(state) {
      state.showUpdateScreen = false;
    },
    setLanguage(state, action) {
      state.language = action.payload;
    },
    clearUser(state) {
      state.userDetails = {};
      state.language = 'en';
    },
  },
});

export const {
  setUserDetailsDirect,
  setLoading,
  setError,
  showUpdateScreen,
  hideUpdateScreen,
  setLanguage,
  clearUser,
} = applicationSlice.actions;

export default applicationSlice.reducer;
